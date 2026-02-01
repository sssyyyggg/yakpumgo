from __future__ import annotations

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.user import repository
from app.domains.user.schemas import (
    UserOut,
    UserMini,
    SessionMini,
    UserStateOut,
    ResponsibleMini,
    UserResponsibleOut,
)


def get_user(db: Session, user_id: int) -> UserOut:
    row = repository.fetch_user_by_id(db, user_id=user_id)
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return UserOut(name=row["user_name"], role=row["role"])


def get_user_state(db: Session) -> UserStateOut:
    row = repository.fetch_active_session_with_user(db)
    if not row:
        return UserStateOut(is_occupied=False, session=None)

    return UserStateOut(
        is_occupied=True,
        session=SessionMini(
            session_id=row["session_id"],
            mode=row["mode"],
            started_at=row["started_at"],
            user=UserMini(
                user_id=row["user_id"],
                user_name=row["user_name"],
                role=row["role"],
            ),
        ),
    )


def get_current_responsible(db: Session) -> UserResponsibleOut:
    row = repository.fetch_current_responsible_with_user(db)
    if not row:
        return UserResponsibleOut(has_responsible=False, responsible=None)

    return UserResponsibleOut(
        has_responsible=True,
        responsible=ResponsibleMini(
            responsibility_id=row["responsibility_id"],
            started_at=row["started_at"],
            created_at=row["created_at"],
            summary=row["summary"],
            memo=row.get("memo"),
            user=UserMini(
                user_id=row["user_id"],
                user_name=row["user_name"],
                role=row["role"],
            ),
        ),
    )
