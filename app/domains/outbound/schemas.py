from __future__ import annotations
from datetime import datetime
from typing import List, Optional
from pydantic import Field
from app.core.schemas import BaseSchema

class ValidationMessage(BaseSchema):
    code: str
    message: str
    index: int

# [추가] 검증 완료된 아이템 정보 (프론트엔드 전달용)
class ValidatedItemOut(BaseSchema):
    raw_barcode: str
    instance_id: int
    remaining_value: int

class ValidationResult(BaseSchema):
    ok: bool
    warnings: List[ValidationMessage]
    errors: List[ValidationMessage]
    validated_items: List[ValidatedItemOut] = [] # [추가]

# [수정] Commit 시 바코드로 요청
class OutboundLineIn(BaseSchema):
    raw_barcode: str
    quantity: Optional[int] = None

# [수정] Validate 시 바코드로 요청 (alias 제거)
class OutboundValidateLineIn(BaseSchema):
    raw_barcode: str
    quantity: int

class OutboundValidateIn(BaseSchema):
    lines: List[OutboundValidateLineIn]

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