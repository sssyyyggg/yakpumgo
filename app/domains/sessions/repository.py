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


def get_session_by_id(db: Session, session_id: str):
    q = text(
        """
        SELECT session_id::text AS session_id,
               user_id,
               started_at,
               ended_at
        FROM ypg_db_dev.sessions
        WHERE session_id = :session_id
        """
    )
    return db.execute(q, {"session_id": session_id}).mappings().first()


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


def get_history_total(db: Session, from_dt, to_dt) -> int:
    q = text(
        """
        SELECT count(*)::int AS cnt
        FROM ypg_db_dev.sessions
        WHERE started_at >= :from_dt
          AND started_at < :to_dt
        """
    )
    return db.execute(q, {"from_dt": from_dt, "to_dt": to_dt}).scalar() or 0


def get_history_page(db: Session, from_dt, to_dt, limit: int, offset: int):
    q = text(
        """
        SELECT session_id::text AS session_id,
               user_id,
               mode::text AS mode,
               started_at,
               ended_at
        FROM ypg_db_dev.sessions
        WHERE started_at >= :from_dt
          AND started_at < :to_dt
        ORDER BY started_at DESC
        LIMIT :limit
        OFFSET :offset
        """
    )
    return db.execute(
        q,
        {"from_dt": from_dt, "to_dt": to_dt, "limit": limit, "offset": offset},
    ).mappings().all()
