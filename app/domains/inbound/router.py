"""
Inbound API Examples

POST /backend/inbound/validate
Request:
{
  "items": [
    {"barcode": "880123456", "expiry_date": "2026-03-01", "quantity": 10, "note": null}
  ]
}
Response:
{
  "ok": true,
  "warnings": [],
  "errors": []
}

POST /backend/inbound/commit
Request:
{
  "session_id": "<uuid>",
  "user_id": 3,
  "items": [
    {"barcode": "880123456", "expiry_date": "2026-03-01", "quantity": 10, "note": null}
  ]
}
Response:
{
  "session_id": "<uuid>",
  "created_count": 1,
  "instances": [
    {"instance_id": 123, "item_id": 55, "barcode": "880123456", "expiry_date": "2026-03-01", "quantity": 10}
  ]
}

GET /backend/inbound/history?from=2026-02-01T00:00:00+09:00&to=2026-02-02T00:00:00+09:00&page=1&size=20
Response:
{
  "total": 1,
  "page": 1,
  "size": 20,
  "items": [
    {"session_id": "<uuid>", "user_id": 3, "line_count": 1, "total_quantity": 10, "last_created_at": "2026-02-01T10:00:00+09:00"}
  ]
}

GET /backend/inbound/history/<session_id>
Response:
{
  "session_id": "<uuid>",
  "items": [
    {"instance_id": 123, "item_id": 55, "barcode_id": "880123456", "expires_at": "2026-03-01T00:00:00+09:00", "remaining_value": 10, "created_at": "2026-02-01T10:00:00+09:00"}
  ]
}
"""

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.inbound.schemas import (
    InboundCommitIn,
    InboundCommitOut,
    InboundHistoryDetailOut,
    InboundHistoryListOut,
    InboundValidateIn,
    ValidationResult,
)
from app.domains.inbound.service import (
    commit_inbound,
    get_inbound_history,
    get_inbound_history_detail,
    validate_inbound,
)

router = APIRouter(prefix="/inbound", tags=["inbound"])


@router.post("/validate", response_model=ValidationResult)
def inbound_validate(payload: InboundValidateIn, db: Session = Depends(get_db)):
    return validate_inbound(db, payload.items)


@router.post("/commit", response_model=InboundCommitOut)
def inbound_commit(payload: InboundCommitIn, db: Session = Depends(get_db)):
    return commit_inbound(db, payload.session_id, payload.user_id, payload.items)


@router.get("/history", response_model=InboundHistoryListOut)
def inbound_history(
    from_dt: Optional[datetime] = Query(None, alias="from"),
    to_dt: Optional[datetime] = Query(None, alias="to"),
    user_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_inbound_history(db, from_dt, to_dt, user_id, page, size)


@router.get("/history/{session_id}", response_model=InboundHistoryDetailOut)
def inbound_history_detail(session_id: str, db: Session = Depends(get_db)):
    return get_inbound_history_detail(db, session_id)
