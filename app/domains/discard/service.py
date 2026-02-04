from __future__ import annotations
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.sessions import repository as sessions_repository
from app.domains.discard import repository
from app.domains.discard.schemas import ValidationMessage
from app.domains.outbound import repository as outbound_repository

AUDIT_DISPOSAL_PREFIX = "[전수조사 조정] "

# 시간대 유틸 (KST 등 필요시 수정, 여기선 UTC/None 처리 유지)
def _ensure_tz(dt: datetime | None, name: str) -> None:
    if dt is not None and dt.tzinfo is None:
        raise HTTPException(status_code=422, detail=f"{name} must include timezone offset")

def _resolve_range(from_dt: datetime | None, to_dt: datetime | None) -> tuple[datetime, datetime]:
    _ensure_tz(from_dt, "from")
    _ensure_tz(to_dt, "to")
    now = datetime.now(timezone.utc)
    if from_dt is None and to_dt is None:
        to_dt = now
        from_dt = now - timedelta(hours=24)
    elif from_dt is None and to_dt is not None:
        from_dt = to_dt - timedelta(hours=24)
    elif from_dt is not None and to_dt is None:
        to_dt = now
    return from_dt, to_dt

def _require_active_session(db: Session, session_id: str, user_id: int) -> None:
    session_row = sessions_repository.get_session_by_id(db, session_id)
    if session_row is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session_row["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Session user mismatch")
    if session_row["ended_at"] is not None:
        raise HTTPException(status_code=409, detail="Session already finished")

def _require_session_exists(db: Session, session_id: str) -> None:
    session_row = sessions_repository.get_session_by_id(db, session_id)
    if session_row is None:
        raise HTTPException(status_code=404, detail="Session not found")

# [수정] 단순화된 Validate (Outbound와 동일)
def validate_discard(db: Session, lines):
    errors: list[ValidationMessage] = []
    warnings: list[ValidationMessage] = []
    
    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_by_barcode = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    for idx, line in enumerate(lines):
        if not inventory_by_barcode.get(line.raw_barcode):
            errors.append(
                ValidationMessage(
                    code="INVENTORY_NOT_FOUND",
                    message=f"Inventory not found: {line.raw_barcode}",
                    index=idx,
                )
            )
    
    return {"ok": len(errors) == 0, "warnings": warnings, "errors": errors}

# [수정] 바코드 기반 전량 폐기 로직
def commit_discard(db: Session, session_id: str, user_id: int, lines):
    _require_active_session(db, session_id, user_id)

    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_map = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    results = []
    disposal_at = datetime.now() # DB 시간대에 맞게 조정 필요

    try:
        for line in lines:
            inv = inventory_map.get(line.raw_barcode)
            if not inv:
                raise HTTPException(status_code=404, detail=f"Inventory not found: {line.raw_barcode}")

            # 전량 폐기
            qty_to_discard = inv["remaining_value"]
            instance_id = inv["instance_id"]

            updated = repository.decrement_inventory(db, instance_id, qty_to_discard)
            if updated is None:
                raise HTTPException(status_code=400, detail="Insufficient stock")

            if updated["remaining_value"] <= 0:
                repository.delete_inventory(db, instance_id)

            repository.insert_outbound_history(
                db,
                instance_id=updated["instance_id"],
                session_id=session_id,
                item_id=updated["item_id"],
                barcode_id=updated.get("barcode_id"),
                expires_at=updated.get("expires_at"),
                quantity=qty_to_discard,
                note=updated.get("note"),
                disposal_reason=line.reason,
                disposal_at=disposal_at,
            )

            results.append({
                "instance_id": updated["instance_id"],
                "item_id": updated["item_id"],
                "quantity": qty_to_discard,
                "remaining_after": 0,
                "reason": line.reason,
                "expires_at": updated.get("expires_at"),
                "barcode_id": updated.get("barcode_id"),
            })

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to commit discard") from exc

    return {
        "session_id": session_id,
        "processed_count": len(results),
        "lines": results,
    }

def get_discard_history(db: Session, from_dt, to_dt, user_id, page, size):
    from_dt, to_dt = _resolve_range(from_dt, to_dt)
    offset = (page - 1) * size
    total = repository.count_history_summary(db, from_dt, to_dt, user_id)
    items = repository.list_history_summary(db, from_dt, to_dt, user_id, size, offset)
    return {"total": total, "page": page, "size": size, "items": items}

def get_discard_history_detail(db: Session, session_id: str):
    _require_session_exists(db, session_id)
    lines = repository.list_history_lines(db, session_id)
    return {"session_id": session_id, "items": lines}


def commit_audit_disposal_expired(
    db: Session,
    *,
    session_id: str,
    user_id: int,
    lines: list[dict],
) -> dict:

    if not lines:
        return {"ok": True, "discarded": 0}

    _require_active_session(db, session_id, user_id)

    try:
        instance_ids = sorted({int(x["instance_id"]) for x in lines if x.get("instance_id") is not None})
    except Exception:
        raise HTTPException(status_code=400, detail={"code": "INVALID_INPUT", "msg": "instance_id 파싱 실패"})

    if not instance_ids:
        return {"ok": True, "discarded": 0}

    note_map = {int(x["instance_id"]): (x.get("note") or "유효기간 경과") for x in lines if x.get("instance_id") is not None}

    try:
        inv_map = outbound_repository.fetch_inventory_by_ids(db, instance_ids)
        missing = [iid for iid in instance_ids if iid not in inv_map]
        if missing:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "DISPOSAL_INSTANCE_NOT_FOUND",
                    "msg": "폐기 대상 instance_id가 inventory에 없습니다.",
                    "data": {"instance_ids": missing},
                },
            )

        now = datetime.now(timezone.utc)

        not_expired = []
        for iid in instance_ids:
            row = inv_map[iid]
            exp = row.get("expires_at")

            if exp is None:
                not_expired.append({"instance_id": iid, "reason": "expires_at is null"})
                continue

            if getattr(exp, "tzinfo", None) is None:
                exp = exp.replace(tzinfo=timezone.utc)

            if exp >= now:
                not_expired.append({"instance_id": iid, "expires_at": exp.isoformat()})

        if not_expired:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "DISPOSAL_NOT_EXPIRED",
                    "msg": "유효기간 경과가 아닌 재고가 폐기 목록에 포함되어 있습니다.",
                    "data": {"items": not_expired},
                },
            )

        for iid in instance_ids:
            row = inv_map[iid]
            qty = float(row.get("remaining_value") or 0.0)
            note = (AUDIT_DISPOSAL_PREFIX + (note_map.get(iid) or "유효기간 경과")).strip()

            outbound_repository.insert_outbound_history(
                db=db,
                instance_id=iid,
                session_id=session_id,
                item_id=int(row["item_id"]),
                barcode_id=row.get("barcode_id"),
                expires_at=row.get("expires_at"),
                quantity=qty,
                note=note,
                disposal_reason="EXPIRED",
                disposal_at=now,
            )

            updated = outbound_repository.decrement_inventory(db, instance_id=iid, quantity=qty)
            if not updated:
                raise HTTPException(
                    status_code=409,
                    detail={
                        "code": "DISPOSAL_CONFLICT",
                        "msg": "inventory 차감에 실패했습니다(동시성/잔량 부족).",
                        "data": {"instance_id": iid},
                    },
                )

            outbound_repository.delete_inventory(db, instance_id=iid)

        return {"ok": True, "discarded": len(instance_ids)}

    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=500, detail=f"Failed to commit audit disposal: {exc}") from exc
