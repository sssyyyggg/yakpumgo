"""
Outbound API Examples

POST /backend/outbound/validate
Request:
{
  "lines": [
    {"rawBarcode": "8801234567890", "quantity": 2}
  ]
}
Response:
{
  "ok": true,
  "warnings": [],
  "errors": []
}

POST /backend/outbound/commit
Request:
{
  "session_id": "<uuid>",
  "user_id": 3,
  "lines": [
    {"instance_id": 123, "quantity": 2}
  ]
}
Response:
{
  "session_id": "<uuid>",
  "processed_count": 1,
  "lines": [
    {"instance_id": 123, "item_id": 55, "quantity": 2, "remaining_after": 8}
  ]
}

GET /backend/outbound/history?from=2026-02-01T00:00:00+09:00&to=2026-02-02T00:00:00+09:00&page=1&size=20
Response:
{
  "total": 1,
  "page": 1,
  "size": 20,
  "items": [
    {"session_id": "<uuid>", "user_id": 3, "line_count": 1, "total_quantity": 2, "last_created_at": "2026-02-01T10:00:00+09:00"}
  ]
}

GET /backend/outbound/history/<session_id>
Response:
{
  "session_id": "<uuid>",
  "items": [
    {"instance_id": 123, "item_id": 55, "remaining_value": 2, "created_at": "2026-02-01T10:00:00+09:00"}
  ]
}
"""

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.outbound.schemas import (
    OutboundCommitIn,
    OutboundCommitOut,
    OutboundHistoryDetailOut,
    OutboundHistoryListOut,
    OutboundValidateIn,
    ValidationResult,
)
from app.domains.outbound.service import (
    commit_outbound,
    get_outbound_history,
    get_outbound_history_detail,
    validate_outbound,
)

router = APIRouter(prefix="/outbound", tags=["outbound"])


@router.post("/validate", response_model=ValidationResult)
def outbound_validate(payload: OutboundValidateIn, db: Session = Depends(get_db)):
    return validate_outbound(db, payload.lines)


@router.post("/commit", response_model=OutboundCommitOut)
def outbound_commit(payload: OutboundCommitIn, db: Session = Depends(get_db)):
    return commit_outbound(db, payload.session_id, payload.user_id, payload.lines)


@router.get("/history", response_model=OutboundHistoryListOut)
def outbound_history(
    from_dt: Optional[datetime] = Query(None, alias="from"),
    to_dt: Optional[datetime] = Query(None, alias="to"),
    user_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_outbound_history(db, from_dt, to_dt, user_id, page, size)


@router.get("/history/{session_id}", response_model=OutboundHistoryDetailOut)
def outbound_history_detail(session_id: str, db: Session = Depends(get_db)):
    return get_outbound_history_detail(db, session_id)
