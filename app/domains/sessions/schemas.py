from datetime import datetime
from pydantic import BaseModel, Field
from typing import Literal, List


SessionMode = Literal["INBOUND", "OUTBOUND", "MANAGE"]

class SessionStartIn(BaseModel):
    user_id: int = Field(..., ge=1)
    mode: SessionMode

class SessionStartOut(BaseModel):
    session_id: str
    user_id: int
    started_at: datetime
    mode: SessionMode


class ActiveSessionOut(BaseModel):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime


class SessionFinishIn(BaseModel):
    user_id: int = Field(..., ge=1)


class SessionFinishOut(BaseModel):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime
    ended_at: datetime


class SessionSummaryItem(BaseModel):
    session_id: str
    user_id: int
    mode: SessionMode
    started_at: datetime
    ended_at: datetime | None


class SessionSummaryOut(BaseModel):
    date: str  # YYYY-MM-DD (KST 기준 권장)
    total: int
    by_mode: dict[str, int]
    recent: List[SessionSummaryItem]