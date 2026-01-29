from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureDeviceIn,
    TemperatureEventLatestOut,
    TemperatureLatestOut,
)
from app.domains.temperature.service import (
    create_action,
    get_latest_event,
    ingest_device_temperature,
    get_latest_temperature,
)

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


@router.post("/device", response_model=TemperatureLatestOut)
def inject_temperature_from_device(
    payload: TemperatureDeviceIn,
    request: Request,
    db: Session = Depends(get_db),
) -> TemperatureLatestOut:
    r = getattr(request.app.state, "redis", None)
    return ingest_device_temperature(db, payload, r)


@router.get("/latest", response_model=TemperatureLatestOut)
def read_latest_temperature(
    request: Request,
    db: Session = Depends(get_db),
) -> TemperatureLatestOut:
    r = getattr(request.app.state, "redis", None)
    return get_latest_temperature(db, r)
