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

# [수정] Commit 요청 시 바코드와 사유를 받음
class DiscardLineIn(BaseSchema):
    raw_barcode: str  # instance_id -> raw_barcode 변경
    quantity: Optional[int] = None # 전량 폐기이므로 무시됨
    reason: str       # 폐기 사유 필수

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

class AuditDiscardLineIn:
    instance_id: int
    note: Optional[str] = None