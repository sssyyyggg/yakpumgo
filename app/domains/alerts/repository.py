from sqlalchemy import text
from sqlalchemy.orm import Session

INSERT_EVENT_SQL = """
INSERT INTO temperature_event (
    start_log_id,
    end_log_id,
    event_type
)
VALUES (
    :start_log_id,
    NULL,
    :event_type
)
RETURNING
    event_id,
    start_log_id,
    event_type;
"""


def insert_event_start(db: Session, payload: dict) -> dict:
    row = (
        db.execute(text(INSERT_EVENT_SQL), payload)
        .mappings()
        .first()
    )
    return dict(row)
