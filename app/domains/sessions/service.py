from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from fastapi import HTTPException
from sqlalchemy.orm import Session

from . import repository

KST = ZoneInfo("Asia/Seoul")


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


def _ensure_tz(dt: datetime | None, name: str) -> None:
    if dt is not None and dt.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail=f"{name} must include timezone offset",
        )


def get_history(db: Session, from_dt: datetime | None, to_dt: datetime | None, page: int, size: int):
    _ensure_tz(from_dt, "from")
    _ensure_tz(to_dt, "to")

    now = datetime.now(KST)

    if from_dt is None and to_dt is None:
        to_dt = now
        from_dt = now - timedelta(hours=24)
    elif from_dt is None and to_dt is not None:
        from_dt = to_dt - timedelta(hours=24)
    elif from_dt is not None and to_dt is None:
        to_dt = now

    offset = (page - 1) * size
    total = repository.get_history_total(db, from_dt=from_dt, to_dt=to_dt)
    items = repository.get_history_page(
        db,
        from_dt=from_dt,
        to_dt=to_dt,
        limit=size,
        offset=offset,
    )

    return {
        "total": total,
        "page": page,
        "size": size,
        "items": list(items),
    }
