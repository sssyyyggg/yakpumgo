from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel


# ===== 기존 이벤트/액션 =====
class ActionType(str, Enum):
    DOOR = "DOOR"
    CALL = "CALL"
    NO_ACTION = "NO_ACTION"


class ActionStatus(str, Enum):
    ONGOING = "ONGOING"
    CONFIRMED = "CONFIRMED"
    RESOLVED = "RESOLVED"


class TemperatureLogOut(BaseModel):
    temp_log_id: int
    temperature: float
    recorded_at: datetime
    is_abnormal: bool


class TemperatureActionOut(BaseModel):
    action_id: int
    event_id: int
    session_id: UUID
    user_id: int
    action_type: ActionType
    action_note: Optional[str] = None
    action_at: datetime
    status: ActionStatus
    user_name: Optional[str] = None


class TemperatureEventLatestOut(BaseModel):
    event_id: int
    event_type: str
    start: TemperatureLogOut
    end: Optional[TemperatureLogOut] = None
    actions: list[TemperatureActionOut]


class TemperatureActionCreateIn(BaseModel):
    session_id: UUID
    user_id: int
    action_type: ActionType
    action_note: Optional[str] = None
    action_at: Optional[datetime] = None
    status: ActionStatus
 
 
class TemperatureDeviceIn(BaseModel):
    temperature: float
    recorded_at: datetime
    is_abnormal: bool


class TemperatureLatestOut(BaseModel):
    temp_log_id: int
    temperature: float
    recorded_at: datetime
    is_abnormal: bool
