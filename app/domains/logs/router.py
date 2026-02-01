from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.logs.schemas import LogsListOut, LogDetailOut, Mode
from app.domains.logs.service import list_logs, get_log_detail

router = APIRouter(prefix="/logs", tags=["logs"])


@router.get("", response_model=LogsListOut)
def read_logs(
    range_days: int = Query(7, ge=1, le=30, description="기본 7일, 선택 30일"),
    mode: Mode | None = Query(None, description="세션 유형(INBOUND/DISPENSE/MANAGE)"),
    page: int = Query(1, ge=1, description="페이지 번호(1부터 시작)"),
    size: int = Query(20, ge=1, le=100, description="페이지 크기(기본 20, 최대 100)"),
    db: Session = Depends(get_db),
) -> LogsListOut:
    if range_days not in (7, 30):
        raise HTTPException(status_code=400, detail={"code": "PARAM_ERR", "msg": "range_days는 7 또는 30만 허용"})

    return list_logs(
        db,
        days=range_days,
        mode=mode.value if mode else None,
        page=page,
        size=size,
    )


@router.get("/{logId}", response_model=LogDetailOut)
def read_log_detail(logId: int, db: Session = Depends(get_db)) -> LogDetailOut:
    return get_log_detail(db, log_id=logId)
