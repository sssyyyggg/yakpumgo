from sqlalchemy.orm import Session
from app.domains.alerts import repository


def create_alert_event_start(
    db: Session,
    *,
    event_type: str,
    start_log_id: int,
) -> dict:
    event = repository.insert_event_start(
        db,
        {"start_log_id": start_log_id, "event_type": event_type},
    )
    db.commit()

    return {
        "event_id": event["event_id"],
        "start_log_id": event["start_log_id"],
        "event_type": event["event_type"],
    }
