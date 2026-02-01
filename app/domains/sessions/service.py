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
