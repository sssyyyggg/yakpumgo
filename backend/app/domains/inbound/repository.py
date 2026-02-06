from sqlalchemy import text
from sqlalchemy.orm import Session


FETCH_ITEMS_SQL = """
SELECT
    item_id,
    gtin,
    item_name,
    unit,
    is_controlled
FROM item_master
WHERE gtin = ANY(:barcodes);
"""


def fetch_items_by_barcodes(db: Session, barcodes: list[str]) -> dict[str, dict]:
    if not barcodes:
        return {}
    rows = db.execute(text(FETCH_ITEMS_SQL), {"barcodes": barcodes}).mappings().all()
    return {row["gtin"]: dict(row) for row in rows}


def insert_inbound_history(
    db: Session,
    session_id: str,
    item_id: int,
    barcode_id: str,
    expires_at,
    remaining_value: float,
    note: str | None,
):
    q = text(
        """
        INSERT INTO inbound_history (
            session_id,
            item_id,
            created_at,
            barcode_id,
            expires_at,
            remaining_value,
            note
        )
        VALUES (
            :session_id,
            :item_id,
            now(),
            :barcode_id,
            :expires_at,
            :remaining_value,
            :note
        )
        RETURNING instance_id;
        """
    )
    row = db.execute(
        q,
        {
            "session_id": session_id,
            "item_id": item_id,
            "barcode_id": barcode_id,
            "expires_at": expires_at,
            "remaining_value": remaining_value,
            "note": note,
        },
    ).first()
    return row[0] if row else None


def insert_inventory(
    db: Session,
    instance_id: int,
    item_id: int,
    barcode_id: str,
    expires_at,
    remaining_value: float,
    note: str | None,
    is_opened: bool,  # is_opened 파라미터 추가
):
    q = text(
        """
        INSERT INTO inventory (
            instance_id,
            item_id,
            barcode_id,
            expires_at,
            is_opened,
            opened_at,
            remaining_value,
            note
        )
        VALUES (
            :instance_id,
            :item_id,
            :barcode_id,
            :expires_at,
            :is_opened,
            -- is_opened가 true이면 현재시간(now), 아니면 NULL을 저장
            CASE WHEN :is_opened THEN now() ELSE NULL END,
            :remaining_value,
            :note
        );
        """
    )
    db.execute(
        q,
        {
            "instance_id": instance_id,
            "item_id": item_id,
            "barcode_id": barcode_id,
            "expires_at": expires_at,
            "remaining_value": remaining_value,
            "note": note,
            "is_opened": is_opened,  # 쿼리에 is_opened 값 전달
        },
    )


def list_history_summary(
    db: Session,
    from_dt,
    to_dt,
    user_id: int | None,
    limit: int,
    offset: int,
):
    q = text(
        """
        SELECT
            s.session_id::text AS session_id,
            s.user_id,
            s.started_at,
            s.ended_at,
            count(*)::int AS line_count,
            sum(h.remaining_value)::float AS total_quantity,
            max(h.created_at) AS last_created_at
        FROM inbound_history h
        JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
        WHERE h.created_at >= :from_dt
          AND h.created_at < :to_dt
          AND (:user_id IS NULL OR s.user_id = :user_id)
        GROUP BY s.session_id, s.user_id, s.started_at, s.ended_at
        ORDER BY last_created_at DESC
        LIMIT :limit
        OFFSET :offset;
        """
    )
    rows = db.execute(
        q,
        {
            "from_dt": from_dt,
            "to_dt": to_dt,
            "user_id": user_id,
            "limit": limit,
            "offset": offset,
        },
    ).mappings().all()
    return [dict(row) for row in rows]


def count_history_summary(db: Session, from_dt, to_dt, user_id: int | None) -> int:
    q = text(
        """
        SELECT count(*)::int AS cnt
        FROM (
            SELECT s.session_id
            FROM inbound_history h
            JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
            WHERE h.created_at >= :from_dt
              AND h.created_at < :to_dt
              AND (:user_id IS NULL OR s.user_id = :user_id)
            GROUP BY s.session_id
        ) x;
        """
    )
    return db.execute(
        q,
        {"from_dt": from_dt, "to_dt": to_dt, "user_id": user_id},
    ).scalar() or 0


def list_history_lines(db: Session, session_id: str) -> list[dict]:
    q = text(
        """
        SELECT
            h.instance_id,
            h.item_id,
            m.item_name,
            m.unit,
            h.barcode_id,
            h.expires_at,
            h.remaining_value,
            h.note,
            h.created_at
        FROM inbound_history h
        LEFT JOIN item_master m ON h.item_id = m.item_id
        WHERE h.session_id = :session_id
        ORDER BY h.created_at ASC, h.instance_id ASC;
        """
    )
    rows = db.execute(q, {"session_id": session_id}).mappings().all()
    return [dict(row) for row in rows]

def fetch_paos_hours_by_item_id(db: Session, item_id: int) -> int | None:
    q = text(
        """
        SELECT paos_hours
        FROM item_master
        WHERE item_id = :item_id
        """
    )
    row = db.execute(q, {"item_id": item_id}).scalar_one_or_none()
    return int(row) if row else None