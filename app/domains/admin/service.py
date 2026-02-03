from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import List, Optional, Tuple

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.admin import repository
from app.domains.admin.schemas import (
    AdminLogItem,
    AdminLogsOut,
    LogSummaryOut,
    PolicyCreateIn,
    PolicyCreateOut,
    PolicyListOut,
    PolicyOut,
    RecentWarningItem,
    RecentWarningsOut,
)

KST = timezone(timedelta(hours=9))


def _day_range_kst(d: date) -> Tuple[datetime, datetime]:
    start = datetime(d.year, d.month, d.day, 0, 0, 0, tzinfo=KST)
    end = start + timedelta(days=1)
    return start, end


def get_log_summary(db: Session, d: date) -> LogSummaryOut:
    start, end = _day_range_kst(d)
    total, inbound, outbound = repository.fetch_session_counts(db, start, end)
    temp_events = repository.fetch_temperature_event_count(db, start, end)

    return LogSummaryOut(
        date=d,
        totalSessions=total,
        inboundSessions=inbound,
        outboundSessions=outbound,
        temperatureEvents=temp_events,
        errors=0,
    )


def get_recent_warnings(db: Session, limit: int = 5) -> RecentWarningsOut:
    limit = max(1, min(limit, 50))
    rows = repository.fetch_recent_warnings(db, limit)

    items: List[RecentWarningItem] = []
    for r in rows:
        items.append(
            RecentWarningItem(
                eventId=int(r[0]),
                eventType=str(r[1]),
                startedAt=r[2],
                startTemperature=float(r[3]),
                hasAction=bool(r[4]),
                latestActionStatus=(str(r[5]) if r[5] is not None else None),
            )
        )
    return RecentWarningsOut(items=items)


def _normalize_admin_log_types(types: List[str]) -> List[str]:
    allow = {"SESSION", "TEMP_EVENT", "POLICY_CHANGE"}
    normalized = []
    for t in types:
        if t is None:
            continue
        tt = str(t).strip().upper()
        if not tt:
            continue
        if tt in allow:
            normalized.append(tt)

    # 비어있으면 전체
    if not normalized:
        return ["SESSION", "TEMP_EVENT", "POLICY_CHANGE"]

    # 중복 제거(순서 유지)
    seen = set()
    out: List[str] = []
    for t in normalized:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out


def _normalize_date_range_kst(
    from_date: Optional[date],
    to_date: Optional[date],
) -> Tuple[Optional[datetime], Optional[datetime]]:

    from_dt: Optional[datetime] = None
    to_dt: Optional[datetime] = None

    if from_date is not None:
        from_dt, _ = _day_range_kst(from_date)

    if to_date is not None:
        _, to_dt = _day_range_kst(to_date)

    if from_dt is not None and to_dt is not None and to_dt < from_dt:
        raise HTTPException(status_code=400, detail="to must be >= from")

    return from_dt, to_dt


def get_admin_logs(
    db: Session,
    *,
    types: List[str],
    from_date: Optional[date],
    to_date: Optional[date],
    page: int,
    size: int,
) -> AdminLogsOut:
    allow = {"SESSION", "TEMP_EVENT", "POLICY_CHANGE"}
    norm_types: List[str] = []
    for t in types:
        tt = str(t).strip().upper()
        if tt in allow:
            norm_types.append(tt)
    if not norm_types:
        norm_types = ["SESSION", "TEMP_EVENT", "POLICY_CHANGE"]

    from_dt: Optional[datetime] = None
    to_dt: Optional[datetime] = None

    if from_date is not None:
        from_dt, _ = _day_range_kst(from_date)

    if to_date is not None:
        _, to_dt = _day_range_kst(to_date)

    if from_dt is not None and to_dt is not None and to_dt < from_dt:
        raise HTTPException(status_code=400, detail="to must be >= from")

    size = max(1, min(size, 100))
    page = max(1, page)
    limit = size
    offset = (page - 1) * size

    total = repository.fetch_admin_logs_total(db, types=norm_types, from_dt=from_dt, to_dt=to_dt)
    rows = repository.fetch_admin_logs_page(
        db,
        types=norm_types,
        from_dt=from_dt,
        to_dt=to_dt,
        limit=limit,
        offset=offset,
    )

    items: List[AdminLogItem] = []
    for r in rows:
        items.append(
            AdminLogItem(
                logType=str(r["log_type"]),
                occurredAt=r["occurred_at"],
                title=str(r["title"]),
                ref=r.get("ref") or {},
            )
        )

    return AdminLogsOut(total=int(total), items=items)


def _validate_policy(p: PolicyCreateIn) -> None:
    if p.tempMin >= p.tempMax:
        raise HTTPException(status_code=400, detail={"code": "VAL_ERR", "msg": "tempMin < tempMax 여야 함"})
    if p.tempWaitingSeconds < 0 or p.tempRecoverySeconds < 0:
        raise HTTPException(status_code=400, detail={"code": "VAL_ERR", "msg": "seconds는 0 이상"})
    if p.expiryWarnDays < 0:
        raise HTTPException(status_code=400, detail={"code": "VAL_ERR", "msg": "expiryWarnDays는 0 이상"})


def get_latest_policy(db: Session) -> PolicyOut:
    row = repository.fetch_latest_policy(db)
    if not row:
        raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "정책 로그 없음"})

    return PolicyOut(
        policyId=int(row["policy_id"]),
        isActive=bool(row["is_active"]),
        tempMin=float(row["temp_min"]),
        tempMax=float(row["temp_max"]),
        tempWaitingSeconds=int(row["temp_waiting_seconds"]),
        tempRecoverySeconds=int(row["temp_recovery_seconds"]),
        expiryWarnDays=int(row["expiry_warn_days"]),
        createdAt=row["created_at"],
        createdBy=int(row["created_by"]),
    )


def create_policy(db: Session, payload: PolicyCreateIn) -> PolicyCreateOut:
    _validate_policy(payload)

    try:
        if payload.isActive:
            repository.deactivate_all_policies(db)

        policy_id, created_at = repository.insert_policy_log(
            db,
            is_active=payload.isActive,
            temp_min=payload.tempMin,
            temp_max=payload.tempMax,
            temp_waiting_seconds=payload.tempWaitingSeconds,
            temp_recovery_seconds=payload.tempRecoverySeconds,
            expiry_warn_days=payload.expiryWarnDays,
            created_by=payload.createdBy,
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    return PolicyCreateOut(status="LOGGED", policyId=policy_id, createdAt=created_at)


def list_policies(db: Session, *, page: int, size: int) -> PolicyListOut:
    size = max(1, min(size, 100))
    page = max(1, page)
    limit = size
    offset = (page - 1) * size

    total = repository.fetch_policies_total(db)
    rows = repository.fetch_policies_page(db, limit=limit, offset=offset)

    items: List[PolicyOut] = []
    for r in rows:
        items.append(
            PolicyOut(
                policyId=int(r["policy_id"]),
                isActive=bool(r["is_active"]),
                tempMin=float(r["temp_min"]),
                tempMax=float(r["temp_max"]),
                tempWaitingSeconds=int(r["temp_waiting_seconds"]),
                tempRecoverySeconds=int(r["temp_recovery_seconds"]),
                expiryWarnDays=int(r["expiry_warn_days"]),
                createdAt=r["created_at"],
                createdBy=int(r["created_by"]),
            )
        )

    return PolicyListOut(total=int(total), items=items)
