from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.sse_broker import user_broker

from app.domains.user.schemas import (
    UserOut,
    TagEventIn,
    UnTagEventIn,
    UserStateOut,
    UserResponsibleOut,
)
from app.domains.user.service import (
    get_user,
    get_user_state,
    get_current_responsible,
)

router = APIRouter(prefix="/user", tags=["user"])


@router.get("/state", response_model=UserStateOut)
def read_user_state(db: Session = Depends(get_db)) -> UserStateOut:
    """
    현재 세션 점유 상태 조회
    - ended_at IS NULL 인 세션이 있으면 점유중
    - 여기서는 SSE 발행 금지
    """
    return get_user_state(db)


@router.get("/responsible", response_model=UserResponsibleOut)
def read_current_responsible(db: Session = Depends(get_db)) -> UserResponsibleOut:
    """
    현재 책임자 조회 (fridge_responsibility ended_at IS NULL)
    - 여기서는 SSE 발행 금지
    """
    return get_current_responsible(db)


@router.get("/{user_id}", response_model=UserOut)
def read_user(user_id: int, db: Session = Depends(get_db)) -> UserOut:
    """
    조회는 조회만 한다.
    - 여기서는 SSE 발행을 절대 하지 않는다.
    """
    return get_user(db, user_id=user_id)


@router.post("/tag", response_model=UserOut)
def tag_user(payload: TagEventIn, db: Session = Depends(get_db)) -> UserOut:
    """
    '카드 태깅'이라는 행동(이벤트)은 여기서만 발생한다.
    - 임베디드는 카드 태깅 시에만 POST /user/tag 를 호출해야 한다.
    """
    # 사용자 확인(없으면 404)
    user = get_user(db, user_id=payload.user_id)

    # 오직 태깅 이벤트에서만 SSE 발행
    user_broker.publish(
        {
            "type": "USER_TAGGED",
            "user": {"id": payload.user_id, "name": user.name, "role": user.role},
            "source": "EMBEDDED",
            "occurred_at": datetime.utcnow().replace(microsecond=0).isoformat() + "Z",
        },
        persist_last=False,
    )
    return user


@router.post("/untag", status_code=204)
def untag_user(payload: UnTagEventIn):
    """
    '태깅 해제' 이벤트
    - 프론트에서 태깅 해제 버튼 누르면 이 API를 호출하도록 한다.
    """
    user_broker.publish(
        {
            "type": "USER_UNTAGGED",
            "user": {"id": payload.user_id},
            "source": "WEB",
            "occurred_at": datetime.utcnow().replace(microsecond=0).isoformat() + "Z",
        },
        persist_last=False,
    )
    return
