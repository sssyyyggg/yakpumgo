from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone

import redis as redis_lib
from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.redis_keys import TEMP_LATEST_KEY, TEMP_LATEST_TTL_SECONDS
from app.core.sse_broker import user_broker
from app.domains.temperature import repository
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureDeviceIn,
    TemperatureEventLatestOut,
    TemperatureLatestOut,
    TemperatureLogOut,
    TemperatureTrendOut,
    TemperatureEventsUiOut,
    RangeType,
    ActionStatus,
    TemperatureEventDetailOut,
    TemperatureEventBaseOut,
    TemperatureActionDetailOut,
    ActionUserOut,
    SessionOut,
)

import logging
logger = logging.getLogger(__name__)

RANGE_CONFIG = {
    "24h": {"delta": timedelta(hours=24), "bucket_seconds": 3600},
    "7d": {"delta": timedelta(days=7), "bucket_seconds": 86400},
}


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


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


def create_action(
    db: Session,
    event_id: int,
    payload: TemperatureActionCreateIn,
    broker=None,
) -> TemperatureActionOut:
    if not repository.event_exists(db, event_id):
        raise HTTPException(status_code=404, detail="Temperature event not found")

    try:
        action = repository.insert_action(
            db,
            {
                "event_id": event_id,
                "session_id": payload.session_id,
                "user_id": payload.user_id,
                "action_type": payload.action_type.value,
                "action_note": payload.action_note,
                "action_at": payload.action_at,
                "status": payload.status.value,
            },
        )

        ended_at = action.get("action_at")
        updated = repository.update_session_ended_at(
            db,
            session_id=payload.session_id,
            ended_at=ended_at,
        )
        if updated is None:
            raise HTTPException(status_code=400, detail="Session not found or already ended")

        db.commit()

        if broker is not None:
            broker.publish(
                {
                    "type": "TEMP_ALERT_HANDLED",
                    "event_id": event_id,
                    "occurred_at": _utc_now().isoformat(),
                    "message": "온도 이상 조치가 기록되었습니다",
                },
                persist_last=False,
            )

        return TemperatureActionOut(**action)

    except HTTPException:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to create action") from exc


def ingest_device_temperature(
    db: Session,
    payload: TemperatureDeviceIn,
    r: redis_lib.Redis | None,
) -> TemperatureLatestOut:
    closed_event_id: int | None = None

    try:
        policy = repository.fetch_latest_active_policy(db)

        if policy:
            is_abnormal = not (
                float(policy["temp_min"]) <= float(payload.temperature) <= float(policy["temp_max"])
            )
            recovery_seconds = int(policy["temp_recovery_seconds"])
        else:
            is_abnormal = bool(payload.is_abnormal)
            recovery_seconds = None

        log_row = repository.insert_temperature_log(
            db,
            {
                "temperature": payload.temperature,
                "recorded_at": payload.recorded_at,
                "is_abnormal": is_abnormal,
            },
        )

        if recovery_seconds is not None and not is_abnormal:
            closed_event_id = repository.try_close_active_event(
                db,
                end_log_id=int(log_row["temp_log_id"]),
                end_recorded_at=log_row["recorded_at"],
                recovery_seconds=recovery_seconds,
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

    if closed_event_id is not None:
        try:
            user_broker.publish(
                {
                    "type": "TEMP_EVENT_ENDED",
                    "event_id": closed_event_id,
                    "end_log_id": out.temp_log_id,
                    "occurred_at": _utc_now().isoformat(),
                    "message": "온도 이상 이벤트가 정상 복귀로 종료되었습니다",
                },
                persist_last=False,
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


def get_temperature_trend(db: Session, *, range: str) -> dict:
    if range not in RANGE_CONFIG:
        raise ValueError("range must be one of: 24h, 7d")

    cfg = RANGE_CONFIG[range]
    to_ts = datetime.now(timezone.utc)
    from_ts = to_ts - cfg["delta"]

    points = repository.fetch_temperature_trend(
        db,
        from_ts=from_ts,
        to_ts=to_ts,
        bucket_seconds=cfg["bucket_seconds"],
    )

    return {
        "range": range,
        "bucket_seconds": cfg["bucket_seconds"],
        "points": points,
    }


def get_temperature_events_ui(db: Session, *, range: str) -> dict:
    if range not in RANGE_CONFIG:
        raise ValueError("range must be one of: 24h, 7d")

    cfg = RANGE_CONFIG[range]
    to_ts = datetime.now(timezone.utc)
    from_ts = to_ts - cfg["delta"]

    rows = repository.fetch_temperature_events_ui(db, from_ts=from_ts, to_ts=to_ts)

    events = []
    for r in rows:
        last_action = None
        if r.get("action_at") is not None:
            parsed_status = None
            try:
                if r.get("action_status") is not None:
                    parsed_status = ActionStatus(str(r.get("action_status")))
            except Exception:
                parsed_status = None

            last_action = {
                "user_name": r.get("user_name"),
                "action_note": r.get("action_note"),
                "action_at": r.get("action_at"),
                "status": parsed_status,
            }

        events.append(
            {
                "event_id": r["event_id"],
                "event_type": r["event_type"],
                "status": r["status"], 
                "started_at": r["started_at"],
                "ended_at": r.get("ended_at"),
                "duration_seconds": int(r["duration_seconds"]),
                "max_temperature": r.get("max_temperature"),
                "min_temperature": r.get("min_temperature"),
                "last_action": last_action,
            }
        )

    unresolved_count = repository.fetch_unresolved_unactioned_count(
        db, from_ts=from_ts, to_ts=to_ts
    )

    return {
        "total": len(events),
        "unresolved_count": int(unresolved_count),
        "events": events,
    }



def get_temperature_event_detail(db: Session, event_id: int) -> TemperatureEventDetailOut:
    event_row = repository.fetch_event_by_id(db, event_id)
    if not event_row:
        raise HTTPException(status_code=404, detail="Temperature event not found")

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

    action_rows = repository.fetch_actions_with_session(db, event_id)

    actions: list[TemperatureActionDetailOut] = []
    last_status: ActionStatus | None = None

    for r in action_rows:
        try:
            if r.get("status") is not None:
                last_status = ActionStatus(str(r["status"]))
        except Exception:
            pass

        actions.append(
            TemperatureActionDetailOut(
                action_id=r["action_id"],
                event_id=r["event_id"],
                session_id=r["session_id"],
                action_type=r["action_type"],
                action_note=r.get("action_note"),
                action_at=r["action_at"],
                status=r["status"],
                user=ActionUserOut(user_id=r["user_id"], user_name=r.get("user_name")),
                session=SessionOut(
                    session_id=r["session_id"],
                    mode=str(r.get("session_mode")),
                    started_at=r["session_started_at"],
                    ended_at=r.get("session_ended_at"),
                ),
            )
        )

    event_out = TemperatureEventBaseOut(
        event_id=event_row["event_id"],
        event_type=event_row["event_type"],
        start=start,
        end=end,
    )

    return TemperatureEventDetailOut(
        event=event_out,
        actions=actions,
        has_action=len(actions) > 0,
        last_status=last_status,
    )
