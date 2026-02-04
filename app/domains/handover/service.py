from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.sse_broker import user_broker
from app.domains.handover import repository
from app.domains.handover.parse_gs1 import parse_gs1
from app.domains.handover.schemas import (
    DiffItemOut,
    HandoverAdjustInboundIn,
    HandoverAdjustOutboundIn,
    HandoverConfirmOut,
    HandoverDetailOut,
    HandoverInventoryInstanceOut,
    HandoverInventoryItemOut,
    HandoverListItemOut,
    HandoverListOut,
    HandoverReconcileOut,
    HandoverRemainingUpdateIn,
    HandoverScanValidateOut,
    ReconcileMissingOut,
    ReconcileNotFoundOut,
)
from app.domains.inbound.schemas import InboundItemIn
from app.domains.outbound.schemas import AuditOutboundLineIn
from app.domains.sessions import repository as sessions_repository
from app.domains.inbound import service as inbound_service
from app.domains.outbound import service as outbound_service
from app.domains.outbound.service import commit_audit_outbound_missing
from app.domains.inbound.service import commit_inbound_audit_no_commit
from app.domains.discard.service import commit_audit_disposal_expired

UTC = timezone.utc
AUDIT_PREFIX = "[전수조사 조정] "

def _as_utc_aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC)


def _dedupe_keep_order(xs: list[str]) -> list[str]:
    seen = set()
    out: list[str] = []
    for x in xs:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out


def _apply_scan_enrichment(
    db: Session,
    *,
    out: HandoverScanValidateOut,
) -> HandoverScanValidateOut:
    """
    HandoverScanValidateOut에 스캔 상세(유효기한/개봉/향정/임박/경과/폐기대기)를 붙인다.
    - NOT_FOUND인 경우에는 붙일 게 없어서 그대로 반환
    """
    if out.status == "NOT_FOUND":
        return out

    warn_days = repository.get_latest_expiry_warn_days(db)
    detail = repository.get_inventory_scan_detail_by_barcode(db, out.barcode_id)

    out.expiry_warn_days = warn_days

    if not detail:
        return out

    exp = detail.get("expires_at")
    if exp is not None and exp.tzinfo is None:
        exp = exp.replace(tzinfo=UTC)

    now = datetime.now(UTC)
    cutoff = now + timedelta(days=warn_days)

    is_expired = bool(exp and exp < now)
    is_expiring = bool(exp and (now <= exp < cutoff))

    has_disposal_done = bool(detail.get("has_disposal_done"))
    is_disposal_pending = bool(is_expired and (not has_disposal_done))

    out.instance_id = int(detail["instance_id"]) if detail.get("instance_id") is not None else None
    out.unit = str(detail["unit"]) if detail.get("unit") is not None else None
    out.expires_at = exp

    out.is_opened = bool(detail["is_opened"]) if detail.get("is_opened") is not None else None
    out.opened_at = detail.get("opened_at")
    out.remaining_value = float(detail["remaining_value"]) if detail.get("remaining_value") is not None else None
    out.note = detail.get("note")

    out.is_controlled = bool(detail["is_controlled"]) if detail.get("is_controlled") is not None else None
    out.method = str(detail["method"]) if detail.get("method") is not None else None

    out.is_expired = is_expired
    out.is_expiring = is_expiring
    out.is_disposal_pending = is_disposal_pending

    if out.item_id is None and detail.get("item_id") is not None:
        out.item_id = int(detail["item_id"])
    if out.item_name is None and detail.get("item_name") is not None:
        out.item_name = str(detail["item_name"])

    return out


def reconcile_handover_audit(
    db: Session,
    session_id: str,
    actor_user_id: int,
    scanned_barcode_ids: list[str],
) -> HandoverReconcileOut:
    scanned = _dedupe_keep_order([(x or "").strip() for x in scanned_barcode_ids if (x or "").strip()])
    system_total = repository.get_inventory_total_count(db)

    missing_rows = repository.get_inventory_missing_instances(db, scanned)
    missing = [
        ReconcileMissingOut(
            instance_id=int(r["instance_id"]),
            barcode_id=str(r["barcode_id"]),
            item_id=int(r["item_id"]),
            item_name=str(r["item_name"]),
            unit=str(r["unit"]),
            expires_at=r.get("expires_at"),
            remaining_value=float(r["remaining_value"]) if r.get("remaining_value") is not None else None,
            is_controlled=bool(r["is_controlled"]),
        )
        for r in missing_rows
    ]

    inv_barcodes = set(repository.get_inventory_all_barcodes(db))
    not_found_barcodes = [b for b in scanned if b not in inv_barcodes]

    not_found: list[ReconcileNotFoundOut] = []
    for b in not_found_barcodes:
        p = parse_gs1(b)
        master = repository.get_master_by_gtin(db, p["gtin"])
        if master:
            not_found.append(
                ReconcileNotFoundOut(
                    barcode_id=b,
                    gtin=p["gtin"],
                    item_id=int(master["item_id"]),
                    item_name=str(master["item_name"]),
                    unit=str(master["unit"]),
                    is_controlled=bool(master.get("is_controlled")) if master.get("is_controlled") is not None else None,
                    parsed_expires_at=p["expires_at"],
                    lot=p["lot"],
                    serial=p["serial"],
                )
            )
        else:
            not_found.append(
                ReconcileNotFoundOut(
                    barcode_id=b,
                    gtin=p["gtin"],
                    parsed_expires_at=p["expires_at"],
                    lot=p["lot"],
                    serial=p["serial"],
                )
            )

    return HandoverReconcileOut(
        scanned_count=len(scanned),
        system_total_count=system_total,
        not_found=not_found,
        missing=missing,
    )


def validate_scan(db: Session, barcode_id: str, scanned_barcode_ids: list[str]) -> HandoverScanValidateOut:
    """
    설계 의도:
    - validate_scan은 '상태 판정 + 최소 필드'만 만든다.
    - OK(재고 존재) 케이스의 상세(유효기한/개봉/향정/임박/경과/폐기대기)는 _apply_scan_enrichment()가 붙인다.
    """
    barcode_id = (barcode_id or "").strip()
    scanned = _dedupe_keep_order([(x or "").strip() for x in scanned_barcode_ids if (x or "").strip()])
    total_count = repository.get_inventory_total_count(db)

    if not barcode_id:
        raise HTTPException(status_code=400, detail="barcode_id is required")

    if barcode_id in scanned:
        return HandoverScanValidateOut(
            status="DUPLICATE",
            barcode_id=barcode_id,
            scanned_count=len(scanned),
            total_count=total_count,
            message="이미 스캔된 바코드입니다.",
        )

    # 1) inventory에 존재하면 OK (detail은 enrichment가 담당)
    inv = repository.get_inventory_instance_by_barcode(db, barcode_id)
    if inv:
        base = HandoverScanValidateOut(
            status="OK",
            barcode_id=barcode_id,
            item_id=int(inv["item_id"]) if inv.get("item_id") is not None else None,
            item_name=str(inv["item_name"]) if inv.get("item_name") is not None else None,
            scanned_count=len(scanned) + 1,
            total_count=total_count,
        )
        # ✅ 핵심: enrichment 적용
        return _apply_scan_enrichment(db, out=base)

    # 2) inventory에 없으면 GS1 파싱 + master 조회
    p = parse_gs1(barcode_id)
    master = repository.get_master_by_gtin(db, p["gtin"])

    if not master:
        # UNKNOWN: master에도 없다
        out = HandoverScanValidateOut(
            status="UNKNOWN",
            barcode_id=barcode_id,
            gtin=p["gtin"],
            lot=p["lot"],
            serial=p["serial"],
            parsed_expires_at=p["expires_at"],
            scanned_count=len(scanned) + 1,
            total_count=total_count,
            message="재고에도 없고 마스터에도 없는 바코드입니다.",
        )
        # (선택) enrichment 해도 detail이 없으면 그대로라 부작용 없음
        return _apply_scan_enrichment(db, out=out)

    # NOT_FOUND: master는 있는데 inventory에는 없다
    return HandoverScanValidateOut(
        status="NOT_FOUND",
        barcode_id=barcode_id,
        item_id=int(master["item_id"]),
        item_name=str(master["item_name"]),
        unit=str(master["unit"]),
        is_controlled=bool(master.get("is_controlled")) if master.get("is_controlled") is not None else None,
        method=master.get("method"),
        gtin=p["gtin"],
        lot=p["lot"],
        serial=p["serial"],
        parsed_expires_at=p["expires_at"],
        scanned_count=len(scanned) + 1,
        total_count=total_count,
        message="DB 재고에 없는 바코드입니다. 입고 조정 후보로 처리할 수 있습니다.",
    )

def confirm_handover(
    db: Session,
    session_id: str,
    actor_user_id: int,
    from_user_id: int,
    handover_id: int,
    to_user_id: int,
    tag_id: str,
    scanned_barcode_ids: list[str],
    remaining_updates: list[HandoverRemainingUpdateIn],
    memo: Optional[str],
    summary: Optional[str],
    adjust_inbound: list[HandoverAdjustInboundIn],
    adjust_outbound: list[HandoverAdjustOutboundIn],
    adjust_disposal: list[HandoverAdjustDisposalIn] | None = None,
) -> HandoverConfirmOut:
    scanned_uniq = _dedupe_keep_order([(x or "").strip() for x in (scanned_barcode_ids or []) if (x or "").strip()])
    if not scanned_uniq:
        raise HTTPException(status_code=400, detail="No scanned barcodes")

    adjust_inbound = adjust_inbound or []
    adjust_outbound = adjust_outbound or []
    adjust_disposal = adjust_disposal or []

    # 폐기 선택된 instance_id 집합
    disposal_ids: set[int] = {int(x.instance_id) for x in adjust_disposal if x.instance_id is not None}

    # 폐기건은 출고조정에서 제외(중복 수행 방지)
    if disposal_ids:
        adjust_outbound = [x for x in adjust_outbound if int(x.instance_id) not in disposal_ids]

    try:
        # 0) 세션 검증
        sess = repository.get_session_for_confirm(db, session_id=session_id, user_id=actor_user_id)
        if sess is None:
            raise HTTPException(status_code=400, detail="Session not found / not MANAGE / already ended")

        # 1) 현재 inventory 기준 not_found / missing 계산
        all_barcodes = repository.get_inventory_all_barcodes(db)
        all_set = set(all_barcodes)
        scanned_set = set(scanned_uniq)

        # 냉장고엔 있는데 DB(inventory) 없음
        not_found = [b for b in scanned_uniq if b not in all_set]
        # DB(inventory)엔 있는데 냉장고(스캔) 없음
        missing = [b for b in all_barcodes if b not in scanned_set]

        adj_in_barcodes = [x.barcode_id for x in adjust_inbound]
        adj_out_instance_ids = [int(x.instance_id) for x in adjust_outbound]

        # 1-1) inbound adjust는 반드시 not_found에서만 와야 함
        invalid_in = [b for b in adj_in_barcodes if b not in set(not_found)]
        if invalid_in:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "ADJUST_INBOUND_INVALID",
                    "msg": "입고 조정에 not_found(재고에 없는 바코드)가 아닌 값이 포함됨",
                    "data": {"barcodes": invalid_in},
                },
            )

        # missing -> instance_id 집합으로 변환(검증/해결 판단을 위해)
        missing_instances = repository.fetch_instances_by_barcodes(db, missing)
        missing_instance_set = {int(r["instance_id"]) for r in (missing_instances or [])}

        # 1-2) outbound adjust는 missing instance_id만 가능(이건 유지)
        invalid_out = [iid for iid in adj_out_instance_ids if int(iid) not in missing_instance_set]
        if invalid_out:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "ADJUST_OUTBOUND_INVALID",
                    "msg": "출고 조정에 missing(냉장고에 없는 재고)의 instance_id가 아닌 값이 포함됨",
                    "data": {"instance_ids": invalid_out},
                },
            )

        # ✅ 1-3) disposal은 missing 여부로 제한하지 않음
        # - 유효기한 경과 검증은 commit_audit_disposal_expired()가 책임짐
        # - inventory에 존재하지 않으면 거기서 DISPOSAL_INSTANCE_NOT_FOUND로 떨어짐

        # 2) not_found / missing 조정이 전부 해결됐는지 확인
        remaining_not_found = [b for b in not_found if b not in set(adj_in_barcodes)]

        # ✅ missing 해결은 outbound + disposal 둘 다 인정
        resolved_missing_ids = set(adj_out_instance_ids) | set(disposal_ids)
        remaining_missing_instances = [
            r for r in (missing_instances or [])
            if int(r["instance_id"]) not in resolved_missing_ids
        ]

        if remaining_not_found or remaining_missing_instances:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "AUDIT_MISMATCH_UNRESOLVED",
                    "msg": "전수조사 불일치가 조정/해결되지 않았습니다.",
                    "data": {
                        "not_found_unresolved_barcodes": remaining_not_found,
                        "missing_unresolved_instances": [
                            {"instance_id": int(r["instance_id"]), "barcode_id": r.get("barcode_id")}
                            for r in remaining_missing_instances
                        ],
                    },
                },
            )

        # 3) 재고 조정 커밋 - inbound
        if adjust_inbound:
            inbound_items: list[InboundItemIn] = []
            for it in adjust_inbound:
                raw = it.barcode_id
                p = parse_gs1(raw)

                master = repository.get_master_by_gtin(db, p["gtin"])
                if not master:
                    raise HTTPException(
                        status_code=400,
                        detail={
                            "code": "MASTER_RESOLVE_FAILED",
                            "msg": "GTIN으로 ITEM_MASTER 매핑에 실패했습니다.",
                            "data": {"barcode": raw, "gtin": p["gtin"]},
                        },
                    )

                note = (AUDIT_PREFIX + (it.note or "냉장고 존재/DB 없음")).strip()

                exp = it.expires_at or p["expires_at"]
                if exp is None:
                    raise HTTPException(status_code=400, detail="expires_at is required for inbound adjust")
                if exp.tzinfo is None:
                    exp = exp.replace(tzinfo=timezone.utc)

                payload = {
                    "barcode": p["gtin"],
                    "rawBarcode": raw,
                    "expiry_date": exp,
                    "quantity": int(round(float(it.remaining_percent or 100.0))),
                    "note": note,
                }
                inbound_items.append(InboundItemIn.model_validate(payload))

            commit_inbound_audit_no_commit(
                db,
                session_id=session_id,
                user_id=actor_user_id,
                items=inbound_items,
            )

        # 4) 재고 조정 커밋 - outbound
        if adjust_outbound:
            commit_audit_outbound_missing(
                db,
                session_id=session_id,
                user_id=actor_user_id,
                lines=[{"instance_id": int(x.instance_id), "note": x.note} for x in adjust_outbound],
            )

        # 5) 잔량 업데이트
        if remaining_updates:
            update_map = {u.barcode_id: float(u.remaining_percent) for u in remaining_updates}

            invalid = [b for b in update_map.keys() if b not in scanned_set]
            if invalid:
                raise HTTPException(
                    status_code=400,
                    detail={
                        "code": "REMAINING_UPDATE_INVALID",
                        "msg": "잔량 업데이트에 스캔되지 않은 바코드가 포함됨",
                        "data": {"barcodes": invalid},
                    },
                )

            metas = repository.get_inventory_meta_by_barcodes(db, list(update_map.keys()))
            meta_by_barcode = {m["barcode_id"]: m for m in metas}

            meta_missing = [b for b in update_map.keys() if b not in meta_by_barcode]
            if meta_missing:
                raise HTTPException(
                    status_code=400,
                    detail={
                        "code": "REMAINING_META_MISSING",
                        "msg": "잔량 업데이트 메타 조회 실패 바코드가 존재함",
                        "data": {"barcodes": meta_missing},
                    },
                )

            updates = []
            for barcode_id, percent in update_map.items():
                m = meta_by_barcode[barcode_id]
                updates.append(
                    {
                        "instance_id": int(m["instance_id"]),
                        "remaining_value": max(0.0, min(100.0, float(percent))),
                    }
                )

            repository.bulk_update_inventory_remaining_values(db, updates)

        # 6) ✅ 전수조사 폐기 커밋 (유효기한 경과면 무조건 폐기)
        if adjust_disposal:
            commit_audit_disposal_expired(
                db,
                session_id=session_id,
                user_id=actor_user_id,
                lines=[{"instance_id": int(x.instance_id), "note": (x.note or "유효기간 경과")} for x in adjust_disposal],
            )

        # 7) inventory_check + lines 생성
        check_row = repository.create_inventory_check(db, session_id=session_id, user_id=actor_user_id)
        if not check_row:
            raise HTTPException(status_code=500, detail="Failed to create inventory_check")
        check_id = int(check_row["check_id"])

        system_rows = repository.get_system_count_by_item(db)
        counted_rows = repository.get_counted_count_by_item_from_scanned(db, scanned_uniq)

        system_map = {int(rw["item_id"]): int(rw["cnt"]) for rw in system_rows}
        counted_map = {int(rw["item_id"]): int(rw["cnt"]) for rw in counted_rows}

        all_item_ids = sorted(set(system_map.keys()) | set(counted_map.keys()))
        name_map = repository.get_item_names_by_item_ids(db, all_item_ids)

        lines: list[dict] = []
        diff_items: list[DiffItemOut] = []

        for item_id in all_item_ids:
            system_val = int(system_map.get(item_id, 0))
            counted_val = int(counted_map.get(item_id, 0))

            lines.append(
                {
                    "item_id": item_id,
                    "system_remaining_value": system_val,
                    "counted_remaining_value": counted_val,
                }
            )

            if system_val != counted_val:
                diff_items.append(
                    DiffItemOut(
                        item_id=item_id,
                        item_name=name_map.get(item_id, ""),
                        system_remaining_value=system_val,
                        counted_remaining_value=counted_val,
                    )
                )

        repository.create_inventory_check_lines(db, check_id=check_id, lines=lines)

        # 8) 책임 인계 + 세션 종료
        ended = repository.end_current_responsibility_if_matches(db, from_user_id=from_user_id)
        if ended == 0:
            raise HTTPException(
                status_code=409,
                detail={"code": "RESPONSIBLE_MISMATCH", "msg": "현재 담당자와 인계자가 일치하지 않습니다."},
            )

        final_summary = summary or f"handover {handover_id} confirmed to user {to_user_id}"
        new_row = repository.create_fridge_responsibility(
            db,
            check_id=check_id,
            user_id=to_user_id,
            memo=memo,
            summary=final_summary,
        )

        finished = sessions_repository.finish_session(db, session_id=session_id, user_id=actor_user_id)
        if finished is None:
            raise HTTPException(status_code=400, detail="Session not found or already ended")

        db.commit()

        try:
            repository.user_broker.publish(
                {
                    "type": "RESPONSIBLE_CHANGED",
                    "responsibility_id": int(new_row["responsibility_id"]) if new_row else None,
                    "from_user_id": from_user_id,
                    "to_user_id": to_user_id,
                    "check_id": check_id,
                    "changed_at": datetime.now(timezone.utc).isoformat(),
                }
            )
        except Exception:
            pass

    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to confirm handover: {exc}") from exc

    return HandoverConfirmOut(
        status="COMPLETED",
        changed_at=datetime.now(timezone.utc),
        check_id=check_id,
        diff_items=diff_items,
    )


def get_handover_list(db: Session, *, page: int, size: int) -> HandoverListOut:
    limit = size
    offset = (page - 1) * size

    total = repository.get_handover_total(db)
    rows = repository.get_handover_list(db, limit=limit, offset=offset)

    items: list[HandoverListItemOut] = []
    for r in rows:
        memo_preview = (r.get("memo") or r.get("summary") or None)
        if memo_preview and len(memo_preview) > 80:
            memo_preview = memo_preview[:80] + "…"

        items.append(
            HandoverListItemOut(
                handover_id=int(r["handover_id"]),
                changed_at=r["changed_at"],
                from_user_id=r.get("from_user_id"),
                from_user_name=r.get("from_user_name"),
                to_user_id=int(r["to_user_id"]),
                to_user_name=str(r["to_user_name"]),
                total_count=int(r["total_count"] or 0),
                controlled_count=int(r["controlled_count"] or 0),
                temperature=r.get("temperature"),
                memo_preview=memo_preview,
                pending_count=0,
            )
        )

    return HandoverListOut(total=total, items=items)


def get_handover_detail(db: Session, handover_id: int) -> HandoverDetailOut:
    row = repository.get_handover_one(db, handover_id=handover_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Handover not found")

    check_id = int(row["check_id"])
    lines = repository.get_check_lines_with_item(db, check_id=check_id)

    inventory_items: list[HandoverInventoryItemOut] = []
    for ln in lines:
        item_id = int(ln["item_id"])
        inst_rows = repository.get_inventory_instances_by_item(db, item_id=item_id, limit=200)

        instances = [
            HandoverInventoryInstanceOut(
                barcode_id=str(ir["barcode_id"]),
                expires_at=ir["expires_at"],
                is_opened=bool(ir["is_opened"]),
                opened_at=ir["opened_at"],
                remaining_value=float(ir["remaining_value"] or 0.0),
                note=ir.get("note"),
                location=None,
            )
            for ir in inst_rows
        ]

        inventory_items.append(
            HandoverInventoryItemOut(
                item_id=item_id,
                item_name=str(ln["item_name"]),
                unit=str(ln["unit"]),
                quantity=int(ln["quantity"] or 0),
                is_controlled=bool(ln["is_controlled"]),
                instances=instances,
            )
        )

    return HandoverDetailOut(
        handover_id=int(row["handover_id"]),
        status="COMPLETED",
        changed_at=row["changed_at"],
        from_user_id=row.get("from_user_id"),
        from_user_name=row.get("from_user_name"),
        to_user_id=int(row["to_user_id"]),
        to_user_name=str(row["to_user_name"]),
        temperature=row.get("temperature"),
        total_count=int(row["total_count"] or 0),
        controlled_count=int(row["controlled_count"] or 0),
        memo=row.get("memo"),
        summary=row.get("summary"),
        pending_tasks=[],
        inventory_items=inventory_items,
    )
