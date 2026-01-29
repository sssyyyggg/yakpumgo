from pydantic import BaseModel
from typing import Literal


class DeviceAlertStartIn(BaseModel):
    event_type: Literal["TEMP_HIGH", "TEMP_LOW"]
    start_log_id: int


class DeviceAlertStartOut(BaseModel):
    ok: bool = True
    event_id: int
    start_log_id: int
    event_type: str
