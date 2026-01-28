from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.temperature import repository
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureEventLatestOut,
    TemperatureLogOut,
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


def create_action(
    db: Session,
    event_id: int,
    payload: TemperatureActionCreateIn,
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
