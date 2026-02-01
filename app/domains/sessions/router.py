from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from .schemas import SessionStartIn, SessionStartOut
from .service import start_session

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("/start", response_model=SessionStartOut)
def start(payload: SessionStartIn, db: Session = Depends(get_db)):
    row = start_session(db, user_id=payload.user_id, mode=payload.mode)
    return row
