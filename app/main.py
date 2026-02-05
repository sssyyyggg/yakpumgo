from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.core.redis import close_redis, create_redis
from app.domains.inventory.router import router as inventory_router
from app.domains.temperature.router import router as temperature_router
from app.domains.dev_redis.router import router as redis_router
from app.domains.user.router import router as user_router
from app.domains.alerts.router import router as alert_router
from app.domains.sessions.router import router as sessions_router
from app.domains.logs.router import router as logs_router
from app.domains.handover.router import router as handover_router
from app.domains.inbound.router import router as inbound_router
from app.domains.outbound.router import router as outbound_router
from app.domains.discard.router import router as discard_router
from app.domains.medi.router import router as medi_router
from app.domains.admin.router import (
    logs_router as admin_logs_router,
    policies_router,
)
from app.domains.report.router import router as reports_router
from app.api.routes import (sse, stt)

app = FastAPI(
    title="Smart Fridge API",
    root_path="/backend",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sse.router)
app.include_router(stt.router)

@app.on_event("startup")
def on_startup() -> None:
    r = create_redis()
    try:
        r.ping()
        app.state.redis = r
    except Exception as e:
        app.state.redis = None



@app.on_event("shutdown")
def on_shutdown() -> None:
    r = getattr(app.state, "redis", None)
    if r is not None:
        close_redis(r)


app.include_router(temperature_router)
app.include_router(inventory_router)
app.include_router(redis_router)
app.include_router(user_router)
app.include_router(alert_router)
app.include_router(sessions_router)
app.include_router(logs_router)
app.include_router(handover_router)
app.include_router(inbound_router)
app.include_router(outbound_router)
app.include_router(discard_router)
app.include_router(medi_router)
app.include_router(admin_logs_router)
app.include_router(policies_router)
app.include_router(reports_router)

class HealthOut(BaseModel):
    ok: bool
    redis: bool


@app.get("/health", response_model=HealthOut)
def health() -> dict:
    r = getattr(app.state, "redis", None)
    redis_ok = False

    if r is not None:
        try:
            redis_ok = bool(r.ping())
        except Exception:
            redis_ok = False

    return {"ok": True, "redis": redis_ok}
