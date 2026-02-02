from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


ScanStatus = Literal["OK", "DUPLICATE", "NOT_FOUND"]


class HandoverScanValidateIn(BaseModel):
    barcode_id: str = Field(..., description="이번에 스캔된 바코드")
    scanned_barcode_ids: list[str] = Field(default_factory=list)


class HandoverScanValidateOut(BaseModel):
    status: ScanStatus
    barcode_id: str
    item_id: Optional[int] = None
    item_name: Optional[str] = None

    scanned_count: int
    total_count: int

    instance_id: Optional[int] = None
    unit: Optional[str] = None
    expires_at: Optional[datetime] = None

    is_opened: Optional[bool] = None
    opened_at: Optional[datetime] = None
    remaining_value: Optional[float] = None
    note: Optional[str] = None

    is_controlled: Optional[bool] = None
    method: Optional[str] = None

    expiry_warn_days: Optional[int] = None
    is_expired: Optional[bool] = None
    is_expiring: Optional[bool] = None

    is_disposal_pending: Optional[bool] = None


class DiffItemOut(BaseModel):
    item_id: int
    item_name: str
    system_remaining_value: int
    counted_remaining_value: int

class HandoverRemainingUpdateIn(BaseModel):
    barcode_id: str
    remaining_percent: float = Field(ge=0, le=100)


class HandoverConfirmIn(BaseModel):
    session_id: str
    user_id: int
    handover_id: int
    to_user_id: int
    tag_id: str
    scanned_barcode_ids: list[str] = Field(default_factory=list)

    remaining_updates: list[HandoverRemainingUpdateIn] = Field(default_factory=list)

    memo: Optional[str] = None
    summary: Optional[str] = None


class HandoverConfirmOut(BaseModel):
    status: Literal["COMPLETED"]
    changed_at: datetime
    check_id: int
    diff_items: list[DiffItemOut] = Field(default_factory=list)


HandoverStatus = Literal["COMPLETED"]


class HandoverListItemOut(BaseModel):
    handover_id: int
    changed_at: datetime

    from_user_id: Optional[int] = None
    from_user_name: Optional[str] = None

    to_user_id: int
    to_user_name: str

    total_count: int
    controlled_count: int

    temperature: Optional[float] = None

    memo_preview: Optional[str] = None
    pending_count: int = 0


class HandoverListOut(BaseModel):
    total: int
    items: list[HandoverListItemOut] = Field(default_factory=list)


class HandoverInventoryInstanceOut(BaseModel):
    barcode_id: str
    expires_at: datetime
    is_opened: bool
    opened_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None
    location: Optional[str] = None


class HandoverInventoryItemOut(BaseModel):
    item_id: int
    item_name: str
    unit: str
    quantity: int
    is_controlled: bool
    instances: list[HandoverInventoryInstanceOut] = Field(default_factory=list)


class HandoverDetailOut(BaseModel):
    handover_id: int
    status: HandoverStatus
    changed_at: datetime
    from_user_id: Optional[int] = None
    from_user_name: Optional[str] = None
    to_user_id: int
    to_user_name: str
    temperature: Optional[float] = None
    total_count: int
    controlled_count: int
    memo: Optional[str] = None
    summary: Optional[str] = None
    pending_tasks: list[str] = Field(default_factory=list)
    inventory_items: list[HandoverInventoryItemOut] = Field(default_factory=list)
