from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.sessions import repository as sessions_repository
from app.domains.inbound import repository
from app.domains.inbound.schemas import ValidationMessage, InboundItemIn

KST = ZoneInfo("Asia/Seoul")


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


def _validate_items(db: Session, items) -> tuple[list[ValidationMessage], list[ValidationMessage], dict[str, dict]]:
    errors: list[ValidationMessage] = []
    warnings: list[ValidationMessage] = []

    barcodes = [item.barcode for item in items]
    item_map = repository.fetch_items_by_barcodes(db, barcodes)

    today = datetime.now(KST).date()
    seen: set[str] = set()

    for idx, item in enumerate(items):
        if item.quantity < 1:
            errors.append(
                ValidationMessage(
                    code="INVALID_QUANTITY",
                    message="quantity must be >= 1",
                    index=idx,
                )
            )

        if item.expiry_date is None:
            errors.append(
                ValidationMessage(
                    code="EXPIRY_REQUIRED",
                    message="expiry_date is required",
                    index=idx,
                )
            )
        elif item.expiry_date.tzinfo is None:
            errors.append(
                ValidationMessage(
                    code="EXPIRY_TZ_REQUIRED",
                    message="expiry_date must include timezone offset",
                    index=idx,
                )
            )
        elif item.expiry_date.astimezone(KST).date() < today:
            errors.append(
                ValidationMessage(
                    code="EXPIRY_IN_PAST",
                    message="expiry_date is in the past",
                    index=idx,
                )
            )

        item_info = item_map.get(item.barcode)
        if item_info is None:
            errors.append(
                ValidationMessage(
                    code="BARCODE_NOT_FOUND",
                    message="barcode not found in item_master",
                    index=idx,
                )
            )
        else:
            if item.barcode in seen:
                warnings.append(
                    ValidationMessage(
                        code="DUPLICATE_BARCODE",
                        message="duplicate barcode; consider merging on client",
                        index=idx,
                    )
                )
            if item_info.get("is_controlled"):
                warnings.append(
                    ValidationMessage(
                        code="CONTROLLED_CHECK",
                        message="controlled item; double-check before commit",
                        index=idx,
                    )
                )

        seen.add(item.barcode)

    return errors, warnings, item_map


def _dump_messages(messages: list[ValidationMessage]) -> list[dict]:
    dumped = []
    for msg in messages:
        if hasattr(msg, "model_dump"):
            dumped.append(msg.model_dump())
        else:
            dumped.append(msg.dict())
    return dumped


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


def validate_inbound(db: Session, items):
    errors, warnings, _ = _validate_items(db, items)
    return {
        "ok": len(errors) == 0,
        "warnings": warnings,
        "errors": errors,
    }


def commit_inbound(db: Session, session_id: str, user_id: int, items):
    _require_active_session(db, session_id, user_id)

    errors, warnings, item_map = _validate_items(db, items)
    if errors:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "VALIDATION_FAILED",
                "errors": _dump_messages(errors),
                "warnings": _dump_messages(warnings),
            },
        )

    instances = []
    try:
        for item in items:
            item_info = item_map.get(item.barcode)
            if not item_info:
                raise HTTPException(status_code=400, detail="Validation failed")

            # Store expiry_date normalized to UTC.
            initial_expires_at = _to_utc(item.expiry_date)
            
            calculated_expires_at = initial_expires_at
            
            # --- START: New logic for is_opened and paos_hours ---
            if item.is_opened:
                paos_hours = repository.fetch_paos_hours_by_item_id(db, item_info["item_id"])
                if paos_hours is None:
                    raise HTTPException(
                        status_code=422,
                        detail={
                            "code": "PAOS_HOURS_MISSING",
                            "message": "paos_hours is required for opened items but not found in item_master",
                            "index": items.index(item),
                        },
                    )
                # Calculate expires_at based on current time + paos_hours
                calculated_expires_at = datetime.now(timezone.utc) + timedelta(hours=paos_hours)
            # --- END: New logic for is_opened and paos_hours ---

            instance_id = repository.insert_inbound_history(
                db,
                session_id=session_id,
                item_id=item_info["item_id"],
                barcode_id=item.raw_barcode,
                expires_at=calculated_expires_at,
                remaining_value=item.quantity,
                note=item.note,
            )

            if instance_id is None:
                raise HTTPException(status_code=500, detail="Failed to create inbound history")

            repository.insert_inventory(
                db,
                instance_id=instance_id,
                item_id=item_info["item_id"],
                barcode_id=item.raw_barcode,
                expires_at=calculated_expires_at,
                remaining_value=item.quantity,
                note=item.note,
                is_opened=item.is_opened,
            )

            instances.append(
                {
                    "instance_id": instance_id,
                    "item_id": item_info["item_id"],
                    "barcode": item.barcode,
                    "expiry_date": item.expiry_date,
                    "quantity": item.quantity,
                }
            )

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to commit inbound") from exc

    return {
        "session_id": session_id,
        "created_count": len(instances),
        "instances": instances,
    }


def get_inbound_history(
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


def get_inbound_history_detail(db: Session, session_id: str):
    _require_session_exists(db, session_id)
    lines = repository.list_history_lines(db, session_id)
    return {
        "session_id": session_id,
        "items": lines,
    }


def commit_inbound_audit_no_commit(
    db: Session,
    *,
    session_id: str,
    user_id: int,
    items: Iterable[InboundItemIn],
) -> dict[str, Any]:
    _require_active_session(db, session_id, user_id)

    errors, warnings, item_map = _validate_items(db, items)
    if errors:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "VALIDATION_FAILED",
                "errors": _dump_messages(errors),
                "warnings": _dump_messages(warnings),
            },
        )

    instances: list[dict[str, Any]] = []

    try:
        for item in items:
            item_info = item_map.get(item.barcode)
            if not item_info:
                raise HTTPException(status_code=400, detail="Validation failed")

            expires_at = _to_utc(item.expiry_date)
            
            calculated_expires_at = expires_at
            
            # --- START: New logic for is_opened and paos_hours ---
            if item.is_opened:
                paos_hours = repository.fetch_paos_hours_by_item_id(db, item_info["item_id"])
                if paos_hours is None:
                    raise HTTPException(
                        status_code=422,
                        detail={
                            "code": "PAOS_HOURS_MISSING",
                            "message": "paos_hours is required for opened items but not found in item_master",
                            "index": items.index(item),
                        },
                    )
                # Calculate expires_at based on current time + paos_hours
                calculated_expires_at = datetime.now(timezone.utc) + timedelta(hours=paos_hours)
            # --- END: New logic for is_opened and paos_hours ---

            instance_id = repository.insert_inbound_history(
                db,
                session_id=session_id,
                item_id=item_info["item_id"],
                barcode_id=item.raw_barcode,
                expires_at=calculated_expires_at,
                remaining_value=item.quantity,
                note=item.note,
            )
            if instance_id is None:
                raise HTTPException(status_code=500, detail="Failed to create inbound history")

            repository.insert_inventory(
                db,
                instance_id=instance_id,
                item_id=item_info["item_id"],
                barcode_id=item.raw_barcode,
                expires_at=calculated_expires_at,
                remaining_value=item.quantity,
                note=item.note,
                is_opened=item.is_opened,
            )

            instances.append(
                {
                    "instance_id": instance_id,
                    "item_id": item_info["item_id"],
                    "barcode": item.barcode,
                    "expiry_date": item.expiry_date,
                    "quantity": item.quantity,
                }
            )

    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=500, detail="Failed to commit inbound (audit/no-commit)") from exc

    return {
        "session_id": session_id,
        "created_count": len(instances),
        "instances": instances,
    }
