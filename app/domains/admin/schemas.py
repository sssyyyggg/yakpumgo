from __future__ import annotations

from datetime import date, datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class LogSummaryOut(BaseModel):
    date: date
    totalSessions: int
    inboundSessions: int
    dispenseSessions: int
    temperatureEvents: int
    errors: int = 0


class RecentWarningItem(BaseModel):
    eventId: int
    eventType: str  # TEMP_HIGH / TEMP_LOW
    startedAt: datetime
    startTemperature: float
    hasAction: bool
    latestActionStatus: Optional[str] = None  # ONGOING/CONFIRMED/RESOLVED


class RecentWarningsOut(BaseModel):
    items: List[RecentWarningItem]


class AdminLogItem(BaseModel):
    logType: str  # SESSION / TEMP_EVENT / POLICY_CHANGE
    occurredAt: datetime
    title: str
    ref: Dict[str, Any] = Field(default_factory=dict)


class AdminLogsOut(BaseModel):
    total: int
    items: List[AdminLogItem]

class PolicyOut(BaseModel):
    policyId: int
    isActive: bool
    tempMin: float
    tempMax: float
    tempWaitingSeconds: int
    tempRecoverySeconds: int
    expiryWarnDays: int
    createdAt: datetime
    createdBy: int


class PolicyCreateIn(BaseModel):
    tempMin: float
    tempMax: float
    tempWaitingSeconds: int
    tempRecoverySeconds: int
    expiryWarnDays: int
    isActive: bool = True
    createdBy: int


class PolicyCreateOut(BaseModel):
    status: str  # LOGGED
    policyId: int
    createdAt: datetime


class PolicyListOut(BaseModel):
    total: int
    items: List[PolicyOut]
