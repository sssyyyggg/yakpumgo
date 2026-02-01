from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from app.core.schemas import BaseSchema


class ValidationMessage(BaseSchema):
    code: str
    message: str
    index: int


class ValidationResult(BaseSchema):
    ok: bool
    warnings: List[ValidationMessage]
    errors: List[ValidationMessage]


class DiscardLineIn(BaseSchema):
    instance_id: int
    quantity: int
    reason: str


class DiscardValidateIn(BaseSchema):
    lines: List[DiscardLineIn]


class DiscardCommitIn(BaseSchema):
    session_id: str
    user_id: int
    lines: List[DiscardLineIn]


class DiscardCommitLineOut(BaseSchema):
    instance_id: int
    item_id: int
    quantity: int
    remaining_after: float
    reason: str
    expires_at: Optional[datetime] = None
    barcode_id: Optional[str] = None


class DiscardCommitOut(BaseSchema):
    session_id: str
    processed_count: int
    lines: List[DiscardCommitLineOut]


class DiscardHistorySummaryItem(BaseSchema):
    session_id: str
    user_id: int
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    line_count: int
    total_quantity: float
    last_disposal_at: Optional[datetime] = None


class DiscardHistoryListOut(BaseSchema):
    total: int
    page: int
    size: int
    items: List[DiscardHistorySummaryItem]


class DiscardHistoryLine(BaseSchema):
    instance_id: int
    item_id: int
    item_name: Optional[str] = None
    unit: Optional[str] = None
    barcode_id: Optional[str] = None
    expires_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None
    created_at: datetime
    disposal_reason: str
    disposal_at: datetime


class DiscardHistoryDetailOut(BaseSchema):
    session_id: str
    items: List[DiscardHistoryLine]
