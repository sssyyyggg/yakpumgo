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

FETCH_TREND_SQL = """
SELECT
  to_timestamp(
    floor(extract(epoch FROM tl.recorded_at) / :bucket_seconds) * :bucket_seconds
  ) AT TIME ZONE 'UTC' AS bucket_start_utc,

  AVG(tl.temperature)::float AS avg_temperature,
  MIN(tl.temperature)::float AS min_temperature,
  MAX(tl.temperature)::float AS max_temperature,
  BOOL_OR(tl.is_abnormal) AS has_abnormal
FROM temperature_log tl
WHERE tl.recorded_at >= :from_ts
  AND tl.recorded_at <  :to_ts
GROUP BY bucket_start_utc
ORDER BY bucket_start_utc ASC;
"""

FETCH_EVENTS_UI_SQL = """
SELECT
  e.event_id,
  e.event_type,

  sl.recorded_at AS started_at,
  el.recorded_at AS ended_at,

  CASE
    WHEN e.end_log_id IS NOT NULL THEN 'RESOLVED'
    ELSE 'UNRESOLVED'
  END AS status,

  GREATEST(
    0,
    EXTRACT(EPOCH FROM (
      COALESCE(el.recorded_at, NOW()) - sl.recorded_at
    ))::int
  ) AS duration_seconds,

  stats.max_temperature,
  stats.min_temperature,

  act.user_name,
  act.action_note,
  act.action_at,
  act.action_status

FROM temperature_event e
JOIN temperature_log sl ON e.start_log_id = sl.temp_log_id
LEFT JOIN temperature_log el ON e.end_log_id = el.temp_log_id

LEFT JOIN LATERAL (
  SELECT
    MAX(tl.temperature)::float AS max_temperature,
    MIN(tl.temperature)::float AS min_temperature
  FROM temperature_log tl
  WHERE tl.recorded_at >= sl.recorded_at
    AND tl.recorded_at <= COALESCE(el.recorded_at, NOW())
) stats ON TRUE

LEFT JOIN LATERAL (
  SELECT
    u.user_name AS user_name,
    a.action_note AS action_note,
    a.action_at AS action_at,
    a.status AS action_status
  FROM temperature_event_action a
  JOIN users u ON a.user_id = u.user_id
  WHERE a.event_id = e.event_id
  ORDER BY a.action_at DESC, a.action_id DESC
  LIMIT 1
) act ON TRUE

WHERE sl.recorded_at >= :from_ts
  AND sl.recorded_at <  :to_ts
ORDER BY e.event_id DESC;
"""


FETCH_UNRESOLVED_COUNT_SQL = """
SELECT COUNT(*) AS unresolved_count
FROM temperature_event e
JOIN temperature_log sl ON e.start_log_id = sl.temp_log_id
LEFT JOIN LATERAL (
  SELECT a.status AS action_status
  FROM temperature_event_action a
  WHERE a.event_id = e.event_id
  ORDER BY a.action_at DESC, a.action_id DESC
  LIMIT 1
) act ON TRUE
WHERE sl.recorded_at >= :from_ts
  AND sl.recorded_at <  :to_ts
  AND (act.action_status IS NULL OR act.action_status <> 'CONFIRMED');
"""


UPDATE_SESSION_END_SQL = """
UPDATE sessions
SET ended_at = COALESCE(:ended_at, NOW())
WHERE session_id = :session_id
  AND ended_at IS NULL
RETURNING session_id, user_id, mode, started_at, ended_at;
"""

EVENT_BY_ID_SQL = """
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
WHERE e.event_id = :event_id;
"""

ACTIONS_WITH_SESSION_SQL = """
SELECT
    a.action_id,
    a.event_id,
    a.session_id,
    a.user_id,
    a.action_type,
    a.action_note,
    a.action_at,
    a.status,
    u.user_name,
    s.mode AS session_mode,
    s.started_at AS session_started_at,
    s.ended_at AS session_ended_at
FROM temperature_event_action a
JOIN users u ON a.user_id = u.user_id
JOIN sessions s ON a.session_id = s.session_id
WHERE a.event_id = :event_id
ORDER BY a.action_at ASC, a.action_id ASC;
"""

TRY_CLOSE_ACTIVE_EVENT_SQL = """
WITH active AS (
  SELECT e.event_id, sl.recorded_at AS start_at
  FROM temperature_event e
  JOIN temperature_log sl ON e.start_log_id = sl.temp_log_id
  WHERE e.end_log_id IS NULL
  ORDER BY e.event_id DESC
  LIMIT 1
),
win AS (
  SELECT
    COUNT(*) AS n,
    BOOL_AND(tl.is_abnormal = false) AS all_normal,
    MIN(tl.recorded_at) AS min_at,
    GREATEST(
      active.start_at,
      :end_recorded_at - (:recovery_seconds::text || ' seconds')::interval
    ) AS window_start
  FROM active
  JOIN temperature_log tl
    ON tl.recorded_at >= GREATEST(
         active.start_at,
         :end_recorded_at - (:recovery_seconds::text || ' seconds')::interval
       )
   AND tl.recorded_at <= :end_recorded_at
)
UPDATE temperature_event e
SET end_log_id = :end_log_id
FROM active, win
WHERE e.event_id = active.event_id
  AND win.n > 0
  AND win.all_normal = true
  AND win.min_at <= win.window_start
RETURNING e.event_id;
"""

FETCH_LATEST_ACTIVE_POLICY_SQL = """
SELECT
  temp_min::float AS temp_min,
  temp_max::float AS temp_max,
  temp_recovery_seconds::int AS temp_recovery_seconds
FROM policy_log
WHERE is_active = true
ORDER BY created_at DESC
LIMIT 1;
"""

FETCH_UNRESOLVED_UNACTIONED_COUNT_SQL = """
SELECT COUNT(*) AS unresolved_count
FROM temperature_event e
JOIN temperature_log sl ON e.start_log_id = sl.temp_log_id
WHERE sl.recorded_at >= :from_ts
  AND sl.recorded_at <  :to_ts
  AND e.end_log_id IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM temperature_event_action a
    WHERE a.event_id = e.event_id
  );
"""

def fetch_unresolved_unactioned_count(db: Session, *, from_ts, to_ts) -> int:
    row = db.execute(
        text(FETCH_UNRESOLVED_UNACTIONED_COUNT_SQL),
        {"from_ts": from_ts, "to_ts": to_ts},
    ).mappings().first()
    return int(row["unresolved_count"]) if row else 0


def fetch_latest_active_policy(db: Session) -> dict | None:
    row = db.execute(text(FETCH_LATEST_ACTIVE_POLICY_SQL)).mappings().first()
    return dict(row) if row else None

def try_close_active_event(
    db: Session,
    *,
    end_log_id: int,
    end_recorded_at,
    recovery_seconds: int,
) -> int | None:
    row = (
        db.execute(
            text(TRY_CLOSE_ACTIVE_EVENT_SQL),
            {
                "end_log_id": end_log_id,
                "end_recorded_at": end_recorded_at,
                "recovery_seconds": int(recovery_seconds),
            },
        )
        .mappings()
        .first()
    )
    return int(row["event_id"]) if row else None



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


def update_session_ended_at(db: Session, *, session_id, ended_at) -> dict | None:
    row = (
        db.execute(
            text(UPDATE_SESSION_END_SQL),
            {"session_id": str(session_id), "ended_at": ended_at},
        )
        .mappings()
        .first()
    )
    return dict(row) if row else None


def insert_temperature_log(db: Session, payload: dict) -> dict:
    row = db.execute(text(INSERT_TEMPERATURE_LOG_SQL), payload).mappings().first()
    return dict(row)


def fetch_latest_temperature_log(db: Session) -> dict | None:
    row = db.execute(text(LATEST_TEMPERATURE_LOG_SQL)).mappings().first()
    return dict(row) if row else None


def fetch_temperature_trend(
    db: Session,
    *,
    from_ts,
    to_ts,
    bucket_seconds: int,
) -> list[dict]:
    rows = (
        db.execute(
            text(FETCH_TREND_SQL),
            {"from_ts": from_ts, "to_ts": to_ts, "bucket_seconds": bucket_seconds},
        )
        .mappings()
        .all()
    )
    return [
        {
            "bucket_start": r["bucket_start_utc"],
            "avg_temperature": r["avg_temperature"],
            "min_temperature": r["min_temperature"],
            "max_temperature": r["max_temperature"],
            "has_abnormal": r["has_abnormal"],
        }
        for r in rows
    ]


def fetch_temperature_events_ui(db: Session, *, from_ts, to_ts) -> list[dict]:
    rows = (
        db.execute(text(FETCH_EVENTS_UI_SQL), {"from_ts": from_ts, "to_ts": to_ts})
        .mappings()
        .all()
    )
    return [dict(r) for r in rows]


def fetch_unresolved_count(db: Session, *, from_ts, to_ts) -> int:
    row = db.execute(
        text(FETCH_UNRESOLVED_COUNT_SQL),
        {"from_ts": from_ts, "to_ts": to_ts},
    ).mappings().first()
    return int(row["unresolved_count"]) if row else 0


def fetch_event_by_id(db: Session, event_id: int) -> dict | None:
    row = db.execute(text(EVENT_BY_ID_SQL), {"event_id": event_id}).mappings().first()
    return dict(row) if row else None


def fetch_actions_with_session(db: Session, event_id: int) -> list[dict]:
    rows = db.execute(text(ACTIONS_WITH_SESSION_SQL), {"event_id": event_id}).mappings().all()
    return [dict(r) for r in rows]
