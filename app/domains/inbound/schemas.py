from __future__ import annotations

from datetime import date, datetime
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


class InboundItemIn(BaseSchema):
    barcode: str
    expiry_date: date
    quantity: int
    note: Optional[str] = None


class InboundValidateIn(BaseSchema):
    items: List[InboundItemIn]


class InboundCommitIn(BaseSchema):
    session_id: str
    user_id: int
    items: List[InboundItemIn]


class InboundCommitInstance(BaseSchema):
    instance_id: int
    item_id: int
    barcode: str
    expiry_date: date
    quantity: int


class InboundCommitOut(BaseSchema):
    session_id: str
    created_count: int
    instances: List[InboundCommitInstance]


class InboundHistorySummaryItem(BaseSchema):
    session_id: str
    user_id: int
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    line_count: int
    total_quantity: float
    last_created_at: Optional[datetime] = None


class InboundHistoryListOut(BaseSchema):
    total: int
    page: int
    size: int
    items: List[InboundHistorySummaryItem]


class InboundHistoryLine(BaseSchema):
    instance_id: int
    item_id: int
    item_name: Optional[str] = None
    unit: Optional[str] = None
    barcode_id: Optional[str] = None
    expires_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None
    created_at: datetime


class InboundHistoryDetailOut(BaseSchema):
    session_id: str
    items: List[InboundHistoryLine]
