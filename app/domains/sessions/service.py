from sqlalchemy.orm import Session
from fastapi import HTTPException

from . import repository


def start_session(db: Session, user_id: int, mode: str):
    active = repository.get_active_session(db)
    if active:
        active_dict = dict(active)
        # datetime -> ISO string
        if active_dict.get("started_at") is not None:
            active_dict["started_at"] = active_dict["started_at"].isoformat()

        raise HTTPException(
            status_code=409,
            detail={
                "code": "ACTIVE_SESSION_EXISTS",
                "active_session": active_dict,
            },
        )

    row = repository.create_session(db, user_id=user_id, mode=mode)
    db.commit()
    return row


def finish_session(db: Session, session_id: str, user_id: int):
    row = repository.finish_session(db, session_id=session_id, user_id=user_id)
    if row is None:
        # 케이스: 세션 없음 / 이미 종료됨 / user_id 불일치
        raise HTTPException(
            status_code=404,
            detail={"code": "SESSION_NOT_FOUND_OR_NOT_ACTIVE"},
        )
    db.commit()
    return row