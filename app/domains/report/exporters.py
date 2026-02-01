from __future__ import annotations

from datetime import datetime, timezone, timedelta
from sqlalchemy import text
from sqlalchemy.orm import Session
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

KST = timezone(timedelta(hours=9))


def to_excel_value(v):
    """
    Excel(openpyxl)은 tz-aware datetime 저장 불가.
    - tz-aware면 KST로 변환 후 tzinfo 제거(naive datetime)
    """
    if isinstance(v, datetime):
        if v.tzinfo is not None:
            return v.astimezone(KST).replace(tzinfo=None)
        return v
    return v


def _style_header(ws, row=1):
    header_fill = PatternFill("solid", fgColor="1F2937")
    header_font = Font(bold=True, color="FFFFFF")
    thin = Side(style="thin", color="D1D5DB")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    for cell in ws[row]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions
    ws.sheet_view.showGridLines = False
    ws.row_dimensions[row].height = 22


def _set_col_widths(ws, widths: list[int]):
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(idx)].width = w


def _write_rows(ws, headers: list[str], rows: list[dict], widths: list[int] | None = None):
    ws.append(headers)
    for r in rows:
        ws.append([to_excel_value(r.get(h)) for h in headers])
    _style_header(ws, 1)
    if widths:
        _set_col_widths(ws, widths)


def _fetch_all(db: Session, sql: str, params: dict) -> list[dict]:
    return [dict(row._mapping) for row in db.execute(text(sql), params).fetchall()]


def _add_empty_notice(ws, start_ts: datetime, end_ts: datetime):
    ws.append([])
    ws.append(["조회 기간(서버 KST 기준):", start_ts.astimezone(KST).strftime("%Y-%m-%d %H:%M:%S"),
               "~", end_ts.astimezone(KST).strftime("%Y-%m-%d %H:%M:%S")])
    ws.append(["해당 기간에 데이터가 없습니다."])
    ws["A1"].font = Font(bold=True)


# ---------------- 1) INVENTORY ----------------
def export_inventory(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()
    ws = wb.active
    ws.title = "Inventory_Current"

    sql = f"""
    SELECT
      i.instance_id,
      i.barcode_id,
      i.item_id,
      im.item_name,
      im.unit,
      im.capacity,
      im.is_controlled,
      im.method,
      i.expires_at,
      i.is_opened,
      i.opened_at,
      i.remaining_value,
      i.note
    FROM {db_schema}.inventory i
    JOIN {db_schema}.item_master im ON im.item_id = i.item_id
    ORDER BY im.item_name, i.expires_at, i.instance_id;
    """
    rows = _fetch_all(db, sql, {})
    headers = [
        "instance_id","barcode_id","item_id","item_name","unit","capacity",
        "is_controlled","method","expires_at","is_opened","opened_at","remaining_value","note"
    ]
    _write_rows(ws, headers, rows, widths=[12,18,10,24,10,10,14,14,26,10,26,16,30])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb


# ---------------- 2) EXPIRY ----------------
def export_expiry(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()
    ws = wb.active
    ws.title = "Expiry_Alerts"

    policy_sql = f"""
    SELECT policy_id, expiry_warn_days, temp_min, temp_max, created_at
    FROM {db_schema}.policy_log
    WHERE is_active = true
    ORDER BY created_at DESC
    LIMIT 1;
    """
    policy = db.execute(text(policy_sql)).mappings().first()
    warn_days = int(policy["expiry_warn_days"]) if policy else 0

    sql = f"""
    SELECT
      i.barcode_id,
      i.item_id,
      im.item_name,
      i.expires_at,
      (DATE(i.expires_at) - DATE(:asof))::int AS days_to_expiry,
      i.is_opened,
      i.opened_at,
      i.remaining_value,
      CASE
        WHEN DATE(i.expires_at) < DATE(:asof) THEN '폐기/반출 확인'
        WHEN (DATE(i.expires_at) - DATE(:asof)) <= :warn_days THEN '임박: 우선사용/폐기 준비'
        ELSE '정상'
      END AS recommended_action
    FROM {db_schema}.inventory i
    JOIN {db_schema}.item_master im ON im.item_id = i.item_id
    ORDER BY days_to_expiry ASC, im.item_name;
    """
    rows = _fetch_all(db, sql, {"asof": end_ts, "warn_days": warn_days})
    headers = [
        "barcode_id","item_id","item_name","expires_at","days_to_expiry",
        "is_opened","opened_at","remaining_value","recommended_action"
    ]
    _write_rows(ws, headers, rows, widths=[18,10,24,26,14,10,26,16,30])

    ws2 = wb.create_sheet("Policy_Active")
    ws2.append(["policy_id","expiry_warn_days","temp_min","temp_max","created_at"])
    if policy:
        ws2.append([
            policy["policy_id"], warn_days, policy["temp_min"], policy["temp_max"], to_excel_value(policy["created_at"])
        ])
    _style_header(ws2, 1)
    _set_col_widths(ws2, [10,18,10,10,26])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb


# ---------------- 3) TEMPERATURE ----------------
def export_temperature(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()

    ws1 = wb.active
    ws1.title = "Temp_Logs_Abnormal"
    sql_logs = f"""
    SELECT temp_log_id, recorded_at, temperature, is_abnormal
    FROM {db_schema}.temperature_log
    WHERE recorded_at >= :start_ts
      AND recorded_at <  :end_ts
      AND is_abnormal = true
    ORDER BY recorded_at;
    """
    rows_logs = _fetch_all(db, sql_logs, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws1, ["temp_log_id","recorded_at","temperature","is_abnormal"], rows_logs, widths=[12,26,14,12])
    if len(rows_logs) == 0:
        _add_empty_notice(ws1, start_ts, end_ts)

    ws2 = wb.create_sheet("Temp_Events")
    sql_events = f"""
    SELECT
      e.event_id,
      e.event_type,
      e.start_log_id,
      sl.recorded_at AS start_time,
      e.end_log_id,
      el.recorded_at AS end_time,
      EXTRACT(EPOCH FROM (COALESCE(el.recorded_at, :end_ts) - sl.recorded_at))/60.0 AS duration_min
    FROM {db_schema}.temperature_event e
    JOIN {db_schema}.temperature_log sl ON sl.temp_log_id = e.start_log_id
    LEFT JOIN {db_schema}.temperature_log el ON el.temp_log_id = e.end_log_id
    WHERE sl.recorded_at >= :start_ts
      AND sl.recorded_at <  :end_ts
    ORDER BY sl.recorded_at;
    """
    rows_events = _fetch_all(db, sql_events, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws2,
        ["event_id","event_type","start_log_id","start_time","end_log_id","end_time","duration_min"],
        rows_events,
        widths=[10,12,12,26,10,26,14]
    )
    if len(rows_events) == 0:
        _add_empty_notice(ws2, start_ts, end_ts)

    ws3 = wb.create_sheet("Temp_Actions")
    sql_actions = f"""
    SELECT
      a.action_id,
      a.event_id,
      a.session_id::text AS session_id,
      a.user_id,
      u.user_name,
      a.action_type::text AS action_type,
      a.status::text AS status,
      a.action_at,
      a.action_note
    FROM {db_schema}.temperature_event_action a
    JOIN {db_schema}."users" u ON u.user_id = a.user_id
    WHERE a.action_at >= :start_ts
      AND a.action_at <  :end_ts
    ORDER BY a.action_at;
    """
    rows_actions = _fetch_all(db, sql_actions, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws3,
        ["action_id","event_id","session_id","user_id","user_name","action_type","status","action_at","action_note"],
        rows_actions,
        widths=[10,10,18,8,14,12,12,26,50]
    )
    if len(rows_actions) == 0:
        _add_empty_notice(ws3, start_ts, end_ts)

    return wb


# ---------------- 4) CONTROLLED ----------------
def export_controlled(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()

    ws1 = wb.active
    ws1.title = "Controlled_Inbound"
    sql_in = f"""
    SELECT
      ih.instance_id,
      ih.session_id::text AS session_id,
      s.user_id,
      u.user_name,
      ih.item_id,
      im.item_name,
      ih.barcode_id,
      ih.created_at,
      ih.expires_at,
      ih.is_opened,
      ih.opened_at,
      ih.remaining_value,
      ih.note
    FROM {db_schema}.inbound_history ih
    JOIN {db_schema}.session s ON s.session_id = ih.session_id
    JOIN {db_schema}."users" u ON u.user_id = s.user_id
    JOIN {db_schema}.item_master im ON im.item_id = ih.item_id
    WHERE ih.created_at >= :start_ts
      AND ih.created_at <  :end_ts
      AND im.is_controlled = true
    ORDER BY ih.created_at;
    """
    rows_in = _fetch_all(db, sql_in, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws1,
        ["instance_id","session_id","user_id","user_name","item_id","item_name","barcode_id",
         "created_at","expires_at","is_opened","opened_at","remaining_value","note"],
        rows_in,
        widths=[12,18,8,14,10,22,18,26,26,10,26,16,30]
    )
    if len(rows_in) == 0:
        _add_empty_notice(ws1, start_ts, end_ts)

    ws2 = wb.create_sheet("Controlled_Outbound")
    sql_out = f"""
    SELECT
      oh.instance_id,
      oh.session_id::text AS session_id,
      s.user_id,
      u.user_name,
      oh.item_id,
      im.item_name,
      oh.barcode_id,
      oh.created_at,
      oh.expires_at,
      oh.is_opened,
      oh.opened_at,
      oh.remaining_value,
      oh.note,
      oh.disposal_reason,
      oh.disposal_at
    FROM {db_schema}.outbound_history oh
    JOIN {db_schema}.session s ON s.session_id = oh.session_id
    JOIN {db_schema}."users" u ON u.user_id = s.user_id
    JOIN {db_schema}.item_master im ON im.item_id = oh.item_id
    WHERE oh.created_at >= :start_ts
      AND oh.created_at <  :end_ts
      AND im.is_controlled = true
    ORDER BY oh.created_at;
    """
    rows_out = _fetch_all(db, sql_out, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws2,
        ["instance_id","session_id","user_id","user_name","item_id","item_name","barcode_id",
         "created_at","expires_at","is_opened","opened_at","remaining_value",
         "note","disposal_reason","disposal_at"],
        rows_out,
        widths=[12,18,8,14,10,22,18,26,26,10,26,16,20,26,26]
    )
    if len(rows_out) == 0:
        _add_empty_notice(ws2, start_ts, end_ts)

    ws3 = wb.create_sheet("Controlled_Current")
    sql_cur = f"""
    SELECT
      i.instance_id,
      i.barcode_id,
      i.item_id,
      im.item_name,
      i.expires_at,
      i.is_opened,
      i.opened_at,
      i.remaining_value,
      i.note
    FROM {db_schema}.inventory i
    JOIN {db_schema}.item_master im ON im.item_id = i.item_id
    WHERE im.is_controlled = true
    ORDER BY im.item_name, i.expires_at;
    """
    rows_cur = _fetch_all(db, sql_cur, {})
    _write_rows(ws3,
        ["instance_id","barcode_id","item_id","item_name","expires_at","is_opened","opened_at","remaining_value","note"],
        rows_cur,
        widths=[12,18,10,22,26,10,26,16,30]
    )

    return wb


# ---------------- 5) HANDOVER ----------------
def export_handover(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()
    ws = wb.active
    ws.title = "Handover"

    sql = f"""
    SELECT
      r.responsibility_id,
      r.user_id,
      u.user_name,
      r.started_at,
      r.ended_at,
      r.summary,
      r.memo,
      r.created_at
    FROM {db_schema}.fridge_responsibility r
    JOIN {db_schema}."users" u ON u.user_id = r.user_id
    WHERE r.created_at >= :start_ts
      AND r.created_at <  :end_ts
    ORDER BY r.created_at;
    """
    rows = _fetch_all(db, sql, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws,
        ["responsibility_id","user_id","user_name","started_at","ended_at","summary","memo","created_at"],
        rows,
        widths=[16,10,14,26,26,50,40,26]
    )
    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb


# ---------------- 6) ACTIVITY ----------------
def export_activity(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()
    ws = wb.active
    ws.title = "Sessions"

    sql = f"""
    SELECT
      s.session_id::text AS session_id,
      s.user_id,
      u.user_name,
      u.role::text AS role,
      s.mode::text AS mode,
      s.started_at,
      s.ended_at,
      EXTRACT(EPOCH FROM (COALESCE(s.ended_at, :end_ts) - s.started_at))/60.0 AS duration_min,
      COALESCE(inb.cnt, 0)::int AS inbound_count,
      COALESCE(outb.cnt, 0)::int AS outbound_count,
      COALESCE(act.cnt, 0)::int AS temp_action_count,
      COALESCE(chk.cnt, 0)::int AS inventory_check_count
    FROM {db_schema}.session s
    JOIN {db_schema}."users" u ON u.user_id = s.user_id
    LEFT JOIN (
      SELECT session_id, COUNT(*) AS cnt
      FROM {db_schema}.inbound_history
      WHERE created_at >= :start_ts AND created_at < :end_ts
      GROUP BY session_id
    ) inb ON inb.session_id = s.session_id
    LEFT JOIN (
      SELECT session_id, COUNT(*) AS cnt
      FROM {db_schema}.outbound_history
      WHERE created_at >= :start_ts AND created_at < :end_ts
      GROUP BY session_id
    ) outb ON outb.session_id = s.session_id
    LEFT JOIN (
      SELECT session_id, COUNT(*) AS cnt
      FROM {db_schema}.temperature_event_action
      WHERE action_at >= :start_ts AND action_at < :end_ts
      GROUP BY session_id
    ) act ON act.session_id = s.session_id
    LEFT JOIN (
      SELECT session_id, COUNT(*) AS cnt
      FROM {db_schema}.inventory_check
      WHERE performed_at >= :start_ts AND performed_at < :end_ts
      GROUP BY session_id
    ) chk ON chk.session_id = s.session_id
    WHERE s.started_at >= :start_ts
      AND s.started_at <  :end_ts
    ORDER BY s.started_at;
    """
    rows = _fetch_all(db, sql, {"start_ts": start_ts, "end_ts": end_ts})
    _write_rows(ws,
        ["session_id","user_id","user_name","role","mode","started_at","ended_at","duration_min",
         "inbound_count","outbound_count","temp_action_count","inventory_check_count"],
        rows,
        widths=[18,8,14,14,12,26,26,14,14,14,18,20]
    )
    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb
