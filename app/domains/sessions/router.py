from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from .schemas import SessionStartIn, SessionStartOut, SessionFinishIn, SessionFinishOut, SessionSummaryOut
from .service import start_session, finish_session, get_summary

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("/start", response_model=SessionStartOut)
def start(payload: SessionStartIn, db: Session = Depends(get_db)):
    """세션 시작
    - 세션은 오직 하나만 활성화 될 수 있다. (db 레벨에서 강제함)
    - 이미 활성화된 세션이 있을 경우, 409 Conflict 에러를 반환한다.
    """
    row = start_session(db, user_id=payload.user_id, mode=payload.mode)
    return row


@router.patch("/{session_id}/finish", response_model=SessionFinishOut)
def finish(session_id: str, payload: SessionFinishIn, db: Session = Depends(get_db)):
    """세션 강제 종료
    - 세션 종료는 사용자가 직접 하지 않고, 업무 종료 api 단에서 이루어 지지만, 비정상 종료 케이스를 대비해 별도의 종료 api 를 둔다.
    """
    return finish_session(db, session_id=session_id, user_id=payload.user_id)


@router.get("/summary", response_model=SessionSummaryOut)
def summary(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_summary(db, limit=limit)