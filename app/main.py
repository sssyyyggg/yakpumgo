from fastapi import FastAPI

from app.api import api_router

app = FastAPI(title="Smart Fridge API")
app.include_router(api_router)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
