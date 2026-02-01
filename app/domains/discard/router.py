"""
Discard API Examples

POST /backend/discard/validate
Request:
{
  "lines": [
    {"instance_id": 123, "quantity": 1, "reason": "EXPIRED"}
  ]
}
Response:
{
  "ok": true,
  "warnings": [],
  "errors": []
}

POST /backend/discard/commit
Request:
{
  "session_id": "<uuid>",
  "user_id": 3,
  "lines": [
    {"instance_id": 123, "quantity": 1, "reason": "EXPIRED"}
  ]
}
Response:
{
  "session_id": "<uuid>",
  "processed_count": 1,
  "lines": [
    {"instance_id": 123, "item_id": 55, "quantity": 1, "remaining_after": 7, "reason": "EXPIRED"}
  ]
}

GET /backend/discard/history?from=2026-02-01T00:00:00+09:00&to=2026-02-02T00:00:00+09:00&page=1&size=20
Response:
{
  "total": 1,
  "page": 1,
  "size": 20,
  "items": [
    {"session_id": "<uuid>", "user_id": 3, "line_count": 1, "total_quantity": 1, "last_disposal_at": "2026-02-01T10:00:00+09:00"}
  ]
}

GET /backend/discard/history/<session_id>
Response:
{
  "session_id": "<uuid>",
  "items": [
    {"instance_id": 123, "item_id": 55, "remaining_value": 1, "disposal_reason": "EXPIRED", "disposal_at": "2026-02-01T10:00:00+09:00"}
  ]
}
"""

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.discard.schemas import (
    DiscardCommitIn,
    DiscardCommitOut,
    DiscardHistoryDetailOut,
    DiscardHistoryListOut,
    DiscardValidateIn,
    ValidationResult,
)
from app.domains.discard.service import (
    commit_discard,
    get_discard_history,
    get_discard_history_detail,
    validate_discard,
)

router = APIRouter(prefix="/discard", tags=["discard"])


@router.post("/validate", response_model=ValidationResult)
def discard_validate(payload: DiscardValidateIn, db: Session = Depends(get_db)):
    return validate_discard(db, payload.lines)


@router.post("/commit", response_model=DiscardCommitOut)
def discard_commit(payload: DiscardCommitIn, db: Session = Depends(get_db)):
    return commit_discard(db, payload.session_id, payload.user_id, payload.lines)


@router.get("/history", response_model=DiscardHistoryListOut)
def discard_history(
    from_dt: Optional[datetime] = Query(None, alias="from"),
    to_dt: Optional[datetime] = Query(None, alias="to"),
    user_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_discard_history(db, from_dt, to_dt, user_id, page, size)


@router.get("/history/{session_id}", response_model=DiscardHistoryDetailOut)
def discard_history_detail(session_id: str, db: Session = Depends(get_db)):
    return get_discard_history_detail(db, session_id)
