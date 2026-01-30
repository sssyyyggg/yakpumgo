from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import datetime

from app.core.db import get_db
from app.core.sse_broker import user_broker

router = APIRouter(prefix="/user", tags=["user"])


class UserOut(BaseModel):
    name: str
    role: str


class TagEventIn(BaseModel):
    user_id: int

class UnTagEventIn(BaseModel):
    user_id: int


@router.get("/{user_id}", response_model=UserOut)
def read_user(user_id: int, db: Session = Depends(get_db)) -> UserOut:
    """
    조회는 조회만 한다.
    - 여기서는 SSE 발행을 절대 하지 않는다.
    """
    row = db.execute(
        text("SELECT user_name, role FROM users WHERE user_id = :user_id"),
        {"user_id": user_id},
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="User not found")
    return UserOut(name=row[0], role=row[1])


@router.post("/tag", response_model=UserOut)
def tag_user(payload: TagEventIn, db: Session = Depends(get_db)):
    """
    '카드 태깅'이라는 행동(이벤트)은 여기서만 발생한다.
    - 임베디드는 카드 태깅 시에만 POST /user/tag 를 호출해야 한다.
    """
    row = db.execute(
        text("SELECT user_name, role FROM users WHERE user_id = :user_id"),
        {"user_id": payload.user_id},
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="User not found")

    user = UserOut(name=row[0], role=row[1])

    # 오직 태깅 이벤트에서만 SSE 발행
    user_broker.publish(
        {
            "type": "USER_TAGGED",
            "user": {"id": payload.user_id, "name": user.name, "role": user.role},
            "source": "EMBEDDED",
            "occurred_at": datetime.now().replace(microsecond=0).isoformat() + "Z",
        }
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
            "occurred_at": datetime.now().replace(microsecond=0).isoformat() + "Z",
        }
    )
    # USER_UNTAGGED 이벤트를 발행한 후, 마지막 이벤트를 초기화하여
    # 재접속 시 원치 않는 이벤트가 수신되는 것을 방지한다.
    user_broker.clear_last_event()
    return

