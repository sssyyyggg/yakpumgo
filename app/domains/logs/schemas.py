from __future__ import annotations

from enum import Enum
from typing import Any, Optional

from pydantic import BaseModel


class Mode(str, Enum):
    INBOUND = "INBOUND"
    OUTBOUND = "OUTBOUND"
    MANAGE = "MANAGE"


class LogCategory(str, Enum):
    SESSION = "SESSION"
    TEMP_ACTION = "TEMP_ACTION"
    HANDOVER = "HANDOVER"
    INVENTORY_CHECK = "INVENTORY_CHECK"


class LogListItemOut(BaseModel):
    id: int
    category: LogCategory
    occurred_at: str
    title: str
    badge: Optional[str] = None
    msg: str
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    session_id: Optional[str] = None
    mode: Optional[str] = None


class LogsListOut(BaseModel):
    total: int
    logs: list[LogListItemOut]


class TimelineItemOut(BaseModel):
    time: str
    act: str
    label: str
    detail: Optional[str] = None
    meta: Optional[dict[str, Any]] = None


class LogDetailOut(BaseModel):
    logId: int
    category: LogCategory
    title: str
    badge: Optional[str] = None
    session_id: Optional[str] = None
    mode: Optional[str] = None
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    start_at: Optional[str] = None
    end_at: Optional[str] = None
    timeline: list[TimelineItemOut]
