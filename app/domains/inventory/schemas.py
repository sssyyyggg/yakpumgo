from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel


class InventoryItemOut(BaseModel):
    instance_id: int
    item_id: int
    item_name: str
    unit: str
    remaining_value: float
    expires_at: Optional[datetime]
    is_opened: bool
    barcode_id: Optional[str]
    note: Optional[str]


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
    instances: list[InventoryItemOut]


class InventoryInstanceOut(BaseModel):
    instance_id: int
    item_id: int
    item_name: str
    unit: str
    remaining_value: float
    expires_at: Optional[datetime]
    is_opened: bool
    barcode_id: Optional[str]
    note: Optional[str]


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
    barcode_id: Optional[str]
    expires_at: Optional[datetime]
    remaining_value: float
    note: Optional[str]


class InventoryOutboundOut(BaseModel):
    created_at: datetime
    session_id: UUID
    remaining_value: float
    note: Optional[str]
    disposal_reason: Optional[str]
    disposal_at: Optional[datetime]


class InventoryTimelineOut(BaseModel):
    instance_id: int
    inbound: Optional[InventoryInboundOut]
    outbound: list[InventoryOutboundOut]


class StocktakeCommitIn(BaseModel):
    session_id: str
    user_id: int
    scanned_instance_ids: list[int]


class StocktakeCommitOut(BaseModel):
    check_id: int
