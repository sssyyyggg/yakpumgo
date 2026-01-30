from sqlalchemy.orm import Session
from app.domains.alerts import repository

LABELS: dict[str, str] = {
    "TEMP_HIGH": "고온",
    "TEMP_LOW": "저온",
}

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

    out = []
    for a in alerts:
        et = a["event_type"]
        out.append(
            {
                **a,
                "status": "UNRESOLVED",
                "label": LABELS.get(et, et),
                "start_temperature": float(a["start_temperature"]),
                "duration_seconds": int(a["duration_seconds"]),
            }
        )

    return {
        "active_count": len(out),
        "alerts": out,
    }


def get_unresolved_count(db: Session) -> dict:
    cnt = repository.fetch_unresolved_count(db)
    return {"unresolved_count": cnt}

