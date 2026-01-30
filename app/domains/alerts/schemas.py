from pydantic import BaseModel
from typing import Literal, List, Optional
from datetime import datetime

EventType = Literal["TEMP_HIGH", "TEMP_LOW"]

EventStatus = Literal["ONGOING", "CONFIRMED", "RESOLVED"]


class DeviceAlertStartIn(BaseModel):
    event_type: EventType
    start_log_id: int
    message: Optional[str] = None


class DeviceAlertStartOut(BaseModel):
    ok: bool = True
    event_id: int
    start_log_id: int
    event_type: EventType


class ActiveAlertItem(BaseModel):
    event_id: int
    event_type: EventType
    status: EventStatus
    label: str
    start_log_id: int
    start_temperature: float
    start_recorded_at: datetime
    start_is_abnormal: bool
    duration_seconds: int


class ActiveAlertsOut(BaseModel):
    active_count: int
    alerts: List[ActiveAlertItem]


class UnresolvedCountOut(BaseModel):
    unresolved_count: int
