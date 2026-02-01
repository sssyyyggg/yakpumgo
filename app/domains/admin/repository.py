from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional, Sequence, Tuple

from sqlalchemy import text
from sqlalchemy.orm import Session


def fetch_session_counts(db: Session, start: datetime, end: datetime) -> Tuple[int, int, int]:
    """
    return: (total_sessions, inbound_sessions, dispense_sessions)
    """
    row = db.execute(
        text(
            """
            SELECT
                COUNT(*) AS total_sessions,
                COUNT(*) FILTER (WHERE mode::text = 'INBOUND')  AS inbound_sessions,
                COUNT(*) FILTER (WHERE mode::text = 'DISPENSE') AS dispense_sessions
            FROM sessions
            """
        ),
        {"start": start, "end": end},
    ).first()

    return int(row[0] or 0), int(row[1] or 0), int(row[2] or 0)


def fetch_temperature_event_count(db: Session, start: datetime, end: datetime) -> int:
    row = db.execute(
        text(
            """
            SELECT COUNT(*)
            FROM temperature_event te
            JOIN temperature_log tl
              ON tl.temp_log_id = te.start_log_id
            WHERE tl.recorded_at >= :start
              AND tl.recorded_at < :end
            """
        ),
        {"start": start, "end": end},
    ).first()

    return int(row[0] or 0)


def fetch_recent_warnings(db: Session, limit: int) -> Sequence[Tuple[Any, ...]]:
    """
    columns:
      event_id, event_type, started_at, start_temperature, has_action, latest_status
    """
    return db.execute(
        text(
            """
            SELECT
              te.event_id,
              te.event_type,
              tl.recorded_at AS started_at,
              tl.temperature AS start_temperature,
              CASE WHEN a.latest_status IS NULL THEN false ELSE true END AS has_action,
              a.latest_status
            FROM temperature_event te
            JOIN temperature_log tl
              ON tl.temp_log_id = te.start_log_id
            LEFT JOIN LATERAL (
              SELECT tea.status AS latest_status
              FROM temperature_event_action tea
              WHERE tea.event_id = te.event_id
              ORDER BY tea.action_at DESC
              LIMIT 1
            ) a ON true
            ORDER BY tl.recorded_at DESC, te.event_id DESC
            LIMIT :limit
            """
        ),
        {"limit": limit},
    ).all()


def fetch_admin_logs_total(
    db: Session,
    *,
    types: List[str],
    from_dt: Optional[datetime],
    to_dt: Optional[datetime],
) -> int:
    params: Dict[str, Any] = {"types": types}

    sql = """
    WITH unioned AS (
      SELECT 'SESSION'::text AS log_type, s.started_at AS occurred_at
      FROM sessions s

      UNION ALL

      SELECT 'TEMP_EVENT'::text AS log_type, tl.recorded_at AS occurred_at
      FROM temperature_event te
      JOIN temperature_log tl ON tl.temp_log_id = te.start_log_id

      UNION ALL

      SELECT 'POLICY_CHANGE'::text AS log_type, pl.created_at AS occurred_at
      FROM policy_log pl
    )
    SELECT COUNT(*)::int
    FROM unioned
    WHERE occurred_at IS NOT NULL
      AND log_type = ANY(:types)
    """

    if from_dt is not None:
        sql += " AND occurred_at >= :from_dt"
        params["from_dt"] = from_dt
    if to_dt is not None:
        sql += " AND occurred_at < :to_dt"
        params["to_dt"] = to_dt

    return int(db.execute(text(sql), params).scalar_one())


def fetch_admin_logs_page(
    db: Session,
    *,
    types: List[str],
    from_dt: Optional[datetime],
    to_dt: Optional[datetime],
    limit: int,
    offset: int,
) -> list[dict[str, Any]]:
    params: Dict[str, Any] = {
        "types": types,
        "limit": limit,
        "offset": offset,
    }

    sql = """
    WITH unioned AS (
      -- SESSION
      SELECT
        'SESSION'::text AS log_type,
        s.started_at AS occurred_at,
        CASE
            WHEN s.mode::text = 'INBOUND'  THEN '입고 세션 시작'
            WHEN s.mode::text = 'DISPENSE' THEN '출고 세션 시작'
            WHEN s.mode::text = 'MANAGE'   THEN '관리 세션 시작'
            ELSE '세션 시작'
        END AS title,
        json_build_object(
            'sessionId', s.session_id::text,
            'userId', s.user_id,
            'mode', s.mode::text
        ) AS ref
      FROM sessions s

      UNION ALL

      -- TEMP EVENT
      SELECT
        'TEMP_EVENT'::text AS log_type,
        tl.recorded_at AS occurred_at,
        CASE
          WHEN te.event_type = 'TEMP_HIGH' THEN '온도 이탈 감지 (고온)'
          WHEN te.event_type = 'TEMP_LOW'  THEN '온도 이탈 감지 (저온)'
          ELSE '온도 이벤트'
        END AS title,
        json_build_object(
          'eventId', te.event_id,
          'eventType', te.event_type,
          'startTemp', tl.temperature
        ) AS ref
      FROM temperature_event te
      JOIN temperature_log tl ON tl.temp_log_id = te.start_log_id

      UNION ALL

      -- POLICY CHANGE
      SELECT
        'POLICY_CHANGE'::text AS log_type,
        pl.created_at AS occurred_at,
        '정책 변경' AS title,
        json_build_object(
          'policyId', pl.policy_id,
          'createdBy', pl.created_by,
          'isActive', pl.is_active
        ) AS ref
      FROM policy_log pl
    )
    SELECT log_type, occurred_at, title, ref
    FROM unioned
    WHERE occurred_at IS NOT NULL
      AND log_type = ANY(:types)
    """

    if from_dt is not None:
        sql += " AND occurred_at >= :from_dt"
        params["from_dt"] = from_dt
    if to_dt is not None:
        sql += " AND occurred_at < :to_dt"
        params["to_dt"] = to_dt

    sql += """
    ORDER BY occurred_at DESC
    LIMIT :limit OFFSET :offset
    """

    rows = db.execute(text(sql), params).mappings().all()
    return [dict(r) for r in rows]


def fetch_latest_policy(db: Session) -> Optional[dict[str, Any]]:
    """
    우선순위:
      1) is_active=true 중 최신 1건
      2) 없으면 전체 최신 1건
    """
    row = db.execute(
        text(
            """
            SELECT
              policy_id, is_active, temp_min, temp_max,
              temp_waiting_seconds, temp_recovery_seconds,
              expiry_warn_days, created_at, created_by
            FROM policy_log
            ORDER BY (CASE WHEN is_active THEN 1 ELSE 0 END) DESC, created_at DESC, policy_id DESC
            LIMIT 1
            """
        )
    ).mappings().first()

    return dict(row) if row else None


def deactivate_all_policies(db: Session) -> None:
    db.execute(text("UPDATE policy_log SET is_active = false WHERE is_active = true"))


def insert_policy_log(
    db: Session,
    *,
    is_active: bool,
    temp_min: float,
    temp_max: float,
    temp_waiting_seconds: int,
    temp_recovery_seconds: int,
    expiry_warn_days: int,
    created_by: int,
) -> Tuple[int, datetime]:
    row = db.execute(
        text(
            """
            INSERT INTO policy_log (
              is_active, temp_min, temp_max,
              temp_waiting_seconds, temp_recovery_seconds,
              expiry_warn_days, created_at, created_by
            )
            VALUES (
              :is_active, :temp_min, :temp_max,
              :temp_waiting_seconds, :temp_recovery_seconds,
              :expiry_warn_days, NOW(), :created_by
            )
            RETURNING policy_id, created_at
            """
        ),
        {
            "is_active": is_active,
            "temp_min": temp_min,
            "temp_max": temp_max,
            "temp_waiting_seconds": temp_waiting_seconds,
            "temp_recovery_seconds": temp_recovery_seconds,
            "expiry_warn_days": expiry_warn_days,
            "created_by": created_by,
        },
    ).first()

    return int(row[0]), row[1]


def fetch_policies_total(db: Session) -> int:
    return int(db.execute(text("SELECT COUNT(*)::int FROM policy_log")).scalar_one())


def fetch_policies_page(db: Session, *, limit: int, offset: int) -> list[dict[str, Any]]:
    rows = db.execute(
        text(
            """
            SELECT
              policy_id, is_active, temp_min, temp_max,
              temp_waiting_seconds, temp_recovery_seconds,
              expiry_warn_days, created_at, created_by
            FROM policy_log
            ORDER BY created_at DESC, policy_id DESC
            LIMIT :limit OFFSET :offset
            """
        ),
        {"limit": limit, "offset": offset},
    ).mappings().all()
    return [dict(r) for r in rows]
