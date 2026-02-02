from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Any

from sqlalchemy import text
from sqlalchemy.orm import Session

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

KST = timezone(timedelta(hours=9))

# =========================
#  표시/포맷 매핑 (KO)
# =========================
BOOL_KO = {True: "예", False: "아니오", None: ""}

# 업무적으로 is_opened는 개봉/미개봉이 직관적
OPENED_KO = {True: "개봉", False: "미개봉", None: ""}

EVENT_TYPE_KO = {
    "TEMP_HIGH": "고온 이탈",
    "TEMP_LOW": "저온 이탈",
}

ACTION_TYPE_KO = {
    "DOOR": "문 열림/점검",
    "CALL": "연락/보고",
    "NO_ACTION": "미조치",
}

ACTION_STATUS_KO = {
    "ONGOING": "진행중",
    "CONFIRMED": "확인됨",
    "RESOLVED": "해결됨",
}

ROLE_KO = {
    "HEAD_NURSE": "수간호사",
    "NURSE": "간호사",
    "UNAUTHORIZED": "미인증",
}

MODE_KO = {
    "INBOUND": "입고",
    "OUTBOUND": "출고",
    "MANAGE": "관리",
}

UNIT_KO = {
    "TABLET": "정",
    "ML": "mL",
    "EACH": "개",
}

METHOD_KO = {
    "PSYCHOTROPIC": "향정",
    "SHADING": "차광",
    "FREEZING": "냉동",
    "NONE": "해당없음",
}

ABNORMAL_KO = {True: "이탈", False: "정상", None: ""}


# =========================
#  공통 유틸
# =========================
def to_excel_value(v: Any):
    """
    Excel(openpyxl)은 tz-aware datetime 저장 불가.
    - tz-aware면 KST로 변환 후 tzinfo 제거(naive datetime)
    """
    if isinstance(v, datetime):
        if v.tzinfo is not None:
            return v.astimezone(KST).replace(tzinfo=None)
        return v
    return v


def format_value(col_key: str, v: Any) -> Any:
    """컬럼별 사람이 읽기 좋은 값으로 변환"""
    if isinstance(v, datetime):
        return to_excel_value(v)

    if v is None:
        return ""

    # boolean
    if col_key == "is_controlled":
        return BOOL_KO.get(v, v)

    if col_key == "is_opened":
        return OPENED_KO.get(v, v)

    if col_key == "is_abnormal":
        return ABNORMAL_KO.get(v, v)

    # enum/text
    if col_key == "event_type":
        return EVENT_TYPE_KO.get(str(v), v)
    if col_key == "action_type":
        return ACTION_TYPE_KO.get(str(v), v)
    if col_key == "status":
        return ACTION_STATUS_KO.get(str(v), v)
    if col_key == "role":
        return ROLE_KO.get(str(v), v)
    if col_key == "mode":
        return MODE_KO.get(str(v), v)
    if col_key == "unit":
        return UNIT_KO.get(str(v), v)
    if col_key == "method":
        return METHOD_KO.get(str(v), v)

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


def _write_rows_ko(
    ws,
    columns: list[tuple[str, str]],  # (db_key, ko_header)
    rows: list[dict],
    widths: list[int] | None = None,
):
    keys = [k for k, _ in columns]
    headers_ko = [h for _, h in columns]

    ws.append(headers_ko)
    for r in rows:
        ws.append([format_value(k, r.get(k)) for k in keys])

    _style_header(ws, 1)
    if widths:
        _set_col_widths(ws, widths)


def _fetch_all(db: Session, sql: str, params: dict) -> list[dict]:
    return [dict(row._mapping) for row in db.execute(text(sql), params).fetchall()]


def _add_empty_notice(ws, start_ts: datetime, end_ts: datetime):
    ws.append([])
    ws.append(
        [
            "조회 기간(서버 KST 기준):",
            start_ts.astimezone(KST).strftime("%Y-%m-%d %H:%M:%S"),
            "~",
            end_ts.astimezone(KST).strftime("%Y-%m-%d %H:%M:%S"),
        ]
    )
    ws.append(["해당 기간에 데이터가 없습니다."])
    ws["A1"].font = Font(bold=True)


# =========================
#  1) INVENTORY
# =========================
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

    columns = [
        ("instance_id", "재고 인스턴스 ID"),
        ("barcode_id", "바코드"),
        ("item_id", "약품 ID"),
        ("item_name", "약품명"),
        ("unit", "단위"),
        ("capacity", "1개당 용량"),
        ("is_controlled", "특별관리 여부"),
        ("method", "보관 방법"),
        ("expires_at", "유효기간"),
        ("is_opened", "개봉 상태"),
        ("opened_at", "개봉 시각"),
        ("remaining_value", "잔량"),
        ("note", "메모"),
    ]
    _write_rows_ko(ws, columns, rows, widths=[14, 22, 10, 26, 10, 12, 14, 14, 22, 10, 22, 12, 30])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)
    return wb


# =========================
#  2) EXPIRY
# =========================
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

    columns = [
        ("barcode_id", "바코드"),
        ("item_id", "약품 ID"),
        ("item_name", "약품명"),
        ("expires_at", "유효기간"),
        ("days_to_expiry", "만료까지(일)"),
        ("is_opened", "개봉 상태"),
        ("opened_at", "개봉 시각"),
        ("remaining_value", "잔량"),
        ("recommended_action", "권장 조치"),
    ]
    _write_rows_ko(ws, columns, rows, widths=[22, 10, 26, 22, 12, 10, 22, 12, 30])

    ws2 = wb.create_sheet("Policy_Active")
    ws2_cols = [
        ("policy_id", "정책 ID"),
        ("expiry_warn_days", "유효기간 임박 기준(일)"),
        ("temp_min", "최저 허용 온도(°C)"),
        ("temp_max", "최고 허용 온도(°C)"),
        ("created_at", "정책 생성 시각"),
    ]
    ws2.append([h for _, h in ws2_cols])
    if policy:
        row = {
            "policy_id": policy["policy_id"],
            "expiry_warn_days": warn_days,
            "temp_min": policy["temp_min"],
            "temp_max": policy["temp_max"],
            "created_at": policy["created_at"],
        }
        ws2.append([format_value(k, row.get(k)) for k, _ in ws2_cols])

    _style_header(ws2, 1)
    _set_col_widths(ws2, [10, 20, 18, 18, 22])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb


# =========================
#  3) TEMPERATURE
# =========================
def export_temperature(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()

    # 3-1) Abnormal Logs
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

    cols_logs = [
        ("temp_log_id", "온도 로그 ID"),
        ("recorded_at", "기록 시각"),
        ("temperature", "온도(°C)"),
        ("is_abnormal", "이상 여부"),
    ]
    _write_rows_ko(ws1, cols_logs, rows_logs, widths=[12, 22, 12, 12])

    # is_abnormal은 boolean이지만 is_controlled/is_opened처럼 키가 아니므로 별도 처리
    # -> format_value가 모르는 boolean은 그대로 True/False가 남는다.
    # -> 여기만 예/아니오로 바꾸고 싶으면 키를 format_value에서 추가하거나,
    #    SQL에서 is_abnormal::bool 그대로고, 아래처럼 키를 매핑에 추가해도 됨.
    # 빠르게 처리: format_value에 is_abnormal도 BOOL_KO 적용
    # (아래에 이미 반영: format_value에 is_abnormal 포함시키려면 수정 필요)
    # 현재는 그대로 두면 True/False가 뜸.
    #
    # 원하면 아래 주석 해제하고 format_value에 is_abnormal 추가해줘:
    # if col_key == "is_abnormal": return BOOL_KO.get(v, v)

    if len(rows_logs) == 0:
        _add_empty_notice(ws1, start_ts, end_ts)

    # 3-2) Events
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

    cols_events = [
        ("event_id", "이상 이벤트 ID"),
        ("event_type", "이상 유형"),
        ("start_log_id", "시작 로그 ID"),
        ("start_time", "시작 시각"),
        ("end_log_id", "종료 로그 ID"),
        ("end_time", "종료 시각"),
        ("duration_min", "지속시간(분)"),
    ]
    _write_rows_ko(ws2, cols_events, rows_events, widths=[12, 12, 12, 22, 12, 22, 14])

    if len(rows_events) == 0:
        _add_empty_notice(ws2, start_ts, end_ts)

    # 3-3) Actions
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

    cols_actions = [
        ("action_id", "조치 ID"),
        ("event_id", "이상 이벤트 ID"),
        ("session_id", "세션 ID"),
        ("user_id", "사용자 ID"),
        ("user_name", "사용자명"),
        ("action_type", "조치 유형"),
        ("status", "조치 상태"),
        ("action_at", "조치 시각"),
        ("action_note", "조치 내용"),
    ]
    _write_rows_ko(ws3, cols_actions, rows_actions, widths=[10, 12, 18, 10, 14, 14, 12, 22, 50])

    if len(rows_actions) == 0:
        _add_empty_notice(ws3, start_ts, end_ts)

    return wb


# =========================
#  4) CONTROLLED
# =========================
def export_controlled(db: Session, start_ts: datetime, end_ts: datetime, db_schema: str) -> Workbook:
    wb = Workbook()

    # 4-1) Inbound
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
    JOIN {db_schema}.sessions s ON s.session_id = ih.session_id
    JOIN {db_schema}."users" u ON u.user_id = s.user_id
    JOIN {db_schema}.item_master im ON im.item_id = ih.item_id
    WHERE ih.created_at >= :start_ts
      AND ih.created_at <  :end_ts
      AND im.is_controlled = true
    ORDER BY ih.created_at;
    """
    rows_in = _fetch_all(db, sql_in, {"start_ts": start_ts, "end_ts": end_ts})

    cols_in = [
        ("instance_id", "이력 인스턴스 ID"),
        ("session_id", "세션 ID"),
        ("user_id", "사용자 ID"),
        ("user_name", "사용자명"),
        ("item_id", "약품 ID"),
        ("item_name", "약품명"),
        ("barcode_id", "바코드"),
        ("created_at", "입고 시각"),
        ("expires_at", "유효기간"),
        ("is_opened", "개봉 상태"),
        ("opened_at", "개봉 시각"),
        ("remaining_value", "수량/잔량"),
        ("note", "메모"),
    ]
    _write_rows_ko(ws1, cols_in, rows_in, widths=[14, 18, 10, 14, 10, 22, 18, 22, 22, 10, 22, 14, 30])

    if len(rows_in) == 0:
        _add_empty_notice(ws1, start_ts, end_ts)

    # 4-2) Outbound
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
    JOIN {db_schema}.sessions s ON s.session_id = oh.session_id
    JOIN {db_schema}."users" u ON u.user_id = s.user_id
    JOIN {db_schema}.item_master im ON im.item_id = oh.item_id
    WHERE oh.created_at >= :start_ts
      AND oh.created_at <  :end_ts
      AND im.is_controlled = true
    ORDER BY oh.created_at;
    """
    rows_out = _fetch_all(db, sql_out, {"start_ts": start_ts, "end_ts": end_ts})

    cols_out = [
        ("instance_id", "이력 인스턴스 ID"),
        ("session_id", "세션 ID"),
        ("user_id", "사용자 ID"),
        ("user_name", "사용자명"),
        ("item_id", "약품 ID"),
        ("item_name", "약품명"),
        ("barcode_id", "바코드"),
        ("created_at", "출고 시각"),
        ("expires_at", "유효기간(스냅샷)"),
        ("is_opened", "개봉 상태"),
        ("opened_at", "개봉 시각"),
        ("remaining_value", "수량/잔량"),
        ("note", "메모"),
        ("disposal_reason", "폐기 사유"),
        ("disposal_at", "폐기 시각"),
    ]
    _write_rows_ko(ws2, cols_out, rows_out, widths=[14, 18, 10, 14, 10, 22, 18, 22, 22, 10, 22, 14, 20, 26, 22])

    if len(rows_out) == 0:
        _add_empty_notice(ws2, start_ts, end_ts)

    # 4-3) Current Controlled Inventory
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

    cols_cur = [
        ("instance_id", "재고 인스턴스 ID"),
        ("barcode_id", "바코드"),
        ("item_id", "약품 ID"),
        ("item_name", "약품명"),
        ("expires_at", "유효기간"),
        ("is_opened", "개봉 상태"),
        ("opened_at", "개봉 시각"),
        ("remaining_value", "잔량"),
        ("note", "메모"),
    ]
    _write_rows_ko(ws3, cols_cur, rows_cur, widths=[14, 22, 10, 22, 22, 10, 22, 12, 30])

    return wb


# =========================
#  5) HANDOVER (FRIDGE_RESPONSIBILITY)
# =========================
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

    cols = [
        ("responsibility_id", "인수인계 ID"),
        ("user_id", "담당자 ID"),
        ("user_name", "담당자명"),
        ("started_at", "책임 시작 시각"),
        ("ended_at", "책임 종료 시각"),
        ("summary", "공식 인계 요약"),
        ("memo", "비공식 메모"),
        ("created_at", "인계 작성 시각"),
    ]
    _write_rows_ko(ws, cols, rows, widths=[14, 10, 14, 22, 22, 50, 40, 22])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb


# =========================
#  6) ACTIVITY (SESSIONS)
# =========================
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
    FROM {db_schema}.sessions s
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

    cols = [
        ("session_id", "세션 ID"),
        ("user_id", "사용자 ID"),
        ("user_name", "사용자명"),
        ("role", "권한"),
        ("mode", "업무 유형"),
        ("started_at", "시작 시각"),
        ("ended_at", "종료 시각"),
        ("duration_min", "소요시간(분)"),
        ("inbound_count", "입고 건수"),
        ("outbound_count", "출고 건수"),
        ("temp_action_count", "온도 조치 건수"),
        ("inventory_check_count", "전수조사 건수"),
    ]
    _write_rows_ko(ws, cols, rows, widths=[18, 10, 14, 12, 12, 22, 22, 14, 12, 12, 14, 14])

    if len(rows) == 0:
        _add_empty_notice(ws, start_ts, end_ts)

    return wb
