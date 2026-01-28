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
