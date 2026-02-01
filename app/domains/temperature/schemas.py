from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional, List, Literal
from uuid import UUID

from pydantic import BaseModel

RangeType = Literal["24h", "7d"]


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


class TemperatureTrendPoint(BaseModel):
    bucket_start: datetime
    avg_temperature: float
    min_temperature: float
    max_temperature: float
    has_abnormal: bool


class TemperatureTrendOut(BaseModel):
    range: RangeType
    bucket_seconds: int
    points: List[TemperatureTrendPoint]


class LastActionOut(BaseModel):
    user_name: Optional[str] = None
    action_note: Optional[str] = None
    action_at: Optional[datetime] = None
    status: Optional[ActionStatus] = None


class TemperatureEventUiItem(BaseModel):
    event_id: int
    event_type: str
    status: Literal["UNRESOLVED", "RESOLVED"]
    started_at: datetime
    ended_at: Optional[datetime] = None
    duration_seconds: int
    max_temperature: Optional[float] = None
    min_temperature: Optional[float] = None
    last_action: Optional[LastActionOut] = None


class TemperatureEventsUiOut(BaseModel):
    total: int
    unresolved_count: int
    events: List[TemperatureEventUiItem]


class SessionOut(BaseModel):
    session_id: UUID
    mode: str
    started_at: datetime
    ended_at: Optional[datetime] = None


class ActionUserOut(BaseModel):
    user_id: int
    user_name: Optional[str] = None


class TemperatureActionDetailOut(BaseModel):
    action_id: int
    event_id: int
    session_id: UUID
    action_type: ActionType
    action_note: Optional[str] = None
    action_at: datetime
    status: ActionStatus
    user: ActionUserOut
    session: SessionOut


class TemperatureEventBaseOut(BaseModel):
    event_id: int
    event_type: str
    start: TemperatureLogOut
    end: Optional[TemperatureLogOut] = None


class TemperatureEventDetailOut(BaseModel):
    event: TemperatureEventBaseOut
    actions: List[TemperatureActionDetailOut]
    has_action: bool
    last_status: Optional[ActionStatus] = None
