from datetime import datetime
from pydantic import BaseModel, Field


class SessionStartIn(BaseModel):
    user_id: int = Field(..., ge=1)
    mode: str  # "INBOUND" | "OUTBOUND" | "MANAGE"


class SessionStartOut(BaseModel):
    session_id: str
    user_id: int
    mode: str
    started_at: datetime


class ActiveSessionOut(BaseModel):
    session_id: str
    user_id: int
    mode: str
    started_at: datetime
