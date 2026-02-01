from sqlalchemy import text
from sqlalchemy.orm import Session


def get_active_session(db: Session):
    q = text(
        """
        SELECT session_id::text AS session_id,
               user_id,
               mode::text AS mode,
               started_at
        FROM ypg_db_dev.sessions
        WHERE ended_at IS NULL
        LIMIT 1
        """
    )
    return db.execute(q).mappings().first()


def create_session(db: Session, user_id: int, mode: str):
    q = text(
        """
        INSERT INTO ypg_db_dev.sessions (user_id, mode, started_at)
        VALUES (:user_id, :mode, now())
        RETURNING session_id::text AS session_id,
                  user_id,
                  mode::text AS mode,
                  started_at
        """
    )
    row = db.execute(
        q,
        {"user_id": user_id, "mode": mode},
    ).mappings().first()
    return row
