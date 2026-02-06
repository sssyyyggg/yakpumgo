from datetime import datetime, timezone

from pydantic import BaseModel


def _dt_to_utc_iso(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()


# Support both Pydantic v2 and v1
try:
    from pydantic import ConfigDict  # pydantic v2

    class BaseSchema(BaseModel):
        model_config = ConfigDict(
            json_encoders={datetime: _dt_to_utc_iso},
        )

except Exception:
    # pydantic v1
    class BaseSchema(BaseModel):
        class Config:
            json_encoders = {datetime: _dt_to_utc_iso}
