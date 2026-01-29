from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.db import get_db

router = APIRouter(prefix="/user", tags=["user"])


class UserOut(BaseModel):
    name: str
    role: str


@router.get("/{user_id}", response_model=UserOut)
def read_user(user_id: int, db: Session = Depends(get_db)) -> UserOut:
    row = db.execute(
        text("SELECT user_name, role FROM users WHERE user_id = :user_id"),
        {"user_id": user_id},
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="User not found")
    return UserOut(name=row[0], role=row[1])
