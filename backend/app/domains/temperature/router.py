from fastapi import APIRouter, Depends, Request, status, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.sse_broker import user_broker
from app.domains.temperature.schemas import (
    TemperatureActionCreateIn,
    TemperatureActionOut,
    TemperatureDeviceIn,
    TemperatureEventLatestOut,
    TemperatureLatestOut,
    TemperatureTrendOut,
    TemperatureEventsUiOut,
    TemperatureEventDetailOut,
    RangeType,
)
from app.domains.temperature.service import (
    create_action,
    get_latest_event,
    ingest_device_temperature,
    get_latest_temperature,
    get_temperature_trend,
    get_temperature_events_ui,
    get_temperature_event_detail,
)

router = APIRouter(prefix="/temperature", tags=["temperature"])


@router.get("/events/latest", response_model=TemperatureEventLatestOut)
def read_latest_event(db: Session = Depends(get_db)) -> TemperatureEventLatestOut:
    return get_latest_event(db)


@router.get("/events/{event_id}", response_model=TemperatureEventDetailOut)
def read_event_detail(event_id: int, db: Session = Depends(get_db)) -> TemperatureEventDetailOut:
    return get_temperature_event_detail(db, event_id)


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
    return create_action(db, event_id, payload, broker=user_broker)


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


@router.get("/trend", response_model=TemperatureTrendOut)
def temperature_trend(
    range: RangeType = Query("24h"),
    db: Session = Depends(get_db),
):
    try:
        res = get_temperature_trend(db, range=range)
        return TemperatureTrendOut(**res)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/events", response_model=TemperatureEventsUiOut)
def temperature_events(
    range: RangeType = Query("24h"),
    db: Session = Depends(get_db),
):
    try:
        res = get_temperature_events_ui(db, range=range)
        return TemperatureEventsUiOut(**res)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
