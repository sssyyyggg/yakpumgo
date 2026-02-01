from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


def fetch_user_by_id(db: Session, user_id: int) -> dict | None:
    row = db.execute(
        text(
            """
            SELECT user_name::text AS user_name,
                   role::text      AS role
            FROM users
            WHERE user_id = :user_id
            """
        ),
        {"user_id": user_id},
    ).mappings().first()
    return dict(row) if row else None


def fetch_active_session_with_user(db: Session) -> dict | None:
    """
    ended_at IS NULL 인 세션 1건(최신) + 세션 소유 사용자 정보 조회
    """
    row = db.execute(
        text(
            """
            SELECT
                s.session_id::text AS session_id,
                s.mode::text       AS mode,
                s.started_at       AS started_at,
                u.user_id::int     AS user_id,
                u.user_name::text  AS user_name,
                u.role::text       AS role
            FROM sessions s
            JOIN users u ON u.user_id = s.user_id
            WHERE s.ended_at IS NULL
            ORDER BY s.started_at DESC
            LIMIT 1
            """
        )
    ).mappings().first()
    return dict(row) if row else None


def fetch_current_responsible_with_user(db: Session) -> dict | None:
    """
    ended_at IS NULL 인 현재 책임자 1건(최신) + 사용자 정보 조회
    """
    row = db.execute(
        text(
            """
            SELECT
                fr.responsibility_id::int AS responsibility_id,
                fr.started_at             AS started_at,
                fr.created_at             AS created_at,
                fr.summary::text          AS summary,
                fr.memo::text             AS memo,
                u.user_id::int            AS user_id,
                u.user_name::text         AS user_name,
                u.role::text              AS role
            FROM fridge_responsibility fr
            JOIN users u ON u.user_id = fr.user_id
            WHERE fr.ended_at IS NULL
            ORDER BY fr.started_at DESC
            LIMIT 1
            """
        )
    ).mappings().first()
    return dict(row) if row else None
