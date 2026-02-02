from __future__ import annotations

from typing import Optional

from app.core.schemas import BaseSchema


class MediItemOut(BaseSchema):
    item_id: int
    item_name: str
    unit: str
    capacity: float
    is_controlled: bool
    method: str
    gtin: str
    paos_hours: Optional[int] = None
