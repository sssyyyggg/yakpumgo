import os
import redis

from fastapi import FastAPI
from app.api import api_router

app = FastAPI(
        title="Smart Fridge API",
        root_path="/backend",
        docs_url="/docs",
        openapi_url="/openapi.json",
    )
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
