from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


EXISTS_SQL = "SELECT 1 FROM inventory WHERE instance_id = :instance_id"


def inventory_exists(db: Session, instance_id: int) -> bool:
    return db.execute(text(EXISTS_SQL), {"instance_id": instance_id}).first() is not None


def update_inventory(db: Session, instance_id: int, updates: dict) -> dict | None:
    set_clauses = []
    params = {"instance_id": instance_id}

    for k, v in updates.items():
        set_clauses.append(f"{k} = :{k}")
        params[k] = v

    if not set_clauses:
        return None

    sql = f"""
    WITH updated AS (
        UPDATE inventory
        SET {", ".join(set_clauses)}
        WHERE instance_id = :instance_id
        RETURNING
            instance_id,
            item_id,
            remaining_value,
            expires_at,
            is_opened,
            opened_at,
            barcode_id,
            note
    )
    SELECT
        u.*,
        m.item_name,
        m.unit,
        m.is_controlled,
        m.method
    FROM updated u
    JOIN item_master m ON u.item_id = m.item_id
    """

    row = db.execute(text(sql), params).mappings().first()
    return dict(row) if row else None


INBOUND_SQL = """
SELECT
    created_at,
    session_id,
    barcode_id,
    expires_at,
    remaining_value,
    note
FROM inbound_history
WHERE instance_id = :instance_id
ORDER BY created_at ASC
LIMIT 1
"""

OUTBOUND_SQL = """
SELECT
    created_at,
    session_id,
    remaining_value,
    note,
    disposal_reason,
    disposal_at
FROM outbound_history
WHERE instance_id = :instance_id
ORDER BY created_at ASC
"""


def fetch_inbound(db: Session, instance_id: int) -> dict | None:
    row = db.execute(text(INBOUND_SQL), {"instance_id": instance_id}).mappings().first()
    return dict(row) if row else None


def fetch_outbound(db: Session, instance_id: int) -> list[dict]:
    rows = db.execute(text(OUTBOUND_SQL), {"instance_id": instance_id}).mappings().all()
    return [dict(r) for r in rows]


def list_inventory_items(
    db: Session,
    *,
    q: str | None,
    disposal_pending: bool | None,
    narcotic: bool | None,
    opened: bool | None,
    page: int,
    size: int,
):
    where = ["1=1"]
    params = {"limit": size, "offset": page * size}

    if q:
        where.append("(m.item_name ILIKE :q OR i.barcode_id ILIKE :q)")
        params["q"] = f"%{q}%"

    if narcotic is not None:
        where.append("m.is_controlled = :narcotic")
        params["narcotic"] = narcotic

    if opened is not None:
        where.append("i.is_opened = :opened")
        params["opened"] = opened

    queue_cond = """
    (
      i.expires_at IS NOT NULL
      AND i.expires_at < now()
      AND NOT EXISTS (
        SELECT 1 FROM outbound_history oh
        WHERE oh.instance_id = i.instance_id
          AND oh.disposal_at IS NOT NULL
      )
    )
    """

    if disposal_pending is not None:
        where.append(queue_cond if disposal_pending else f"NOT {queue_cond}")

    where_sql = " AND ".join(where)

    total = db.execute(
        text(f"""
        SELECT COUNT(*)::int AS total
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE {where_sql}
        """),
        params,
    ).scalar() or 0

    rows = db.execute(
        text(f"""
        SELECT
            i.instance_id,
            i.item_id,
            m.item_name,
            m.unit,
            i.remaining_value,
            i.expires_at,
            i.is_opened,
            i.opened_at,
            i.barcode_id,
            i.note,
            m.is_controlled,
            m.method,

            (i.expires_at IS NOT NULL AND i.expires_at < now()) AS is_expired,
            {queue_cond} AS is_disposal_pending

        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE {where_sql}
        ORDER BY i.expires_at ASC NULLS LAST, i.instance_id DESC
        LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    return total, [dict(r) for r in rows]


def fetch_item_detail(db: Session, item_id: int):
    item = db.execute(
        text("""
        SELECT
            item_id,
            item_name,
            unit,
            capacity,
            is_controlled,
            method,
            gtin,
            paos_hours
        FROM item_master
        WHERE item_id = :item_id
        """),
        {"item_id": item_id},
    ).mappings().first()

    if not item:
        return None

    instances = db.execute(
        text("""
        SELECT
            i.instance_id,
            i.item_id,
            m.item_name,
            m.unit,
            i.remaining_value,
            i.expires_at,
            i.is_opened,
            i.opened_at,
            i.barcode_id,
            i.note,
            m.is_controlled,
            m.method
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE i.item_id = :item_id
        ORDER BY i.expires_at ASC NULLS LAST, i.instance_id DESC
        """),
        {"item_id": item_id},
    ).mappings().all()

    return dict(item), [dict(r) for r in instances]


def fetch_instance_detail(db: Session, instance_id: int) -> dict | None:
    queue_cond = """
    (
      i.expires_at IS NOT NULL
      AND i.expires_at < now()
      AND NOT EXISTS (
        SELECT 1 FROM outbound_history oh
        WHERE oh.instance_id = i.instance_id
          AND oh.disposal_at IS NOT NULL
      )
    )
    """
    row = db.execute(
        text(f"""
        SELECT
            i.instance_id,
            i.item_id,
            m.item_name,
            m.unit,
            i.remaining_value,
            i.expires_at,
            i.is_opened,
            i.opened_at,
            i.barcode_id,
            i.note,
            m.is_controlled,
            m.method,
            (i.expires_at IS NOT NULL AND i.expires_at < now()) AS is_expired,
            {queue_cond} AS is_disposal_pending
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE i.instance_id = :instance_id
        LIMIT 1
        """),
        {"instance_id": instance_id},
    ).mappings().first()
    return dict(row) if row else None


def fetch_instances_for_stocktake(db: Session, instance_ids: list[int]) -> list[dict]:
    if not instance_ids:
        return []
    rows = db.execute(
        text("""
        SELECT
            i.instance_id,
            i.item_id,
            m.capacity
        FROM inventory i
        JOIN item_master m ON m.item_id = i.item_id
        WHERE i.instance_id = ANY(CAST(:ids AS bigint[]))
        """),
        {"ids": instance_ids},
    ).mappings().all()
    return [dict(r) for r in rows]


def count_inventory_by_item_ids(db: Session, item_ids: list[int]) -> dict[int, int]:
    if not item_ids:
        return {}
    rows = db.execute(
        text("""
        SELECT item_id::int AS item_id, COUNT(*)::int AS cnt
        FROM inventory
        WHERE item_id = ANY(CAST(:item_ids AS bigint[]))
        GROUP BY item_id
        """),
        {"item_ids": item_ids},
    ).mappings().all()
    return {int(r["item_id"]): int(r["cnt"]) for r in rows}


def bulk_update_remaining_values(db: Session, updates: list[dict]):
    """
    updates = [{"instance_id": 1, "remaining_value": 10.0}, ...]
    """
    if not updates:
        return

    case_sql = "CASE instance_id\n" + "\n".join(
        [f"  WHEN {int(u['instance_id'])} THEN {float(u['remaining_value'])}" for u in updates]
    ) + "\nEND"

    ids = [int(u["instance_id"]) for u in updates]

    db.execute(
        text(f"""
        UPDATE inventory
        SET remaining_value = {case_sql}
        WHERE instance_id = ANY(CAST(:ids AS bigint[]))
        """),
        {"ids": ids},
    )


def count_expired_inventory(db: Session) -> int:
    """
    Count items in the inventory table where expires_at is less than the current date.
    """
    result = db.execute(
        text("""
        SELECT COUNT(*)::int
        FROM inventory
        WHERE expires_at < NOW();
        """)
    ).scalar_one()
    return int(result)


def insert_inventory_check(db: Session, session_id: str, user_id: int) -> int:
    row = db.execute(
        text("""
        INSERT INTO inventory_check (session_id, user_id, performed_at)
        VALUES (CAST(:session_id AS uuid), :user_id, now())
        RETURNING check_id
        """),
        {"session_id": session_id, "user_id": user_id},
    ).first()
    return int(row[0])


def insert_inventory_check_line(
    db: Session,
    check_id: int,
    item_id: int,
    system_count: int,
    scanned_count: int,
):
    db.execute(
        text("""
        INSERT INTO inventory_check_line
        (check_id, item_id, system_remaining_value, counted_remaining_value)
        VALUES (:check_id, :item_id, :system, :scanned)
        """),
        {"check_id": check_id, "item_id": item_id, "system": system_count, "scanned": scanned_count},
    )


def end_session(db: Session, session_id: str):
    db.execute(
        text("""
        UPDATE sessions
        SET ended_at = now()
        WHERE session_id = CAST(:session_id AS uuid)
          AND ended_at IS NULL
        """),
        {"session_id": session_id},
    )


# 특정 바코드가 inventory 테이블에 존재하는지 확인하는 SQL
FETCH_INVENTORY_EXISTENCE_SQL = """
SELECT 1
FROM inventory
WHERE barcode_id = :raw_barcode
LIMIT 1;
"""

def fetch_inventory_existence_by_barcode(db: Session, raw_barcode: str) -> bool:
    """
    주어진 raw_barcode가 inventory 테이블의 barcode_id 컬럼에 존재하는지 확인합니다.
    존재하면 True, 그렇지 않으면 False를 반환합니다.
    """
    result = db.execute(
        text(FETCH_INVENTORY_EXISTENCE_SQL),
        {"raw_barcode": raw_barcode}
    ).scalar_one_or_none()

    return result is not None
