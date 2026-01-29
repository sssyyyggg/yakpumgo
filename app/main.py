from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.domains.inventory.router import router as inventory_router
from app.domains.temperature.router import router as temperature_router
from app.domains.user.router import router as user_router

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

app.include_router(temperature_router)
app.include_router(inventory_router)
app.include_router(user_router)


class HealthOut(BaseModel):
    ok: bool


@app.get("/health", response_model=HealthOut)
def health() -> dict:
    return {"ok": True}
