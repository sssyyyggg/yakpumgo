from __future__ import annotations
from datetime import datetime
from typing import List, Optional
from app.core.schemas import BaseSchema

class ValidationMessage(BaseSchema):
    code: str
    message: str
    index: int

class ValidatedItemOut(BaseSchema):
    raw_barcode: str
    instance_id: int
    remaining_value: int
    expires_at: Optional[datetime] = None  # ✅ 유효기간을 받기 위해 추가 함

class ValidationResult(BaseSchema):
    ok: bool
    warnings: List[ValidationMessage]
    errors: List[ValidationMessage]
    validated_items: List[ValidatedItemOut] = []

class OutboundLineIn(BaseSchema):
    raw_barcode: str
    quantity: Optional[int] = None
    note: str | None = None

class OutboundValidateIn(BaseSchema):
    lines: List[OutboundLineIn]

class OutboundCommitIn(BaseSchema):
    session_id: str
    user_id: int
    lines: List[OutboundLineIn]

class OutboundCommitLineOut(BaseSchema):
    instance_id: int
    item_id: int
    quantity: int
    remaining_after: float
    expires_at: Optional[datetime] = None
    barcode_id: Optional[str] = None

class OutboundCommitOut(BaseSchema):
    session_id: str
    processed_count: int
    lines: List[OutboundCommitLineOut]

class OutboundHistorySummaryItem(BaseSchema):
    session_id: str
    user_id: int
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    line_count: int
    total_quantity: float
    last_created_at: Optional[datetime] = None

class OutboundHistoryListOut(BaseSchema):
    total: int
    page: int
    size: int
    items: List[OutboundHistorySummaryItem]

class OutboundHistoryLine(BaseSchema):
    instance_id: int
    item_id: int
    item_name: Optional[str] = None
    unit: Optional[str] = None
    barcode_id: Optional[str] = None
    expires_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None
    created_at: datetime
    disposal_reason: Optional[str] = None
    disposal_at: Optional[datetime] = None

class OutboundHistoryDetailOut(BaseSchema):
    session_id: str
    items: List[OutboundHistoryLine]

class AuditOutboundLineIn(BaseSchema):
    instance_id: int
    note: str | None = None

