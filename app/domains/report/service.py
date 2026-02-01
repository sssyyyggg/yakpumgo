from __future__ import annotations

import io
from datetime import datetime, timedelta, timezone, date as date_t
from fastapi import HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from .schemas import ReportCode, ReportType
from .exporters import (
    export_inventory,
    export_expiry,
    export_temperature,
    export_controlled,
    export_handover,
    export_activity,
)

KST = timezone(timedelta(hours=9))
DB_SCHEMA = "ypg_db_dev"


def _parse_ymd(s: str) -> date_t:
    try:
        y, m, d = map(int, s.split("-"))
        return date_t(y, m, d)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")


def _subtract_one_month(dt: datetime) -> datetime:
    """
    '한 달 전 같은 시각' 계산.
    예) 3/31 -> 2/28(또는 2/29)
    """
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
    """
    선택지 2: '현재 시각 기준 최근 기간'
    - end: now(KST)
    - start: DAILY=24h, WEEKLY=7d, MONTHLY=1 month
    """
    end = datetime.now(KST)

    if t == ReportType.DAILY:
        start = end - timedelta(days=1)
    elif t == ReportType.WEEKLY:
        start = end - timedelta(days=7)
    else:  # MONTHLY
        start = _subtract_one_month(end)

    return start, end


def _resolve_period(t: ReportType, start: str | None, end: str | None) -> tuple[datetime, datetime]:
    """
    기간 결정 우선순위:
    1) start/end 둘 다 있으면 그대로 사용
    2) start만 있으면 end=now(KST)
    3) end만 있으면 type 기준으로 역산
    4) 아무것도 없으면 최근 기간(type) 자동 계산
    """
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


def export_report_xlsx(
    db: Session,
    code: ReportCode,
    type: ReportType,
    start: str | None,
    end: str | None,
):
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
