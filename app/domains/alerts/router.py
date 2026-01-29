from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.alerts.schemas import DeviceAlertStartIn, DeviceAlertStartOut
from app.domains.alerts.service import create_alert_event_start

router = APIRouter(prefix="/alert", tags=["alert"])

@router.post("/device", response_model=DeviceAlertStartOut)
def alert_device_start(payload: DeviceAlertStartIn, db: Session = Depends(get_db)):
    try:
        res = create_alert_event_start(
            db=db,
            event_type=payload.event_type,
            start_log_id=payload.start_log_id,
        )
        return DeviceAlertStartOut(
            event_id=res["event_id"],
            start_log_id=res["start_log_id"],
            event_type=res["event_type"],
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
