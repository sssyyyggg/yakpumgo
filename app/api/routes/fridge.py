from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class DoorEvent(BaseModel):
    door_open: bool
    timestamp: str | None = None
    source: str | None = None


@router.post("/door")
def door_event(payload: DoorEvent) -> dict:
    state = "OPEN" if payload.door_open else "CLOSED"
    message = f"[FRIDGE] door={state}"
    if payload.timestamp:
        message += f" ts={payload.timestamp}"
    if payload.source:
        message += f" src={payload.source}"
    print(message)
    return {"received": True, "door_open": payload.door_open}
