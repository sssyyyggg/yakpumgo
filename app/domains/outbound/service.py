from __future__ import annotations
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from typing import Any

from app.domains.sessions import repository as sessions_repository
from app.domains.outbound import repository
from app.domains.outbound.schemas import ValidationMessage, ValidatedItemOut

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
                remaining_value=inv["remaining_value"],
                expires_at=inv["expires_at"]  # ✅ 유효기간을 담아주는 부분
            )
        )

    return {
        "ok": len(errors) == 0,
        "warnings": warnings,
        "errors": errors,
        "validated_items": validated_items,
    }

def commit_outbound(db: Session, session_id: str, user_id: int, lines):
    _require_active_session(db, session_id, user_id)

    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_map = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    results = []
    try:
        for line in lines:
            inv = inventory_map.get(line.raw_barcode)
            if not inv:
                raise HTTPException(status_code=404, detail=f"Inventory not found: {line.raw_barcode}")

            qty_to_dispense = inv["remaining_value"]
            instance_id = inv["instance_id"]

            updated = repository.decrement_inventory(db, instance_id, qty_to_dispense)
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
                quantity=line.quantity,
                note=(line.note if getattr(line, "note", None) else updated.get("note")),  # ✅ 요청 note 우선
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


def _get_instance_id(ln: Any) -> int:
    if hasattr(ln, "instance_id"):
        return int(getattr(ln, "instance_id"))
    if isinstance(ln, dict) and "instance_id" in ln:
        return int(ln["instance_id"])
    raise HTTPException(status_code=422, detail="Invalid line item: instance_id is required")

def _get_note(ln: Any) -> str | None:
    if hasattr(ln, "note"):
        return getattr(ln, "note")
    if isinstance(ln, dict):
        return ln.get("note")
    return None


def commit_audit_outbound_missing(
    db: Session,
    session_id: str,
    user_id: int,
    lines,
) -> dict:
    _require_active_session(db, session_id, user_id)

    ids = [_get_instance_id(x) for x in lines]
    inv_map = repository.fetch_inventory_by_instance_ids(db, ids)

    missing = [i for i in ids if i not in inv_map]
    if missing:
        raise HTTPException(404, detail={"code": "INVENTORY_NOT_FOUND", "instance_ids": missing})

    results = []
    try:
        for ln in lines:
            instance_id = _get_instance_id(ln)
            inv = inv_map[instance_id]
            qty = float(inv["remaining_value"] or 0)

            if qty <= 0:
                continue

            updated = repository.decrement_inventory(db, int(inv["instance_id"]), qty)
            if updated is None:
                raise HTTPException(400, detail="Insufficient stock")

            if updated["remaining_value"] <= 0:
                repository.delete_inventory(db, int(updated["instance_id"]))

            note_raw = _get_note(ln)
            note = ("[전수조사 조정] " + (note_raw or "냉장고 없음/DB 존재")).strip()

            repository.insert_outbound_history(
                db,
                instance_id=int(updated["instance_id"]),
                session_id=session_id,
                item_id=int(updated["item_id"]),
                barcode_id=updated.get("barcode_id"),
                expires_at=updated.get("expires_at"),
                quantity=qty,
                note=note,
            )

            results.append({
                "instance_id": int(updated["instance_id"]),
                "item_id": int(updated["item_id"]),
                "quantity": qty,
            })

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to commit audit outbound missing") from exc

    return {"session_id": session_id, "processed_count": len(results), "lines": results}
