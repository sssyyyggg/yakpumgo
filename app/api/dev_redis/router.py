from typing import Optional

import redis
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.redis import get_redis

router = APIRouter(prefix="/dev/redis", tags=["Dev / Redis"])


class SetReq(BaseModel):
    key: str = Field(..., min_length=1)
    value: str
    ttl_seconds: Optional[int] = Field(
        default=None, ge=1, description="만료 시간(초). 없으면 영구 저장"
    )


class GetRes(BaseModel):
    key: str
    value: Optional[str]


class OkRes(BaseModel):
    ok: bool


@router.get("/ping")
def ping() -> dict:
    try:
        r = get_redis()
        return {"redis": bool(r.ping())}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Redis connection failed: {e}")


@router.post("/set", response_model=OkRes)
def set_value(req: SetReq) -> OkRes:
    try:
        r = get_redis()
        if req.ttl_seconds:
            r.setex(req.key, req.ttl_seconds, req.value)
        else:
            r.set(req.key, req.value)
        return OkRes(ok=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis SET failed: {e}")


@router.get("/get", response_model=GetRes)
def get_value(key: str) -> GetRes:
    try:
        r = get_redis()
        val = r.get(key)
        return GetRes(key=key, value=val)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis GET failed: {e}")


@router.delete("/del", response_model=OkRes)
def delete_key(key: str) -> OkRes:
    try:
        r = get_redis()
        deleted = r.delete(key)
        return OkRes(ok=deleted == 1)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis DEL failed: {e}")


@router.get("/ttl")
def ttl(key: str) -> dict:
    try:
        r = get_redis()
        return {"key": key, "ttl": r.ttl(key)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis TTL failed: {e}")


@router.get("/keys")
def keys(prefix: str = "") -> dict:
    try:
        r = get_redis()
        pattern = f"{prefix}*" if prefix else "*"
        return {"pattern": pattern, "keys": r.keys(pattern)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis KEYS failed: {e}")


@router.post("/flush", response_model=OkRes)
def flush() -> OkRes:
    try:
        r = get_redis()
        r.flushdb()
        return OkRes(ok=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Redis FLUSH failed: {e}")
