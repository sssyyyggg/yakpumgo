import os
from typing import Optional

import redis
from fastapi import Request, HTTPException


def _get_env_int(name: str, default: int) -> int:
    val = os.getenv(name)
    if not val:
        return default
    try:
        return int(val)
    except ValueError:
        return default


def _get_env_float(name: str, default: float) -> float:
    val = os.getenv(name)
    if not val:
        return default
    try:
        return float(val)
    except ValueError:
        return default


def create_redis() -> redis.Redis:
    host = os.getenv("REDIS_HOST", "localhost")
    port = _get_env_int("REDIS_PORT", 6379)

    db = _get_env_int("REDIS_DB", 0)
    password: Optional[str] = os.getenv("REDIS_PASSWORD") or None

    connect_timeout = _get_env_float("REDIS_CONNECT_TIMEOUT", 1.0)
    socket_timeout = _get_env_float("REDIS_SOCKET_TIMEOUT", 1.0)

    return redis.Redis(
        host=host,
        port=port,
        db=db,
        password=password,
        decode_responses=True,
        socket_connect_timeout=connect_timeout,
        socket_timeout=socket_timeout,
    )


def get_redis_dep(request: Request) -> redis.Redis:
    r = getattr(request.app.state, "redis", None)
    if r is None:
        raise HTTPException(status_code=503, detail="Redis is not available")
    return r


def close_redis(r: redis.Redis) -> None:
    try:
        r.close()
    except Exception:
        pass

    try:
        r.connection_pool.disconnect(inuse_connections=True)
    except Exception:
        try:
            r.connection_pool.disconnect()
        except Exception:
            pass
        
