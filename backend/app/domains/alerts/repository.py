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

FETCH_ACTIVE_ALERTS_SQL = """
SELECT
    e.event_id,
    e.event_type,
    e.start_log_id,
    sl.temperature AS start_temperature,
    sl.recorded_at AS start_recorded_at,
    sl.is_abnormal AS start_is_abnormal,

    'ONGOING' AS status,

    GREATEST(
        0,
        EXTRACT(EPOCH FROM (NOW() - sl.recorded_at))::int
    ) AS duration_seconds
FROM temperature_event e
JOIN temperature_log sl
  ON e.start_log_id = sl.temp_log_id
WHERE e.end_log_id IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM temperature_event_action a
    WHERE a.event_id = e.event_id
  )
ORDER BY sl.recorded_at DESC, e.event_id DESC;
"""

FETCH_UNRESOLVED_COUNT_SQL = """
SELECT COUNT(*) AS unresolved_count
FROM temperature_event e
WHERE e.end_log_id IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM temperature_event_action a
    WHERE a.event_id = e.event_id
  );
"""


def insert_event_start(db: Session, payload: dict) -> dict:
    row = db.execute(text(INSERT_EVENT_SQL), payload).mappings().first()
    return dict(row) if row else {}

def fetch_active_alerts(db: Session) -> list[dict]:
    rows = db.execute(text(FETCH_ACTIVE_ALERTS_SQL)).mappings().all()
    return [dict(r) for r in rows]

def fetch_unresolved_count(db: Session) -> int:
    row = db.execute(text(FETCH_UNRESOLVED_COUNT_SQL)).mappings().first()
    return int(row["unresolved_count"]) if row else 0
