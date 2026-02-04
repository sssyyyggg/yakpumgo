from sqlalchemy import text
from sqlalchemy.orm import Session

# 기존 SQL (ID로 조회) - 유지
FETCH_INVENTORY_SQL = """
SELECT
    instance_id,
    item_id,
    barcode_id,
    expires_at,
    remaining_value,
    note
FROM inventory
WHERE instance_id = ANY(:instance_ids);
"""

# 기존 SQL (출고 여부 확인) - 유지
FETCH_OUTBOUND_EXISTS_SQL = """
SELECT instance_id
FROM outbound_history
WHERE instance_id = ANY(:instance_ids);
"""

# ▼▼▼ [수정된 SQL] ▼▼▼
# raw_barcode 컬럼 대신 실제 DB 컬럼인 'barcode_id'를 사용하도록 변경
FETCH_INVENTORY_BY_BARCODE_SQL = """
SELECT
    instance_id,
    item_id,
    barcode_id,  -- DB에 실제 존재하는 컬럼
    expires_at,
    remaining_value,
    note
FROM inventory
WHERE barcode_id = ANY(:barcode_ids); -- 검색 조건도 barcode_id로 변경
"""

def fetch_inventory_by_ids(db: Session, instance_ids: list[int]) -> dict[int, dict]:
    if not instance_ids:
        return {}
    rows = db.execute(text(FETCH_INVENTORY_SQL), {"instance_ids": instance_ids}).mappings().all()
    return {row["instance_id"]: dict(row) for row in rows}

def fetch_outbound_instance_ids(db: Session, instance_ids: list[int]) -> set[int]:
    if not instance_ids:
        return set()
    rows = db.execute(text(FETCH_OUTBOUND_EXISTS_SQL), {"instance_ids": instance_ids}).all()
    return {row[0] for row in rows}

# ▼▼▼ [수정된 함수] ▼▼▼
def fetch_inventory_by_barcodes(db: Session, barcode_ids: list[str]) -> dict[str, dict]:
    if not barcode_ids:
        return {}
    
    rows = db.execute(text(FETCH_INVENTORY_BY_BARCODE_SQL), {"barcode_ids": barcode_ids}).mappings().all()
    
    # DB에서 가져온 'barcode_id'를 딕셔너리의 키(Key)로 사용
    # Service 로직에서는 이걸로 매칭하게 됨
    return {row["barcode_id"]: dict(row) for row in rows}

def decrement_inventory(db: Session, instance_id: int, quantity: float) -> dict | None:
    q = text(
        """
        UPDATE inventory
        SET remaining_value = remaining_value - :quantity
        WHERE instance_id = :instance_id
          AND remaining_value >= :quantity
        RETURNING
            instance_id,
            item_id,
            barcode_id,
            expires_at,
            remaining_value,
            note;
        """
    )
    row = db.execute(q, {"instance_id": instance_id, "quantity": quantity}).mappings().first()
    return dict(row) if row else None

def delete_inventory(db: Session, instance_id: int) -> None:
    q = text(
        """
        DELETE FROM inventory
        WHERE instance_id = :instance_id
          AND remaining_value <= 0;
        """
    )
    db.execute(q, {"instance_id": instance_id})

def insert_outbound_history(
    db: Session,
    instance_id: int,
    session_id: str,
    item_id: int,
    barcode_id: str | None,
    expires_at,
    quantity: float,
    note: str | None,
    disposal_reason: str,
    disposal_at,
):
    q = text(
        """
        INSERT INTO outbound_history (
            instance_id,
            session_id,
            item_id,
            created_at,
            barcode_id,
            expires_at,
            remaining_value,
            note,
            disposal_reason,
            disposal_at
        )
        VALUES (
            :instance_id,
            :session_id,
            :item_id,
            now(),
            :barcode_id,
            :expires_at,
            :quantity,
            :note,
            :disposal_reason,
            :disposal_at
        );
        """
    )
    db.execute(
        q,
        {
            "instance_id": instance_id,
            "session_id": session_id,
            "item_id": item_id,
            "barcode_id": barcode_id,
            "expires_at": expires_at,
            "quantity": quantity,
            "note": note,
            "disposal_reason": disposal_reason,
            "disposal_at": disposal_at,
        },
    )

def count_history_summary(db: Session, from_dt, to_dt, user_id: int | None) -> int:
    q = text(
        """
        SELECT count(*)::int AS cnt
        FROM (
            SELECT s.session_id
            FROM outbound_history h
            JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
            WHERE h.disposal_reason IS NOT NULL
              AND h.disposal_at >= :from_dt
              AND h.disposal_at < :to_dt
              AND (:user_id IS NULL OR s.user_id = :user_id)
            GROUP BY s.session_id
        ) x;
        """
    )
    return db.execute(q, {"from_dt": from_dt, "to_dt": to_dt, "user_id": user_id}).scalar() or 0

def list_history_summary(db: Session, from_dt, to_dt, user_id: int | None, limit: int, offset: int):
    q = text(
        """
        SELECT
            s.session_id::text AS session_id,
            s.user_id,
            s.started_at,
            s.ended_at,
            count(*)::int AS line_count,
            sum(h.remaining_value)::float AS total_quantity,
            max(h.disposal_at) AS last_disposal_at
        FROM outbound_history h
        JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
        WHERE h.disposal_reason IS NOT NULL
          AND h.disposal_at >= :from_dt
          AND h.disposal_at < :to_dt
          AND (:user_id IS NULL OR s.user_id = :user_id)
        GROUP BY s.session_id, s.user_id, s.started_at, s.ended_at
        ORDER BY last_disposal_at DESC
        LIMIT :limit
        OFFSET :offset;
        """
    )
    rows = db.execute(q, {"from_dt": from_dt, "to_dt": to_dt, "user_id": user_id, "limit": limit, "offset": offset}).mappings().all()
    return [dict(row) for row in rows]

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
            h.created_at,
            h.disposal_reason,
            h.disposal_at
        FROM outbound_history h
        LEFT JOIN item_master m ON h.item_id = m.item_id
        WHERE h.session_id = :session_id
          AND h.disposal_reason IS NOT NULL
        ORDER BY h.disposal_at ASC, h.instance_id ASC;
        """
    )
    rows = db.execute(q, {"session_id": session_id}).mappings().all()
    return [dict(row) for row in rows]