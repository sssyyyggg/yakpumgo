from __future__ import annotations

from datetime import date, datetime
from zoneinfo import ZoneInfo
from typing import List, Optional

from pydantic import Field

from app.core.schemas import BaseSchema

KST = ZoneInfo("Asia/Seoul")

try:
    from pydantic import field_validator  # pydantic v2
except Exception:  # pragma: no cover - fallback for pydantic v1
    field_validator = None  # type: ignore[assignment]
    from pydantic import validator  # type: ignore[no-redef]


def _coerce_datetime(value):
    if value is None:
        return value
    if isinstance(value, datetime):
        return value
    if isinstance(value, date):
        return datetime(value.year, value.month, value.day, tzinfo=KST)
    if isinstance(value, str):
        s = value.strip()
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        # Handle "+" decoded as space in query/body (e.g. "2026-02-03T23:59:00 09:00")
        if len(s) >= 6 and s[-6] == " " and s[-5:].count(":") == 1:
            s = s[:-6] + "+" + s[-5:]
        try:
            return datetime.fromisoformat(s)
        except ValueError:
            d = date.fromisoformat(s)
            return datetime(d.year, d.month, d.day, tzinfo=KST)
    return value


class ValidationMessage(BaseSchema):
    code: str
    message: str
    index: int


class ValidationResult(BaseSchema):
    ok: bool
    warnings: List[ValidationMessage]
    errors: List[ValidationMessage]


class InboundItemIn(BaseSchema):
    barcode: str
    raw_barcode: str = Field(..., alias="rawBarcode")
    expiry_date: datetime
    quantity: int
    note: Optional[str] = None
    is_opened: Optional[bool] = False

    if field_validator is not None:

        @field_validator("expiry_date", mode="before")
        @classmethod
        def _coerce_expiry_date(cls, v):
            return _coerce_datetime(v)

    else:

        @validator("expiry_date", pre=True)  # type: ignore[misc]
        def _coerce_expiry_date(cls, v):  # pylint: disable=no-self-argument
            return _coerce_datetime(v)


class InboundValidateIn(BaseSchema):
    items: List[InboundItemIn]


class InboundCommitIn(BaseSchema):
    session_id: str
    user_id: int
    items: List[InboundItemIn]


class InboundCommitInstance(BaseSchema):
    instance_id: int
    item_id: int
    barcode: str
    expiry_date: datetime
    quantity: int


class InboundCommitOut(BaseSchema):
    session_id: str
    created_count: int
    instances: List[InboundCommitInstance]


class InboundHistorySummaryItem(BaseSchema):
    session_id: str
    user_id: int
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    line_count: int
    total_quantity: float
    last_created_at: Optional[datetime] = None


class InboundHistoryListOut(BaseSchema):
    total: int
    page: int
    size: int
    items: List[InboundHistorySummaryItem]


class InboundHistoryLine(BaseSchema):
    instance_id: int
    item_id: int
    item_name: Optional[str] = None
    unit: Optional[str] = None
    barcode_id: Optional[str] = None
    expires_at: Optional[datetime] = None
    remaining_value: float
    note: Optional[str] = None
    created_at: datetime


class InboundHistoryDetailOut(BaseSchema):
    session_id: str
    items: List[InboundHistoryLine]
