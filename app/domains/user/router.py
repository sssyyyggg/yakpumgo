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


@router.get("/{user_id}", response_model=UserOut)
def read_user(user_id: int, db: Session = Depends(get_db)) -> UserOut:
    row = db.execute(
        text("SELECT user_name, role FROM users WHERE user_id = :user_id"),
        {"user_id": user_id},
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="User not found")
    user = UserOut(name=row[0], role=row[1])
    user_broker.publish(
        {
            "type": "USER_TAGGED",
            "user": {"id": user_id, "name": user.name, "role": user.role},
            "source": "EMBEDDED",
            "occurred_at": datetime.now().replace(microsecond=0).isoformat() + "Z",
        }
    )
    return user
