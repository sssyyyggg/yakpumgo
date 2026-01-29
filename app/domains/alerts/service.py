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

def get_unresolved_alerts(db: Session) -> dict:
    alerts = repository.fetch_active_alerts(db)
    return {
        "active_count": len(alerts),
        "alerts": alerts,
    }


def get_unresolved_count(db: Session) -> dict:
    cnt = repository.fetch_unresolved_count(db)
    return {"unresolved_count": cnt}

