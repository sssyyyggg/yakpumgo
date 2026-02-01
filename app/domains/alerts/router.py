from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.core.db import get_db
from app.core.sse_broker import user_broker

from app.domains.alerts.schemas import (
    DeviceAlertStartIn,
    DeviceAlertStartOut,
    ActiveAlertsOut,
    UnresolvedCountOut,
)
from app.domains.alerts.service import (
    create_alert_event_start,
    get_unresolved_alerts,
    get_unresolved_count,
)

router = APIRouter(prefix="/alert", tags=["alert"])


@router.post("/device", response_model=DeviceAlertStartOut)
def alert_device_start(payload: DeviceAlertStartIn, db: Session = Depends(get_db)):
    try:
        res = create_alert_event_start(
            db=db,
            event_type=payload.event_type,
            start_log_id=payload.start_log_id,
        )

        user_broker.publish(
            {
                "type": "TEMP_ALERT_STARTED",
                "event_id": res["event_id"],
                "start_log_id": res["start_log_id"],
                "event_type": res["event_type"],
                "occurred_at": datetime.now(timezone.utc).isoformat(),
                "message": payload.message or "온도 이상 이벤트 발생",
            },
            persist_last=False,
        )

        return DeviceAlertStartOut(
            event_id=res["event_id"],
            start_log_id=res["start_log_id"],
            event_type=res["event_type"],
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("", response_model=ActiveAlertsOut)
def read_unresolved_alerts(db: Session = Depends(get_db)):
    try:
        res = get_unresolved_alerts(db)
        return ActiveAlertsOut(**res)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/unresolved-count", response_model=UnresolvedCountOut)
def read_unresolved_count(db: Session = Depends(get_db)):
    try:
        res = get_unresolved_count(db)
        return UnresolvedCountOut(**res)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
