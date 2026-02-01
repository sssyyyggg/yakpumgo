from sqlalchemy import text
from sqlalchemy.orm import Session


EXISTS_SQL = """
SELECT 1 FROM inventory WHERE instance_id = :instance_id
"""


def inventory_exists(db: Session, instance_id: int) -> bool:
    return (
        db.execute(text(EXISTS_SQL), {"instance_id": instance_id}).first()
        is not None
    )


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
        RETURNING *
    )
    SELECT
        u.*,
        m.item_name,
        m.unit
    FROM updated u
    JOIN item_master m ON u.item_id = m.item_id
    """

    row = db.execute(text(sql), params).mappings().first()
    return dict(row) if row else None


def fetch_inbound(db: Session, instance_id: int) -> dict | None:
    row = db.execute(
        text("""
        SELECT *
        FROM inbound_history
        WHERE instance_id = :instance_id
        ORDER BY created_at ASC
        LIMIT 1
        """),
        {"instance_id": instance_id},
    ).mappings().first()
    return dict(row) if row else None


def fetch_outbound(db: Session, instance_id: int) -> list[dict]:
    rows = db.execute(
        text("""
        SELECT *
        FROM outbound_history
        WHERE instance_id = :instance_id
        ORDER BY created_at ASC
        """),
        {"instance_id": instance_id},
    ).mappings().all()
    return [dict(r) for r in rows]


def list_inventory_items(
    db: Session,
    *,
    q: str | None,
    filter_status: str,
    expiry_days: int,
    narcotic: bool | None,
    opened: bool | None,
    page: int,
    size: int,
):
    where = ["1=1"]
    params = {
        "limit": size,
        "offset": page * size,
        "expiry_days": expiry_days,
    }

    if q:
        where.append("(m.item_name ILIKE :q OR i.barcode_id ILIKE :q)")
        params["q"] = f"%{q}%"

    if narcotic is not None:
        where.append("m.is_controlled = :narcotic")
        params["narcotic"] = narcotic

    if opened is not None:
        where.append("i.is_opened = :opened")
        params["opened"] = opened

    if filter_status == "EXPIRED":
        where.append("i.expires_at < now()")
    elif filter_status == "EXPIRING":
        where.append(
            "i.expires_at >= now() "
            "AND i.expires_at < now() + (:expiry_days || ' days')::interval"
        )

    where_sql = " AND ".join(where)

    total = db.execute(
        text(f"""
        SELECT COUNT(*)
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE {where_sql}
        """),
        params,
    ).scalar()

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
            i.barcode_id,
            i.note,
            m.is_controlled,
            m.method
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE {where_sql}
        ORDER BY i.expires_at ASC NULLS LAST
        LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    return total, [dict(r) for r in rows]


def fetch_item_detail(db: Session, item_id: int):
    item = db.execute(
        text("SELECT * FROM item_master WHERE item_id = :item_id"),
        {"item_id": item_id},
    ).mappings().first()

    if not item:
        return None

    instances = db.execute(
        text("""
        SELECT *
        FROM inventory
        WHERE item_id = :item_id
        ORDER BY expires_at ASC
        """),
        {"item_id": item_id},
    ).mappings().all()

    return dict(item), [dict(i) for i in instances]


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
            i.barcode_id,
            i.note
        FROM inventory i
        JOIN item_master m ON i.item_id = m.item_id
        WHERE i.item_id = :item_id
        ORDER BY i.expires_at ASC NULLS LAST, i.instance_id DESC
        """),
        {"item_id": item_id},
    ).mappings().all()

    return dict(item), [dict(r) for r in instances]

    
def fetch_instance_detail(db: Session, instance_id: int) -> dict | None:
    row = db.execute(
        text("""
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
        WHERE i.instance_id = :instance_id
        LIMIT 1
        """),
        {"instance_id": instance_id},
    ).mappings().first()

    return dict(row) if row else None
    

def insert_inventory_check(db: Session, session_id: str, user_id: int) -> int:
    row = db.execute(
        text("""
        INSERT INTO inventory_check (session_id, user_id, performed_at)
        VALUES (CAST(:session_id AS uuid), :user_id, now())
        RETURNING check_id
        """),
        {"session_id": session_id, "user_id": user_id},
    ).first()
    return row[0]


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
        {
            "check_id": check_id,
            "item_id": item_id,
            "system": system_count,
            "scanned": scanned_count,
        },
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
