import os
import redis

from fastapi import FastAPI
from app.api import api_router

app = FastAPI(title="Smart Fridge API")
app.include_router(api_router)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/redis/ping")
def redis_ping() -> dict:
    r = redis.Redis(
        host=os.getenv("REDIS_HOST"),
        port=int(os.getenv("REDIS_PORT", "6379")),
        decode_responses=True,
    )
    return {"redis": r.ping()}
