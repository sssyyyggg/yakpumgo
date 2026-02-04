from __future__ import annotations

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class InventoryItemOut(BaseModel):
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
    is_controlled: Optional[bool] = None  # 향정(특별관리)
    method: Optional[str] = None
    is_expired: Optional[bool] = None
    is_expiring: Optional[bool] = None
    is_disposal_pending: Optional[bool] = None


class InventoryListOut(BaseModel):
    total: int
    page: int
    size: int
    items: list[InventoryItemOut]


class InventoryItemDetailOut(BaseModel):
    item_id: int
    item_name: str
    unit: str
    capacity: float
    is_controlled: bool
    method: str
    gtin: str
    paos_hours: Optional[int] = None
    instances: list[InventoryItemOut]


class InventoryInstanceOut(BaseModel):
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
    is_controlled: Optional[bool] = None
    method: Optional[str] = None
    is_expired: Optional[bool] = None
    is_expiring: Optional[bool] = None
    is_disposal_pending: Optional[bool] = None


class InventoryUpdateIn(BaseModel):
    remaining_value: Optional[float] = None
    is_opened: Optional[bool] = None
    opened_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    note: Optional[str] = None


class InventoryUpdateOut(InventoryInstanceOut):
    pass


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


class StocktakeCommitLineIn(BaseModel):
    instance_id: int
    remaining_percent: float = Field(ge=0, le=100) # UI 입력값(%)

class StocktakeCommitIn(BaseModel):
    session_id: str
    user_id: int
    lines: list[StocktakeCommitLineIn]

class StocktakeCommitOut(BaseModel):
    check_id: int


class InventoryExistenceIn(BaseModel):
    raw_barcode: str


class InventoryExistenceOut(BaseModel):
    exists: bool
