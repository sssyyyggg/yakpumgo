from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel
from uuid import UUID


class InventoryItemOut(BaseModel):
    instance_id: int
    item_id: int
    item_name: str
    unit: str
    remaining_value: float
    expires_at: Optional[datetime] = None
    is_opened: bool
    barcode_id: Optional[str] = None
    note: Optional[str] = None


class InventoryListOut(BaseModel):
    items: list[InventoryItemOut]


class InventoryUpdateIn(BaseModel):
    remaining_value: Optional[float] = None
    is_opened: Optional[bool] = None
    opened_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    note: Optional[str] = None


class InventoryUpdateOut(BaseModel):
    instance_id: int
    item_id: int
    item_name: str
    unit: str
    remaining_value: float
    expires_at: Optional[datetime] = None
    is_opened: bool
    opened_at: Optional[datetime] = None
    barcode_id: Optional[str] = None
    note: Optional[str] = None


class InventoryInboundOut(BaseModel):
    created_at: datetime
    session_id: UUID
    barcode_id: Optional[str] = None
    expires_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None


class InventoryOutboundOut(BaseModel):
    created_at: datetime
    session_id: UUID
    remaining_value: float
    note: Optional[str] = None
    disposal_reason: Optional[str] = None
    disposal_at: Optional[datetime] = None


class InventoryTimelineOut(BaseModel):
    instance_id: int
    inbound: Optional[InventoryInboundOut] = None
    outbound: list[InventoryOutboundOut]
