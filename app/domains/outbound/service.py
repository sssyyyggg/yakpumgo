from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.sessions import repository as sessions_repository
from app.domains.outbound import repository
from app.domains.outbound.schemas import OutboundLineIn, ValidationMessage


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _ensure_tz(dt: datetime | None, name: str) -> None:
    if dt is not None and dt.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail=f"{name} must include timezone offset",
        )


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


def _validate_lines(db: Session, lines) -> tuple[list[ValidationMessage], list[ValidationMessage], dict[int, dict]]:
    errors: list[ValidationMessage] = []
    warnings: list[ValidationMessage] = []

    instance_ids = [line.instance_id for line in lines]
    inventory_map = repository.fetch_inventory_by_ids(db, instance_ids)
    existing_outbound = repository.fetch_outbound_instance_ids(db, instance_ids)

    now = datetime.now(timezone.utc)
    seen: set[int] = set()
    for idx, line in enumerate(lines):
        if line.instance_id in seen:
            errors.append(
                ValidationMessage(
                    code="DUPLICATE_INSTANCE",
                    message="duplicate instance_id in request",
                    index=idx,
                )
            )
        seen.add(line.instance_id)

        if line.quantity < 1:
            errors.append(
                ValidationMessage(
                    code="INVALID_QUANTITY",
                    message="quantity must be >= 1",
                    index=idx,
                )
            )

        inv = inventory_map.get(line.instance_id)
        if inv is None:
            errors.append(
                ValidationMessage(
                    code="INSTANCE_NOT_FOUND",
                    message="inventory instance not found",
                    index=idx,
                )
            )
            continue

        if line.instance_id in existing_outbound:
            errors.append(
                ValidationMessage(
                    code="ALREADY_OUTBOUNDED",
                    message="outbound already recorded for this instance",
                    index=idx,
                )
            )

        if inv.get("expires_at") is not None and inv["expires_at"] < now:
            errors.append(
                ValidationMessage(
                    code="EXPIRED",
                    message="inventory item has expired",
                    index=idx,
                )
            )

        if inv["remaining_value"] != line.quantity:
            errors.append(
                ValidationMessage(
                    code="PARTIAL_OUTBOUND_NOT_ALLOWED",
                    message="quantity must equal remaining_value",
                    index=idx,
                )
            )

        if inv["remaining_value"] < line.quantity:
            errors.append(
                ValidationMessage(
                    code="INSUFFICIENT_STOCK",
                    message="remaining_value is less than requested quantity",
                    index=idx,
                )
            )

    return errors, warnings, inventory_map


def _dump_messages(messages: list[ValidationMessage]) -> list[dict]:
    dumped = []
    for msg in messages:
        if hasattr(msg, "model_dump"):
            dumped.append(msg.model_dump())
        else:
            dumped.append(msg.dict())
    return dumped


def validate_outbound(db: Session, lines):
    errors: list[ValidationMessage] = []
    warnings: list[ValidationMessage] = []

    raw_barcodes = [line.raw_barcode for line in lines]
    inventory_by_barcode = repository.fetch_inventory_by_barcodes(db, raw_barcodes)

    normalized_lines: list[OutboundLineIn] = []
    for idx, line in enumerate(lines):
        inv = inventory_by_barcode.get(line.raw_barcode)
        if inv is None:
            errors.append(
                ValidationMessage(
                    code="INVENTORY_NOT_FOUND",
                    message="inventory not found for raw barcode",
                    index=idx,
                )
            )
            continue
        normalized_lines.append(
            OutboundLineIn(
                instance_id=inv["instance_id"],
                quantity=line.quantity,
            )
        )

    if normalized_lines:
        v_errors, v_warnings, _ = _validate_lines(db, normalized_lines)
        errors.extend(v_errors)
        warnings.extend(v_warnings)
    return {
        "ok": len(errors) == 0,
        "warnings": warnings,
        "errors": errors,
    }


def commit_outbound(db: Session, session_id: str, user_id: int, lines):
    _require_active_session(db, session_id, user_id)

    errors, warnings, inventory_map = _validate_lines(db, lines)
    if errors:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "VALIDATION_FAILED",
                "errors": _dump_messages(errors),
                "warnings": _dump_messages(warnings),
            },
        )

    results = []
    try:
        for line in lines:
            inv = inventory_map.get(line.instance_id)
            if not inv:
                raise HTTPException(status_code=404, detail="Inventory instance not found")

            updated = repository.decrement_inventory(db, line.instance_id, line.quantity)
            if updated is None:
                raise HTTPException(status_code=400, detail="Insufficient stock")

            if updated["remaining_value"] == 0:
                repository.delete_inventory(db, updated["instance_id"])

            repository.insert_outbound_history(
                db,
                instance_id=updated["instance_id"],
                session_id=session_id,
                item_id=updated["item_id"],
                barcode_id=updated.get("barcode_id"),
                expires_at=updated.get("expires_at"),
                quantity=line.quantity,
                note=updated.get("note"),
            )

            results.append(
                {
                    "instance_id": updated["instance_id"],
                    "item_id": updated["item_id"],
                    "quantity": line.quantity,
                    "remaining_after": updated["remaining_value"],
                    "expires_at": updated.get("expires_at"),
                    "barcode_id": updated.get("barcode_id"),
                }
            )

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


def get_outbound_history(
    db: Session,
    from_dt: datetime | None,
    to_dt: datetime | None,
    user_id: int | None,
    page: int,
    size: int,
):
    from_dt, to_dt = _resolve_range(from_dt, to_dt)
    offset = (page - 1) * size

    total = repository.count_history_summary(db, from_dt, to_dt, user_id)
    items = repository.list_history_summary(db, from_dt, to_dt, user_id, size, offset)

    return {
        "total": total,
        "page": page,
        "size": size,
        "items": items,
    }


def get_outbound_history_detail(db: Session, session_id: str):
    _require_session_exists(db, session_id)
    lines = repository.list_history_lines(db, session_id)
    return {
        "session_id": session_id,
        "items": lines,
    }
