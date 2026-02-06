from __future__ import annotations

import io
from datetime import datetime, timedelta, timezone, date as date_t

from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.db import get_db

from app.domains.report.schemas import ReportCode, ReportType
from app.domains.report.exporters import (
    export_inventory,
    export_expiry,
    export_temperature,
    export_controlled,
    export_handover,
    export_activity,
)

from .pdf_export import PdfTableSpec, render_pdf_table, KST

router = APIRouter(prefix="/reports", tags=["reports"])

DB_SCHEMA = "ypg_db_dev"


def _parse_ymd(s: str) -> date_t:
    try:
        y, m, d = map(int, s.split("-"))
        return date_t(y, m, d)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")


def _subtract_one_month(dt: datetime) -> datetime:
    y, m = dt.year, dt.month
    if m == 1:
        y2, m2 = y - 1, 12
    else:
        y2, m2 = y, m - 1

    if m2 == 12:
        next_month = datetime(y2 + 1, 1, 1, tzinfo=dt.tzinfo)
    else:
        next_month = datetime(y2, m2 + 1, 1, tzinfo=dt.tzinfo)
    last_day = (next_month - timedelta(days=1)).day

    day = min(dt.day, last_day)
    return dt.replace(year=y2, month=m2, day=day)


def _recent_period(t: ReportType) -> tuple[datetime, datetime]:
    end = datetime.now(KST)
    if t == ReportType.DAILY:
        start = end - timedelta(days=1)
    elif t == ReportType.WEEKLY:
        start = end - timedelta(days=7)
    else:
        start = _subtract_one_month(end)
    return start, end


def _resolve_period(t: ReportType, start: str | None, end: str | None) -> tuple[datetime, datetime]:
    if start and end:
        s = datetime(*_parse_ymd(start).timetuple()[:3], tzinfo=KST)
        e = datetime(*_parse_ymd(end).timetuple()[:3], tzinfo=KST)
        return s, e

    if start and not end:
        s = datetime(*_parse_ymd(start).timetuple()[:3], tzinfo=KST)
        e = datetime.now(KST)
        return s, e

    if end and not start:
        e = datetime(*_parse_ymd(end).timetuple()[:3], tzinfo=KST)
        if t == ReportType.DAILY:
            s = e - timedelta(days=1)
        elif t == ReportType.WEEKLY:
            s = e - timedelta(days=7)
        else:
            s = _subtract_one_month(e)
        return s, e

    return _recent_period(t)


EXPORTER_MAP = {
    ReportCode.INVENTORY: export_inventory,
    ReportCode.EXPIRY: export_expiry,
    ReportCode.TEMPERATURE: export_temperature,
    ReportCode.CONTROLLED: export_controlled,
    ReportCode.HANDOVER: export_handover,
    ReportCode.ACTIVITY: export_activity,
}


def _fetch_all(db: Session, sql: str, params: dict) -> list[dict]:
    return [dict(row._mapping) for row in db.execute(text(sql), params).fetchall()]


# =========================
# PDF용: 코드별 table spec 생성
# =========================
def build_pdf_spec(db: Session, *, code: ReportCode, type: ReportType, start: str | None, end: str | None) -> PdfTableSpec:
    s, e = _resolve_period(type, start, end)
    period_str = f"기간(KST): {s:%Y-%m-%d %H:%M} ~ {e:%Y-%m-%d %H:%M}"

    if code == ReportCode.INVENTORY:
        sql = f"""
        SELECT
          i.instance_id,
          i.barcode_id,
          im.item_name,
          im.unit,
          im.is_controlled,
          im.method,
          i.expires_at,
          i.is_opened,
          i.remaining_value,
          i.note
        FROM {DB_SCHEMA}.inventory i
        JOIN {DB_SCHEMA}.item_master im ON im.item_id = i.item_id
        ORDER BY im.item_name, i.expires_at, i.instance_id;
        """
        rows = _fetch_all(db, sql, {})
        headers = ["재고ID", "바코드", "약품명", "단위", "특별관리", "보관방법", "유효기간", "개봉", "잔량", "메모"]
        body = [
            [
                r.get("instance_id"),
                r.get("barcode_id"),
                r.get("item_name"),
                r.get("unit"),
                "예" if r.get("is_controlled") else "아니오",
                r.get("method"),
                r.get("expires_at"),
                "개봉" if r.get("is_opened") else "미개봉",
                r.get("remaining_value"),
                r.get("note"),
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="재고 현황 보고서",
            subtitle=period_str,
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "-", "-", "-", "-", "-", "데이터 없음"]],
            landscape=True,
        )

    if code == ReportCode.EXPIRY:
        # policy에서 warn_days 읽기
        policy_sql = f"""
        SELECT expiry_warn_days
        FROM {DB_SCHEMA}.policy_log
        WHERE is_active = true
        ORDER BY created_at DESC
        LIMIT 1;
        """
        policy = db.execute(text(policy_sql)).mappings().first()
        warn_days = int(policy["expiry_warn_days"]) if policy else 0

        sql = f"""
        SELECT
          i.barcode_id,
          im.item_name,
          i.expires_at,
          (DATE(i.expires_at) - DATE(:asof))::int AS days_to_expiry,
          i.is_opened,
          i.remaining_value
        FROM {DB_SCHEMA}.inventory i
        JOIN {DB_SCHEMA}.item_master im ON im.item_id = i.item_id
        ORDER BY days_to_expiry ASC, im.item_name;
        """
        rows = _fetch_all(db, sql, {"asof": e, "warn_days": warn_days})
        headers = ["바코드", "약품명", "유효기간", "만료까지(일)", "개봉", "잔량"]
        body = [
            [
                r.get("barcode_id"),
                r.get("item_name"),
                r.get("expires_at"),
                r.get("days_to_expiry"),
                "개봉" if r.get("is_opened") else "미개봉",
                r.get("remaining_value"),
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="유효기간 관리 보고서",
            subtitle=f"{period_str} / 경고기준: {warn_days}일",
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "-", "데이터 없음"]],
            landscape=True,
        )

    if code == ReportCode.TEMPERATURE:
        # 이벤트 중심으로 PDF 한 장 뽑는 예시(원하면 로그/조치도 별도 PDF로 분리 가능)
        sql = f"""
        SELECT
          e.event_id,
          e.event_type,
          sl.recorded_at AS start_time,
          el.recorded_at AS end_time,
          EXTRACT(EPOCH FROM (COALESCE(el.recorded_at, :end_ts) - sl.recorded_at))/60.0 AS duration_min
        FROM {DB_SCHEMA}.temperature_event e
        JOIN {DB_SCHEMA}.temperature_log sl ON sl.temp_log_id = e.start_log_id
        LEFT JOIN {DB_SCHEMA}.temperature_log el ON el.temp_log_id = e.end_log_id
        WHERE sl.recorded_at >= :start_ts
          AND sl.recorded_at <  :end_ts
        ORDER BY sl.recorded_at;
        """
        rows = _fetch_all(db, sql, {"start_ts": s, "end_ts": e})
        headers = ["이벤트ID", "유형", "시작시각", "종료시각", "지속(분)"]
        body = [
            [
                r.get("event_id"),
                r.get("event_type"),
                r.get("start_time"),
                r.get("end_time"),
                f'{float(r.get("duration_min") or 0):.1f}',
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="온도 모니터링 보고서 (이벤트)",
            subtitle=period_str,
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "데이터 없음"]],
            landscape=False,
        )

    if code == ReportCode.CONTROLLED:
        sql = f"""
        SELECT
          oh.created_at,
          u.user_name,
          im.item_name,
          oh.barcode_id,
          oh.expires_at,
          oh.remaining_value,
          oh.disposal_reason
        FROM {DB_SCHEMA}.outbound_history oh
        JOIN {DB_SCHEMA}.sessions s ON s.session_id = oh.session_id
        JOIN {DB_SCHEMA}."users" u ON u.user_id = s.user_id
        JOIN {DB_SCHEMA}.item_master im ON im.item_id = oh.item_id
        WHERE oh.created_at >= :start_ts
          AND oh.created_at <  :end_ts
          AND im.is_controlled = true
        ORDER BY oh.created_at;
        """
        rows = _fetch_all(db, sql, {"start_ts": s, "end_ts": e})
        headers = ["출고시각", "사용자", "약품명", "바코드", "유효기간", "잔량", "폐기사유"]
        body = [
            [
                r.get("created_at"),
                r.get("user_name"),
                r.get("item_name"),
                r.get("barcode_id"),
                r.get("expires_at"),
                r.get("remaining_value"),
                r.get("disposal_reason"),
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="마약류/특별관리 약품 보고서 (출고)",
            subtitle=period_str,
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "-", "-", "데이터 없음"]],
            landscape=True,
        )

    if code == ReportCode.HANDOVER:
        sql = f"""
        SELECT
          r.created_at,
          u.user_name,
          r.started_at,
          r.ended_at,
          r.summary
        FROM {DB_SCHEMA}.fridge_responsibility r
        JOIN {DB_SCHEMA}."users" u ON u.user_id = r.user_id
        WHERE r.created_at >= :start_ts
          AND r.created_at <  :end_ts
        ORDER BY r.created_at;
        """
        rows = _fetch_all(db, sql, {"start_ts": s, "end_ts": e})
        headers = ["작성시각", "담당자", "책임시작", "책임종료", "요약"]
        body = [
            [
                r.get("created_at"),
                r.get("user_name"),
                r.get("started_at"),
                r.get("ended_at"),
                r.get("summary"),
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="인수인계 보고서",
            subtitle=period_str,
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "데이터 없음"]],
            landscape=True,
        )

    if code == ReportCode.ACTIVITY:
        sql = f"""
        SELECT
          s.started_at,
          s.ended_at,
          u.user_name,
          u.role::text AS role,
          s.mode::text AS mode
        FROM {DB_SCHEMA}.sessions s
        JOIN {DB_SCHEMA}."users" u ON u.user_id = s.user_id
        WHERE s.started_at >= :start_ts
          AND s.started_at <  :end_ts
        ORDER BY s.started_at;
        """
        rows = _fetch_all(db, sql, {"start_ts": s, "end_ts": e})
        headers = ["시작", "종료", "사용자", "권한", "업무"]
        body = [
            [
                r.get("started_at"),
                r.get("ended_at"),
                r.get("user_name"),
                r.get("role"),
                r.get("mode"),
            ]
            for r in rows
        ]
        return PdfTableSpec(
            title="작업 로그 보고서 (세션)",
            subtitle=period_str,
            headers=headers,
            rows=body if body else [["-", "-", "-", "-", "데이터 없음"]],
            landscape=False,
        )

    raise HTTPException(status_code=400, detail="Unsupported report code")


# =========================
# 기존 XLSX export 유지
# =========================
def export_report_xlsx(db: Session, code: ReportCode, type: ReportType, start: str | None, end: str | None):
    s, e = _resolve_period(type, start, end)
    exporter = EXPORTER_MAP.get(code)
    if exporter is None:
        raise HTTPException(status_code=400, detail="Unsupported report code")

    wb = exporter(db, start_ts=s, end_ts=e, db_schema=DB_SCHEMA)
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)

    fname = f"{code.value}_{type.value}_{datetime.now(KST).strftime('%Y%m%d_%H%M%S')}.xlsx"
    headers = {"Content-Disposition": f'attachment; filename="{fname}"'}
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers,
    )


@router.get("/export")
def export_xlsx(
    code: ReportCode = Query(...),
    type: ReportType = Query(ReportType.DAILY),
    start: str | None = Query(None),
    end: str | None = Query(None),
    db: Session = Depends(get_db),
):
    return export_report_xlsx(db, code=code, type=type, start=start, end=end)


# =========================
# 신규 PDF export
# =========================
@router.get("/export/pdf")
def export_pdf(
    code: ReportCode = Query(...),
    type: ReportType = Query(ReportType.DAILY),
    start: str | None = Query(None),
    end: str | None = Query(None),
    db: Session = Depends(get_db),
):
    spec = build_pdf_spec(db, code=code, type=type, start=start, end=end)
    pdf_bytes = render_pdf_table(spec)

    fname = f"{code.value}_{type.value}_{datetime.now(KST).strftime('%Y%m%d_%H%M%S')}.pdf"
    headers = {"Content-Disposition": f'inline; filename="{fname}"'}

    return StreamingResponse(io.BytesIO(pdf_bytes), media_type="application/pdf", headers=headers)
