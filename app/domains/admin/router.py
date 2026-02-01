from __future__ import annotations

from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.admin.schemas import (
    AdminLogsOut,
    LogSummaryOut,
    PolicyCreateIn,
    PolicyCreateOut,
    PolicyListOut,
    PolicyOut,
    RecentWarningsOut,
)
from app.domains.admin.service import (
    create_policy,
    get_admin_logs,
    get_latest_policy,
    get_log_summary,
    get_recent_warnings,
    list_policies,
)

logs_router = APIRouter(prefix="/admin/log", tags=["admin-logs"])


@logs_router.get("/logs/summary", response_model=LogSummaryOut)
def read_log_summary(
    date_: date = Query(..., alias="date", description="YYYY-MM-DD (KST 기준)"),
    db: Session = Depends(get_db),
) -> LogSummaryOut:
    return get_log_summary(db, date_)


@logs_router.get("/logs/recent-warnings", response_model=RecentWarningsOut)
def read_recent_warnings(
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db),
) -> RecentWarningsOut:
    return get_recent_warnings(db, limit=limit)


@logs_router.get("/logs", response_model=AdminLogsOut)
def read_admin_logs(
    type: List[str] = Query(
        default=["SESSION", "TEMP_EVENT", "POLICY_CHANGE"],
        description="SESSION | TEMP_EVENT | POLICY_CHANGE (복수 가능)",
    ),
    from_dt: Optional[datetime] = Query(default=None, alias="from"),
    to_dt: Optional[datetime] = Query(default=None, alias="to"),
    page: int = Query(1, ge=1, description="페이지 번호(1부터 시작)"),
    size: int = Query(30, ge=1, le=100, description="페이지 크기(기본 30, 최대 100)"),
    db: Session = Depends(get_db),
) -> AdminLogsOut:
    return get_admin_logs(
        db=db,
        types=type,
        from_dt=from_dt,
        to_dt=to_dt,
        page=page,
        size=size,
    )

policies_router = APIRouter(prefix="/admin/policies", tags=["admin-policies"])

@policies_router.get("/policies/latest", response_model=PolicyOut)
def read_latest_policy(db: Session = Depends(get_db)) -> PolicyOut:
    return get_latest_policy(db)


@policies_router.post("/policies", response_model=PolicyCreateOut)
def create_policy_log(payload: PolicyCreateIn, db: Session = Depends(get_db)) -> PolicyCreateOut:
    return create_policy(db, payload)


@policies_router.get("/policies", response_model=PolicyListOut)
def read_policy_list(
    page: int = Query(1, ge=1, description="페이지 번호(1부터 시작)"),
    size: int = Query(30, ge=1, le=100, description="페이지 크기(기본 30, 최대 100)"),
    db: Session = Depends(get_db),
) -> PolicyListOut:
    return list_policies(db, page=page, size=size)
