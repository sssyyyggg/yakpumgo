from __future__ import annotations

import json
from datetime import datetime

import redis as redis_lib
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.redis_keys import TEMP_LATEST_KEY, TEMP_LATEST_TTL_SECONDS
from app.domains.temperature import repository
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureDeviceIn,
    TemperatureEventLatestOut,
    TemperatureLatestOut,
    TemperatureLogOut,
    TemperatureActionOut,
)


def get_latest_event(db: Session) -> TemperatureEventLatestOut:
    result = repository.fetch_latest_event(db)
    if not result:
        raise HTTPException(status_code=404, detail="No temperature event found")
    event_row, actions = result

    start = TemperatureLogOut(
        temp_log_id=event_row["start_temp_log_id"],
        temperature=event_row["start_temperature"],
        recorded_at=event_row["start_recorded_at"],
        is_abnormal=event_row["start_is_abnormal"],
    )

    end = None
    if event_row["end_temp_log_id"] is not None:
        end = TemperatureLogOut(
            temp_log_id=event_row["end_temp_log_id"],
            temperature=event_row["end_temperature"],
            recorded_at=event_row["end_recorded_at"],
            is_abnormal=event_row["end_is_abnormal"],
        )

    return TemperatureEventLatestOut(
        event_id=event_row["event_id"],
        event_type=event_row["event_type"],
        start=start,
        end=end,
        actions=[TemperatureActionOut(**action) for action in actions],
    )


def create_action(db: Session, event_id: int, payload: TemperatureActionCreateIn) -> TemperatureActionOut:
    if not repository.event_exists(db, event_id):
        raise HTTPException(status_code=404, detail="Temperature event not found")

    try:
        action = repository.insert_action(
            db,
            {
                "event_id": event_id,
                "session_id": payload.session_id,
                "user_id": payload.user_id,
                "action_type": payload.action_type,
                "action_note": payload.action_note,
                "action_at": payload.action_at,
                "status": payload.status,
            },
        )
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to create action") from exc

    return TemperatureActionOut(**action)


def ingest_device_temperature(
    db: Session,
    payload: TemperatureDeviceIn,
    r: redis_lib.Redis | None,
) -> TemperatureLatestOut:
    try:
        log_row = repository.insert_temperature_log(
            db,
            {
                "temperature": payload.temperature,
                "recorded_at": payload.recorded_at,
                "is_abnormal": payload.is_abnormal,
            },
        )
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to ingest temperature") from exc

    out = TemperatureLatestOut(
        temp_log_id=int(log_row["temp_log_id"]),
        temperature=float(log_row["temperature"]),
        recorded_at=log_row["recorded_at"],
        is_abnormal=bool(log_row["is_abnormal"]),
    )

    if r is not None:
        try:
            r.setex(
                TEMP_LATEST_KEY,
                TEMP_LATEST_TTL_SECONDS,
                json.dumps(
                    {
                        "temp_log_id": out.temp_log_id,
                        "temperature": out.temperature,
                        "recorded_at": out.recorded_at.isoformat(),
                        "is_abnormal": out.is_abnormal,
                    }
                ),
            )
        except Exception:
            pass

    return out


def get_latest_temperature(db: Session, r: redis_lib.Redis | None) -> TemperatureLatestOut:
    if r is not None:
        try:
            cached = r.get(TEMP_LATEST_KEY)
            if cached:
                obj = json.loads(cached)
                obj["recorded_at"] = datetime.fromisoformat(obj["recorded_at"])
                return TemperatureLatestOut(**obj)
        except Exception:
            pass

    row = repository.fetch_latest_temperature_log(db)
    if not row:
        raise HTTPException(status_code=404, detail="No temperature log found")

    out = TemperatureLatestOut(
        temp_log_id=int(row["temp_log_id"]),
        temperature=float(row["temperature"]),
        recorded_at=row["recorded_at"],
        is_abnormal=bool(row["is_abnormal"]),
    )

    if r is not None:
        try:
            r.setex(
                TEMP_LATEST_KEY,
                TEMP_LATEST_TTL_SECONDS,
                json.dumps(
                    {
                        "temp_log_id": out.temp_log_id,
                        "temperature": out.temperature,
                        "recorded_at": out.recorded_at.isoformat(),
                        "is_abnormal": out.is_abnormal,
                    }
                ),
            )
        except Exception:
            pass

    return out
