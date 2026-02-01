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

def get_summary(db: Session, limit: int = 20):
    counts = repository.get_today_counts(db)
    recent = repository.get_today_recent(db, limit=limit)

    by_mode = {row["mode"]: row["cnt"] for row in counts}
    total = sum(by_mode.values())

    # date는 DB current_date 사용 (문자열로)
    # 여기선 파이썬에서 오늘을 만들지 말고, 단순하게 recent[0]의 날짜로 잡거나 그냥 repository로 뽑아도 되지만,
    # 구현 단순하게: DB current_date를 문자열로 한 번 더 받아오기
    # (쿼리 추가 없이 하려면 아래처럼 처리)
    date = str(recent[0]["started_at"].date()) if recent else None
    if date is None:
        # 오늘 세션이 아예 없으면 current_date를 그대로 문자열로
        date = "today"

    return {
        "date": date,
        "total": total,
        "by_mode": by_mode,
        "recent": list(recent),
    }