from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureEventLatestOut,
)
from app.domains.temperature.service import create_action, get_latest_event

router = APIRouter(prefix="/temperature", tags=["temperature"])


@router.get("/events/latest", response_model=TemperatureEventLatestOut)
def read_latest_event(db: Session = Depends(get_db)) -> TemperatureEventLatestOut:
    return get_latest_event(db)


@router.post(
    "/events/{event_id}/actions",
    response_model=TemperatureActionOut,
    status_code=status.HTTP_201_CREATED,
)
def add_action(
    event_id: int,
    payload: TemperatureActionCreateIn,
    db: Session = Depends(get_db),
) -> TemperatureActionOut:
    return create_action(db, event_id, payload)
