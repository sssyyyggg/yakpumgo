from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


LATEST_EVENT_SQL = """
SELECT
    e.event_id,
    e.event_type,
    sl.temp_log_id AS start_temp_log_id,
    sl.temperature AS start_temperature,
    sl.recorded_at AS start_recorded_at,
    sl.is_abnormal AS start_is_abnormal,
    el.temp_log_id AS end_temp_log_id,
    el.temperature AS end_temperature,
    el.recorded_at AS end_recorded_at,
    el.is_abnormal AS end_is_abnormal
FROM temperature_event e
JOIN temperature_log sl ON e.start_log_id = sl.temp_log_id
LEFT JOIN temperature_log el ON e.end_log_id = el.temp_log_id
ORDER BY e.event_id DESC
LIMIT 1;
"""

ACTIONS_SQL = """
SELECT
    a.action_id,
    a.event_id,
    a.session_id,
    a.user_id,
    a.action_type,
    a.action_note,
    a.action_at,
    a.status,
    u.user_name
FROM temperature_event_action a
LEFT JOIN users u ON a.user_id = u.user_id
WHERE a.event_id = :event_id
ORDER BY a.action_at ASC, a.action_id ASC;
"""

EVENT_EXISTS_SQL = """
SELECT 1
FROM temperature_event
WHERE event_id = :event_id;
"""

INSERT_ACTION_SQL = """
WITH inserted AS (
    INSERT INTO temperature_event_action (
        event_id,
        session_id,
        user_id,
        action_type,
        action_note,
        action_at,
        status
    )
    VALUES (
        :event_id,
        :session_id,
        :user_id,
        :action_type,
        :action_note,
        COALESCE(:action_at, NOW()),
        :status
    )
    RETURNING
        action_id,
        event_id,
        session_id,
        user_id,
        action_type,
        action_note,
        action_at,
        status
)
SELECT
    i.*,
    u.user_name
FROM inserted i
LEFT JOIN users u ON i.user_id = u.user_id;
"""


def fetch_latest_event(db: Session) -> tuple[dict, list[dict]] | None:
    event_row = db.execute(text(LATEST_EVENT_SQL)).mappings().first()
    if not event_row:
        return None
    actions = (
        db.execute(text(ACTIONS_SQL), {"event_id": event_row["event_id"]})
        .mappings()
        .all()
    )
    return dict(event_row), [dict(action) for action in actions]


def event_exists(db: Session, event_id: int) -> bool:
    row = db.execute(text(EVENT_EXISTS_SQL), {"event_id": event_id}).first()
    return row is not None


def insert_action(db: Session, payload: dict) -> dict:
    row = db.execute(text(INSERT_ACTION_SQL), payload).mappings().first()
    return dict(row)


INSERT_TEMPERATURE_LOG_SQL = """
INSERT INTO temperature_log (
    temperature,
    recorded_at,
    is_abnormal
)
VALUES (
    :temperature,
    :recorded_at,
    :is_abnormal
)
RETURNING
    temp_log_id,
    temperature,
    recorded_at,
    is_abnormal;
"""

LATEST_TEMPERATURE_LOG_SQL = """
SELECT
    temp_log_id,
    temperature,
    recorded_at,
    is_abnormal
FROM temperature_log
ORDER BY recorded_at DESC, temp_log_id DESC
LIMIT 1;
"""


def insert_temperature_log(db: Session, payload: dict) -> dict:
    row = db.execute(text(INSERT_TEMPERATURE_LOG_SQL), payload).mappings().first()
    return dict(row)


def fetch_latest_temperature_log(db: Session) -> dict | None:
    row = db.execute(text(LATEST_TEMPERATURE_LOG_SQL)).mappings().first()
    return dict(row) if row else None
