from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class UserOut(BaseModel):
    name: str
    role: str


class TagEventIn(BaseModel):
    user_id: int


class UnTagEventIn(BaseModel):
    user_id: int


class UserMini(BaseModel):
    user_id: int
    user_name: str
    role: str


class SessionMini(BaseModel):
    session_id: str
    mode: str
    started_at: datetime
    user: UserMini


class UserStateOut(BaseModel):
    is_occupied: bool
    session: Optional[SessionMini] = None


class ResponsibleMini(BaseModel):
    responsibility_id: int
    started_at: datetime
    created_at: datetime
    summary: str
    memo: Optional[str] = None
    user: UserMini


class UserResponsibleOut(BaseModel):
    has_responsible: bool
    responsible: Optional[ResponsibleMini] = None
