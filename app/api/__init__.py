from fastapi import APIRouter

from app.api.routes import fridge

api_router = APIRouter()
api_router.include_router(fridge.router, prefix="/fridge", tags=["fridge"])
