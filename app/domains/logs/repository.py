from __future__ import annotations

from typing import Any, Optional

from sqlalchemy import text
from sqlalchemy.orm import Session


ENCODE_BASE = 10**12

TYPE_SESSION = 1
TYPE_TEMP_ACTION = 2
TYPE_HANDOVER = 3
TYPE_INVENTORY_CHECK = 4

LOGS_UNION_PAGE_SQL = f"""
WITH unioned AS (

  SELECT
    {TYPE_SESSION}::int AS type_code,
    MOD(ABS(hashtext(s.session_id::text))::bigint, {ENCODE_BASE})::bigint AS source_pk,
    s.session_id::text AS session_id,
    s.ended_at AS occurred_at,
    s.mode::text AS mode,
    s.user_id AS user_id,
    u.user_name AS user_name,
    '세션 완료' AS title,
    CASE
      WHEN s.mode::text = 'OUTBOUND' THEN '출고'
      WHEN s.mode::text = 'INBOUND' THEN '입고'
      WHEN s.mode::text = 'MANAGE' THEN '관리'
      ELSE NULL
    END AS badge,
    CASE
      WHEN s.mode::text = 'OUTBOUND' THEN CONCAT('출고 ', COALESCE(oh.cnt, 0), '건 완료')
      WHEN s.mode::text = 'INBOUND' THEN CONCAT('입고 ', COALESCE(ih.cnt, 0), '건 완료')
      ELSE '업무 완료'
    END AS msg
  FROM sessions s
  JOIN users u ON u.user_id = s.user_id
  LEFT JOIN (
    SELECT session_id, COUNT(*)::int AS cnt
    FROM outbound_history
    GROUP BY session_id
  ) oh ON oh.session_id = s.session_id
  LEFT JOIN (
    SELECT session_id, COUNT(*)::int AS cnt
    FROM inbound_history
    GROUP BY session_id
  ) ih ON ih.session_id = s.session_id
  WHERE s.ended_at IS NOT NULL
    AND s.ended_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s.mode::text = :mode)

  UNION ALL

  SELECT
    {TYPE_TEMP_ACTION}::int AS type_code,
    tea.action_id::bigint AS source_pk,
    tea.session_id::text AS session_id,
    tea.action_at AS occurred_at,
    s2.mode::text AS mode,
    tea.user_id AS user_id,
    u.user_name AS user_name,
    '온도 이벤트 조치' AS title,
    tea.action_type::text AS badge,
    CASE
      WHEN tea.status::text = 'RESOLVED' THEN '조치 완료'
      WHEN tea.status::text = 'CONFIRMED' THEN '조치 확인'
      ELSE '조치 진행중'
    END AS msg
  FROM temperature_event_action tea
  JOIN users u ON u.user_id = tea.user_id
  LEFT JOIN sessions s2 ON s2.session_id = tea.session_id
  WHERE tea.action_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s2.mode::text = :mode)

  UNION ALL

  SELECT
    {TYPE_HANDOVER}::int AS type_code,
    fr.responsibility_id::bigint AS source_pk,
    NULL::text AS session_id,
    fr.created_at AS occurred_at,
    NULL::text AS mode,
    fr.user_id AS user_id,
    u.user_name AS user_name,
    '인수인계 완료' AS title,
    '담당자변경' AS badge,
    COALESCE(fr.summary, '인수인계 기록') AS msg
  FROM fridge_responsibility fr
  JOIN users u ON u.user_id = fr.user_id
  WHERE fr.created_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL)  -- mode가 지정되면 handover는 제외

  UNION ALL

  SELECT
    {TYPE_INVENTORY_CHECK}::int AS type_code,
    ic.check_id::bigint AS source_pk,
    ic.session_id::text AS session_id,
    ic.performed_at AS occurred_at,
    s3.mode::text AS mode,
    ic.user_id AS user_id,
    u.user_name AS user_name,
    '재고 불일치' AS title,
    '일일실사' AS badge,
    CONCAT(COALESCE(mis.cnt, 0), '건의 불일치 발견') AS msg
  FROM inventory_check ic
  JOIN users u ON u.user_id = ic.user_id
  LEFT JOIN sessions s3 ON s3.session_id = ic.session_id
  LEFT JOIN (
    SELECT check_id, COUNT(*)::int AS cnt
    FROM inventory_check_line
    WHERE counted_remaining_value <> system_remaining_value
    GROUP BY check_id
  ) mis ON mis.check_id = ic.check_id
  WHERE ic.performed_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s3.mode::text = :mode)
)
SELECT *
FROM unioned
ORDER BY occurred_at DESC
LIMIT :limit OFFSET :offset;
"""


LOGS_UNION_COUNT_SQL = """
WITH unioned AS (

  SELECT 1 AS x
  FROM sessions s
  WHERE s.ended_at IS NOT NULL
    AND s.ended_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s.mode::text = :mode)

  UNION ALL

  SELECT 1 AS x
  FROM temperature_event_action tea
  LEFT JOIN sessions s2 ON s2.session_id = tea.session_id
  WHERE tea.action_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s2.mode::text = :mode)

  UNION ALL

  SELECT 1 AS x
  FROM fridge_responsibility fr
  WHERE fr.created_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL)

  UNION ALL

  SELECT 1 AS x
  FROM inventory_check ic
  LEFT JOIN sessions s3 ON s3.session_id = ic.session_id
  WHERE ic.performed_at >= (now() - (:days || ' days')::interval)
    AND (:mode IS NULL OR s3.mode::text = :mode)
)
SELECT COUNT(*)::int AS total
FROM unioned;
"""


SESSION_BY_HASH_SQL = f"""
SELECT s.session_id::text
FROM sessions s
WHERE s.ended_at IS NOT NULL
  AND s.ended_at >= (now() - (:days || ' days')::interval)
  AND MOD(ABS(hashtext(s.session_id::text))::bigint, {ENCODE_BASE})::bigint = :hashed_pk
ORDER BY s.ended_at DESC
LIMIT 1;
"""


SESSION_INFO_SQL = """
SELECT
  s.session_id::text AS session_id,
  s.user_id,
  u.user_name,
  s.mode::text AS mode,
  s.started_at,
  s.ended_at
FROM sessions s
JOIN users u ON u.user_id = s.user_id
WHERE s.session_id::text = :sid;
"""


SESSION_SCANS_SQL = """
SELECT h.created_at AS time,
       im.item_name AS item_name,
       h.barcode_id AS barcode_id,
       h.remaining_value AS remaining_value,
       h.note AS note
FROM (
  SELECT created_at, item_id, barcode_id, remaining_value, note
  FROM outbound_history
  WHERE session_id::text = :sid
  UNION ALL
  SELECT created_at, item_id, barcode_id, remaining_value, note
  FROM inbound_history
  WHERE session_id::text = :sid
) h
JOIN item_master im ON im.item_id = h.item_id
ORDER BY time ASC;
"""


SESSION_INVENTORY_CHECKS_SQL = """
SELECT check_id, performed_at
FROM inventory_check
WHERE session_id::text = :sid
ORDER BY performed_at ASC;
"""


TEMP_ACTION_DETAIL_SQL = """
SELECT
  tea.action_id, tea.event_id,
  tea.session_id::text AS session_id,
  tea.user_id, u.user_name,
  tea.action_type::text AS action_type,
  tea.action_note,
  tea.action_at,
  tea.status::text AS status,
  te.event_type::text AS event_type,
  sl.recorded_at AS start_recorded_at, sl.temperature AS start_temperature,
  el.recorded_at AS end_recorded_at, el.temperature AS end_temperature
FROM temperature_event_action tea
JOIN users u ON u.user_id = tea.user_id
JOIN temperature_event te ON te.event_id = tea.event_id
JOIN temperature_log sl ON sl.temp_log_id = te.start_log_id
LEFT JOIN temperature_log el ON el.temp_log_id = te.end_log_id
WHERE tea.action_id = :action_id;
"""


HANDOVER_DETAIL_SQL = """
SELECT
  fr.responsibility_id,
  fr.check_id,
  fr.user_id, u.user_name,
  fr.started_at, fr.ended_at,
  fr.memo, fr.summary,
  fr.created_at
FROM fridge_responsibility fr
JOIN users u ON u.user_id = fr.user_id
WHERE fr.responsibility_id = :responsibility_id;
"""


INVENTORY_CHECK_HEAD_SQL = """
SELECT
  ic.check_id,
  ic.session_id::text AS session_id,
  ic.user_id, u.user_name,
  ic.performed_at
FROM inventory_check ic
JOIN users u ON u.user_id = ic.user_id
WHERE ic.check_id = :check_id;
"""


INVENTORY_CHECK_LINES_SQL = """
SELECT
  l.item_id,
  im.item_name,
  l.system_remaining_value,
  l.counted_remaining_value
FROM inventory_check_line l
JOIN item_master im ON im.item_id = l.item_id
WHERE l.check_id = :check_id
ORDER BY im.item_name ASC;
"""


def fetch_logs_page(
    db: Session,
    *,
    days: int,
    mode: Optional[str],
    limit: int,
    offset: int,
) -> list[dict[str, Any]]:
    rows = db.execute(
        text(LOGS_UNION_PAGE_SQL),
        {"days": days, "mode": mode, "limit": limit, "offset": offset},
    ).mappings().all()
    return [dict(r) for r in rows]


def fetch_logs_total(db: Session, *, days: int, mode: Optional[str]) -> int:
    total = db.execute(
        text(LOGS_UNION_COUNT_SQL),
        {"days": days, "mode": mode},
    ).scalar_one()
    return int(total)


def fetch_session_id_by_hash(db: Session, *, hashed_pk: int, days: int = 30) -> Optional[str]:
    return db.execute(
        text(SESSION_BY_HASH_SQL),
        {"hashed_pk": hashed_pk, "days": days},
    ).scalar()


def fetch_session_info(db: Session, *, session_id: str) -> Optional[dict[str, Any]]:
    row = db.execute(text(SESSION_INFO_SQL), {"sid": session_id}).mappings().first()
    return dict(row) if row else None


def fetch_session_scans(db: Session, *, session_id: str) -> list[dict[str, Any]]:
    rows = db.execute(text(SESSION_SCANS_SQL), {"sid": session_id}).mappings().all()
    return [dict(r) for r in rows]


def fetch_session_inventory_checks(db: Session, *, session_id: str) -> list[dict[str, Any]]:
    rows = db.execute(text(SESSION_INVENTORY_CHECKS_SQL), {"sid": session_id}).mappings().all()
    return [dict(r) for r in rows]


def fetch_temp_action_detail(db: Session, *, action_id: int) -> Optional[dict[str, Any]]:
    row = db.execute(text(TEMP_ACTION_DETAIL_SQL), {"action_id": action_id}).mappings().first()
    return dict(row) if row else None


def fetch_handover_detail(db: Session, *, responsibility_id: int) -> Optional[dict[str, Any]]:
    row = db.execute(
        text(HANDOVER_DETAIL_SQL),
        {"responsibility_id": responsibility_id},
    ).mappings().first()
    return dict(row) if row else None


def fetch_inventory_check_detail(db: Session, *, check_id: int) -> Optional[dict[str, Any]]:
    head = db.execute(text(INVENTORY_CHECK_HEAD_SQL), {"check_id": check_id}).mappings().first()
    if not head:
        return None

    lines = db.execute(text(INVENTORY_CHECK_LINES_SQL), {"check_id": check_id}).mappings().all()
    mismatches = [dict(x) for x in lines if x["system_remaining_value"] != x["counted_remaining_value"]]

    return {
        "head": dict(head),
        "lines": [dict(x) for x in lines],
        "mismatches": mismatches,
    }
