from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from .schemas import SessionStartIn, SessionStartOut, SessionFinishIn, SessionFinishOut, SessionHistoryOut
from .service import start_session, finish_session, get_history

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


@router.get("/history", response_model=SessionHistoryOut)
def history(
    from_dt: Optional[datetime] = Query(
        None,
        alias="from",
        description=(
            "조회 시작 시각 (ISO8601, timezone 포함 권장).\n"
            "- from/to 모두 미입력 시: 현재 시각 기준 최근 24시간 조회\n"
            "- from만 입력 시: from ~ 현재 시각 조회\n"
            "- to만 입력 시: (to 기준) 최근 24시간 조회\n"
            "- from/to 모두 입력 시: from ~ to 조회"
        ),
    ),
    to_dt: Optional[datetime] = Query(
        None,
        alias="to",
        description=(
            "조회 종료 시각 (ISO8601, timezone 포함 권장).\n"
            "- from/to 모두 미입력 시: 현재 시각 기준 최근 24시간 조회\n"
            "- from만 입력 시: from ~ 현재 시각 조회\n"
            "- to만 입력 시: (to 기준) 최근 24시간 조회\n"
            "- from/to 모두 입력 시: from ~ to 조회"
        ),
    ),
    page: int = Query(
        1,
        ge=1,
        description="페이지 번호 (1부터 시작).",
    ),
    size: int = Query(
        20,
        ge=1,
        le=100,
        description="페이지 크기 (기본 20, 최대 100).",
    ),
    db: Session = Depends(get_db),
):
    """
    세션 기록 기간 조회 API

    조회 규칙:
    1) from, to 모두 없는 경우
       - 현재 시각 기준 최근 24시간 조회 (now - 24h ~ now)

    2) from만 있는 경우
       - from ~ 현재 시각 조회

    3) to만 있는 경우
       - to 기준 최근 24시간 조회 (to - 24h ~ to)

    4) from, to 모두 있는 경우
       - from ~ to 조회

    시간 입력은 ISO8601 형식을 사용하며,
    timezone(Z 또는 +09:00 등) 포함을 권장합니다.
    """
    return get_history(db, from_dt=from_dt, to_dt=to_dt, page=page, size=size)
