from datetime import datetime
from typing import List, Literal

from pydantic import Field

from app.core.schemas import BaseSchema

SessionMode = Literal["INBOUND", "OUTBOUND", "MANAGE"]


class SessionStartIn(BaseSchema):
    user_id: int = Field(..., ge=1)
    mode: SessionMode


class SessionStartOut(BaseSchema):
    session_id: str
    user_id: int
    started_at: datetime
    mode: SessionMode


class ActiveSessionOut(BaseSchema):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime


class SessionFinishIn(BaseSchema):
    user_id: int = Field(..., ge=1)


class SessionFinishOut(BaseSchema):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime
    ended_at: datetime


class SessionHistoryItem(BaseSchema):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime
    ended_at: datetime | None


class SessionHistoryOut(BaseSchema):
    total: int
    page: int
    size: int
    items: List[SessionHistoryItem]
