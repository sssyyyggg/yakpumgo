from __future__ import annotations
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.sessions import repository as sessions_repository
from app.domains.outbound import repository
from app.domains.outbound.schemas import ValidatedItemOut, ValidationMessage

def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)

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
    return _to_utc(from_dt), _to_utc(to_dt)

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

# [수정] 단순화된 검증 로직: 재고 존재 여부만 확인하고 정보 반환
def validate_outbound(db: Session, lines):
    errors: list[ValidationMessage] = []
    warnings: list[ValidationMessage] = []
    validated_items: list[ValidatedItemOut] = []

    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_by_barcode = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    for idx, line in enumerate(lines):
        inv = inventory_by_barcode.get(line.raw_barcode)
        
        if inv is None:
            errors.append(
                ValidationMessage(
                    code="INVENTORY_NOT_FOUND",
                    message=f"Inventory not found for barcode: {line.raw_barcode}",
                    index=idx,
                )
            )
            continue
            
        validated_items.append(
            ValidatedItemOut(
                raw_barcode=line.raw_barcode,
                instance_id=inv["instance_id"],
                remaining_value=inv["remaining_value"]
            )
        )

    return {
        "ok": len(errors) == 0,
        "warnings": warnings,
        "errors": errors,
        "validated_items": validated_items,
    }

# [수정] 전량 출고 로직: 수량 무시하고 DB 잔량 전체 차감
def commit_outbound(db: Session, session_id: str, user_id: int, lines):
    _require_active_session(db, session_id, user_id)

    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_map = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    results = []
    try:
        for line in lines:
            inv = inventory_map.get(line.raw_barcode)
            if not inv:
                # 검증을 통과했더라도 그 사이에 삭제되었을 수 있음
                raise HTTPException(status_code=404, detail=f"Inventory not found: {line.raw_barcode}")

            # 전량 출고 (DB에 있는 만큼)
            qty_to_dispense = inv["remaining_value"]
            instance_id = inv["instance_id"]

            updated = repository.decrement_inventory(db, instance_id, qty_to_dispense)
            if updated is None:
                raise HTTPException(status_code=400, detail="Insufficient stock")

            # 잔량이 0이 되었으므로 삭제
            if updated["remaining_value"] <= 0:
                repository.delete_inventory(db, instance_id)

            repository.insert_outbound_history(
                db,
                instance_id=updated["instance_id"],
                session_id=session_id,
                item_id=updated["item_id"],
                barcode_id=updated.get("barcode_id"),
                expires_at=updated.get("expires_at"),
                quantity=qty_to_dispense,
                note=updated.get("note"),
            )

            results.append({
                "instance_id": updated["instance_id"],
                "item_id": updated["item_id"],
                "quantity": qty_to_dispense,
                "remaining_after": 0,
                "expires_at": updated.get("expires_at"),
                "barcode_id": updated.get("barcode_id"),
            })

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to commit outbound") from exc

    return {
        "session_id": session_id,
        "processed_count": len(results),
        "lines": results,
    }

def get_outbound_history(db: Session, from_dt, to_dt, user_id, page, size):
    from_dt, to_dt = _resolve_range(from_dt, to_dt)
    offset = (page - 1) * size
    total = repository.count_history_summary(db, from_dt, to_dt, user_id)
    items = repository.list_history_summary(db, from_dt, to_dt, user_id, size, offset)
    return {"total": total, "page": page, "size": size, "items": items}

def get_outbound_history_detail(db: Session, session_id: str):
    _require_session_exists(db, session_id)
    lines = repository.list_history_lines(db, session_id)
    return {"session_id": session_id, "items": lines}