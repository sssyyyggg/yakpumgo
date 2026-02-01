from datetime import datetime
from zoneinfo import ZoneInfo

from pydantic import BaseModel

KST = ZoneInfo("Asia/Seoul")


def _dt_to_kst_iso(dt: datetime) -> str:
    # DB timestamptz is usually tz-aware (UTC). If tz-naive, assume KST.
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=KST)
    return dt.astimezone(KST).isoformat()


# Support both Pydantic v2 and v1
try:
    from pydantic import ConfigDict  # pydantic v2

    class BaseSchema(BaseModel):
        model_config = ConfigDict(
            json_encoders={datetime: _dt_to_kst_iso},
        )

except Exception:
    # pydantic v1
    class BaseSchema(BaseModel):
        class Config:
            json_encoders = {datetime: _dt_to_kst_iso}
