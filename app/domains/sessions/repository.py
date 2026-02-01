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


def finish_session(db: Session, session_id: str, user_id: int):
    q = text(
        """
        UPDATE ypg_db_dev.sessions
        SET ended_at = now()
        WHERE session_id = :session_id
          AND ended_at IS NULL
          AND user_id = :user_id
        RETURNING session_id::text AS session_id,
                  user_id,
                  mode::text AS mode,
                  started_at,
                  ended_at
        """
    )
    return db.execute(
        q,
        {"session_id": session_id, "user_id": user_id},
    ).mappings().first()


def get_today_counts(db: Session):
    q = text(
        """
        SELECT mode::text AS mode, count(*)::int AS cnt
        FROM ypg_db_dev.sessions
        WHERE started_at::date = current_date
        GROUP BY mode
        """
    )
    return db.execute(q).mappings().all()


def get_today_recent(db: Session, limit: int = 20):
    q = text(
        """
        SELECT session_id::text AS session_id,
               user_id,
               mode::text AS mode,
               started_at,
               ended_at
        FROM ypg_db_dev.sessions
        WHERE started_at::date = current_date
        ORDER BY started_at DESC
        LIMIT :limit
        """
    )
    return db.execute(q, {"limit": limit}).mappings().all()