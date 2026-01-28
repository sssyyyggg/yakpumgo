from sqlalchemy import text
from sqlalchemy.orm import Session


LIST_INVENTORY_SQL = """
SELECT
    i.instance_id,
    i.item_id,
    m.item_name,
    m.unit,
    i.remaining_value,
    i.expires_at,
    i.is_opened,
    i.barcode_id,
    i.note
FROM inventory i
JOIN item_master m ON i.item_id = m.item_id
ORDER BY i.expires_at ASC NULLS LAST, i.instance_id DESC;
"""

EXISTS_SQL = """
SELECT 1
FROM inventory
WHERE instance_id = :instance_id;
"""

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
LIMIT 1;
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
ORDER BY created_at ASC;
"""


def list_inventory(db: Session) -> list[dict]:
    rows = db.execute(text(LIST_INVENTORY_SQL)).mappings().all()
    return [dict(row) for row in rows]


def inventory_exists(db: Session, instance_id: int) -> bool:
    row = db.execute(text(EXISTS_SQL), {"instance_id": instance_id}).first()
    return row is not None


def update_inventory(db: Session, instance_id: int, updates: dict) -> dict | None:
    set_clauses = []
    params = {"instance_id": instance_id}
    for key, value in updates.items():
        set_clauses.append(f"{key} = :{key}")
        params[key] = value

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
        m.unit
    FROM updated u
    JOIN item_master m ON u.item_id = m.item_id;
    """

    row = db.execute(text(sql), params).mappings().first()
    if not row:
        return None
    return dict(row)


def fetch_inbound(db: Session, instance_id: int) -> dict | None:
    row = (
        db.execute(text(INBOUND_SQL), {"instance_id": instance_id})
        .mappings()
        .first()
    )
    return dict(row) if row else None


def fetch_outbound(db: Session, instance_id: int) -> list[dict]:
    rows = (
        db.execute(text(OUTBOUND_SQL), {"instance_id": instance_id})
        .mappings()
        .all()
    )
    return [dict(row) for row in rows]
