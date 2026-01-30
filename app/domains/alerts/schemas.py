from pydantic import BaseModel
from typing import Literal

from datetime import datetime
from typing import Literal, List


class DeviceAlertStartIn(BaseModel):
    event_type: Literal["TEMP_HIGH", "TEMP_LOW"]
    start_log_id: int


class DeviceAlertStartOut(BaseModel):
    ok: bool = True
    event_id: int
    start_log_id: int
    event_type: str

    
class ActiveAlertItem(BaseModel):
    event_id: int
    event_type: str
    start_log_id: int
    start_temperature: float
    start_recorded_at: datetime
    start_is_abnormal: bool


class ActiveAlertsOut(BaseModel):
    active_count: int
    alerts: List[ActiveAlertItem]


class UnresolvedCountOut(BaseModel):
    unresolved_count: int
