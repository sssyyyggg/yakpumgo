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


class DiffItemOut(BaseModel):
    item_id: int
    item_name: str
    system_remaining_value: int
    counted_remaining_value: int


class HandoverConfirmIn(BaseModel):
    session_id: str
    user_id: int 
    handover_id: str
    to_user_id: int
    tag_id: str
    scanned_barcode_ids: list[str] = Field(default_factory=list)
    memo: Optional[str] = None
    summary: Optional[str] = None


class HandoverConfirmOut(BaseModel):
    status: Literal["COMPLETED"]
    changed_at: datetime
    check_id: int

    diff_items: list[DiffItemOut] = Field(default_factory=list)
