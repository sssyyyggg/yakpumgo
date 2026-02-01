from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.handover import repository
from app.domains.handover.schemas import (
    HandoverScanValidateOut,
    HandoverConfirmOut,
    DiffItemOut,
    HandoverListOut,
    HandoverListItemOut,
    HandoverDetailOut,
    HandoverInventoryItemOut,
    HandoverInventoryInstanceOut,
)
from app.domains.sessions import repository as sessions_repository


def _dedupe_keep_order(xs: list[str]) -> list[str]:
    return list(dict.fromkeys(xs))


def validate_scan(db: Session, barcode_id: str, scanned_barcode_ids: list[str]) -> HandoverScanValidateOut:
    total_count = repository.get_inventory_total_count(db)
    scanned_uniq = _dedupe_keep_order(scanned_barcode_ids)

    if barcode_id in scanned_uniq:
        inv = repository.get_inventory_by_barcode(db, barcode_id)
        return HandoverScanValidateOut(
            status="DUPLICATE",
            barcode_id=barcode_id,
            item_id=int(inv["item_id"]) if inv else None,
            item_name=str(inv["item_name"]) if inv else None,
            scanned_count=len(scanned_uniq),
            total_count=total_count,
        )

    inv = repository.get_inventory_by_barcode(db, barcode_id)
    if inv is None:
        return HandoverScanValidateOut(
            status="NOT_FOUND",
            barcode_id=barcode_id,
            scanned_count=len(scanned_uniq),
            total_count=total_count,
        )

    return HandoverScanValidateOut(
        status="OK",
        barcode_id=barcode_id,
        item_id=int(inv["item_id"]),
        item_name=str(inv["item_name"]),
        scanned_count=len(scanned_uniq) + 1,
        total_count=total_count,
    )


def confirm_handover(
    db: Session,
    session_id: str,
    user_id: int,
    handover_id: int,
    to_user_id: int,
    tag_id: str,
    scanned_barcode_ids: list[str],
    memo: Optional[str],
    summary: Optional[str],
) -> HandoverConfirmOut:
    if not tag_id:
        raise HTTPException(status_code=401, detail={"code": "TAG_ERR", "msg": "인증 실패"})

    scanned_uniq = _dedupe_keep_order(scanned_barcode_ids)
    if not scanned_uniq:
        raise HTTPException(status_code=400, detail="No scanned barcodes")

    try:
        # 0) session 검증
        sess = repository.get_session_for_confirm(db, session_id=session_id, user_id=user_id)
        if sess is None:
            raise HTTPException(status_code=400, detail="Session not found / not MANAGE / already ended")

        # 1) 전수조사 검증
        all_barcodes = repository.get_inventory_all_barcodes(db)
        all_set = set(all_barcodes)
        scanned_set = set(scanned_uniq)

        not_found = [b for b in scanned_uniq if b not in all_set]
        if not_found:
            raise HTTPException(
                status_code=400,
                detail={"code": "BARCODE_NOT_FOUND", "msg": "재고에 없는 바코드가 포함됨", "data": {"barcodes": not_found}},
            )

        missing = [b for b in all_barcodes if b not in scanned_set]
        if missing:
            raise HTTPException(
                status_code=400,
                detail={"code": "INVENTORY_MISSING", "msg": "전수조사 누락 바코드가 존재함", "data": {"barcodes": missing}},
            )

        # 2) inventory_check 생성
        check_row = repository.create_inventory_check(db, session_id=session_id, user_id=to_user_id)
        if not check_row:
            raise HTTPException(status_code=500, detail="Failed to create inventory_check")
        check_id = int(check_row["check_id"])

        # 3) check_line 생성
        system_rows = repository.get_system_count_by_item(db)
        counted_rows = repository.get_counted_count_by_item_from_scanned(db, scanned_uniq)
        counted_map = {int(rw["item_id"]): int(rw["cnt"]) for rw in counted_rows}

        item_ids = [int(s["item_id"]) for s in system_rows]
        name_map = repository.get_item_names_by_item_ids(db, item_ids)

        lines: list[dict] = []
        diff_items: list[DiffItemOut] = []

        for s in system_rows:
            item_id = int(s["item_id"])
            system_val = int(s["cnt"])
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

        # 4) fridge_responsibility 종료/생성
        cur = repository.get_current_responsibility(db)
        if cur is not None:
            repository.end_current_responsibility(db, responsibility_id=int(cur["responsibility_id"]))

        final_summary = summary or f"handover {handover_id} confirmed to user {to_user_id}"
        repository.create_fridge_responsibility(
            db,
            check_id=check_id,
            user_id=to_user_id,
            memo=memo,
            summary=final_summary,
        )

        # 5) session 종료
        finished = sessions_repository.finish_session(db, session_id=session_id, user_id=user_id)
        if finished is None:
            raise HTTPException(status_code=400, detail="Session not found or already ended")

        db.commit()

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


def get_handover_list(db: Session, limit: int, offset: int) -> HandoverListOut:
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
