from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import datetime

# 기존 함수들 유지...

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

FETCH_OUTBOUND_EXISTS_SQL = """
SELECT instance_id
FROM outbound_history
WHERE instance_id = ANY(:instance_ids);
"""

# ▼▼▼ [수정된 부분] ▼▼▼
# DB에는 'raw_barcode' 컬럼이 없고 'barcode_id'가 그 값을 가지고 있습니다.
FETCH_INVENTORY_BY_BARCODE_SQL = """
SELECT
    instance_id,
    item_id,
    barcode_id, -- DB에 실제 존재하는 컬럼
    expires_at,
    remaining_value,
    note
FROM inventory
WHERE barcode_id = ANY(:barcode_ids); -- 검색도 barcode_id로 수행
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

# ▼▼▼ [수정된 부분] ▼▼▼
def fetch_inventory_by_barcodes(db: Session, barcode_ids: list[str]) -> dict[str, dict]:
    if not barcode_ids:
        return {}
    
    # 쿼리 실행
    rows = db.execute(text(FETCH_INVENTORY_BY_BARCODE_SQL), {"barcode_ids": barcode_ids}).mappings().all()
    
    # DB에서 가져온 barcode_id를 키(Key)로 사용해서 딕셔너리를 만듭니다.
    # 서비스 로직에서는 이걸 'raw_barcode'라고 부르며 찾게 됩니다.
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
    disposal_reason: str | None = None,
    disposal_at=None,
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

# ... (나머지 조회용 함수들은 에러와 무관하므로 그대로 두셔도 됩니다) ...
def count_history_summary(db: Session, from_dt, to_dt, user_id: int | None, disposal_only: bool = False) -> int:
    disposal_filter = "AND h.disposal_reason IS NOT NULL" if disposal_only else ""
    q = text(
        f"""
        SELECT count(*)::int AS cnt
        FROM (
            SELECT s.session_id
            FROM outbound_history h
            JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
            WHERE h.created_at >= :from_dt
              AND h.created_at < :to_dt
              AND (:user_id IS NULL OR s.user_id = :user_id)
              {disposal_filter}
            GROUP BY s.session_id
        ) x;
        """
    )
    return db.execute(q, {"from_dt": from_dt, "to_dt": to_dt, "user_id": user_id}).scalar() or 0

def list_history_summary(db: Session, from_dt, to_dt, user_id: int | None, limit: int, offset: int, disposal_only: bool = False):
    disposal_filter = "AND h.disposal_reason IS NOT NULL" if disposal_only else ""
    q = text(
        f"""
        SELECT
            s.session_id::text AS session_id,
            s.user_id,
            s.started_at,
            s.ended_at,
            count(*)::int AS line_count,
            sum(h.remaining_value)::float AS total_quantity,
            max(h.created_at) AS last_created_at
        FROM outbound_history h
        JOIN ypg_db_dev.sessions s ON s.session_id = h.session_id
        WHERE h.created_at >= :from_dt
          AND h.created_at < :to_dt
          AND (:user_id IS NULL OR s.user_id = :user_id)
          {disposal_filter}
        GROUP BY s.session_id, s.user_id, s.started_at, s.ended_at
        ORDER BY last_created_at DESC
        LIMIT :limit
        OFFSET :offset;
        """
    )
    rows = db.execute(q, {"from_dt": from_dt, "to_dt": to_dt, "user_id": user_id, "limit": limit, "offset": offset}).mappings().all()
    return [dict(row) for row in rows]

def list_history_lines(db: Session, session_id: str, disposal_only: bool = False) -> list[dict]:
    disposal_filter = "AND h.disposal_reason IS NOT NULL" if disposal_only else ""
    q = text(
        f"""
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
          {disposal_filter}
        ORDER BY h.created_at ASC, h.instance_id ASC;
        """
    )
    rows = db.execute(q, {"session_id": session_id}).mappings().all()
    return [dict(row) for row in rows]


def fetch_inventory_by_instance_ids(db: Session, ids: list[int]) -> dict[int, dict]:
    if not ids:
        return {}

    stmt = text("""
        SELECT instance_id, item_id, barcode_id, expires_at, remaining_value, note
        FROM inventory
        WHERE instance_id = ANY(:ids)
    """)

    rows = db.execute(stmt, {"ids": ids}).mappings().all()
    return {int(r["instance_id"]): dict(r) for r in rows}