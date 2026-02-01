from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


def get_session_for_confirm(db: Session, session_id: str, user_id: int):
    """
    confirm에서 session 검증:
    - 존재
    - ended_at IS NULL
    - mode = MANAGE
    - user_id 일치
    """
    q = text(
        """
        SELECT session_id::text AS session_id,
               user_id::int AS user_id,
               mode::text AS mode,
               started_at,
               ended_at
        FROM ypg_db_dev.sessions
        WHERE session_id = CAST(:session_id AS uuid)
          AND ended_at IS NULL
          AND user_id = :user_id
          AND mode = 'MANAGE'
        LIMIT 1
        """
    )
    return db.execute(q, {"session_id": session_id, "user_id": user_id}).mappings().first()


def get_inventory_by_barcode(db: Session, barcode_id: str):
    q = text(
        """
        SELECT i.barcode_id,
               i.item_id,
               im.item_name
        FROM ypg_db_dev.inventory i
        JOIN ypg_db_dev.item_master im ON im.item_id = i.item_id
        WHERE i.barcode_id = :barcode_id
        LIMIT 1
        """
    )
    return db.execute(q, {"barcode_id": barcode_id}).mappings().first()


def get_inventory_total_count(db: Session) -> int:
    q = text("SELECT count(*)::int AS cnt FROM ypg_db_dev.inventory")
    return db.execute(q).scalar() or 0


def get_inventory_all_barcodes(db: Session) -> list[str]:
    q = text("SELECT barcode_id::text AS barcode_id FROM ypg_db_dev.inventory")
    rows = db.execute(q).mappings().all()
    return [r["barcode_id"] for r in rows]


def create_inventory_check(db: Session, session_id: str, user_id: int):
    q = text(
        """
        INSERT INTO ypg_db_dev.inventory_check (session_id, user_id, performed_at)
        VALUES (CAST(:session_id AS uuid), :user_id, now())
        RETURNING check_id::int AS check_id
        """
    )
    return db.execute(q, {"session_id": session_id, "user_id": user_id}).mappings().first()


def get_system_count_by_item(db: Session):
    q = text(
        """
        SELECT item_id::bigint AS item_id,
               count(*)::int AS cnt
        FROM ypg_db_dev.inventory
        GROUP BY item_id
        """
    )
    return db.execute(q).mappings().all()


def get_counted_count_by_item_from_scanned(db: Session, scanned_barcodes: list[str]):
    if not scanned_barcodes:
        return []
    q = text(
        """
        SELECT item_id::bigint AS item_id,
               count(*)::int AS cnt
        FROM ypg_db_dev.inventory
        WHERE barcode_id = ANY(:barcode_ids)
        GROUP BY item_id
        """
    )
    return db.execute(q, {"barcode_ids": scanned_barcodes}).mappings().all()


def get_item_names_by_item_ids(db: Session, item_ids: list[int]):
    if not item_ids:
        return {}
    q = text(
        """
        SELECT item_id::bigint AS item_id,
               item_name::text AS item_name
        FROM ypg_db_dev.item_master
        WHERE item_id = ANY(:item_ids)
        """
    )
    rows = db.execute(q, {"item_ids": item_ids}).mappings().all()
    return {int(r["item_id"]): str(r["item_name"]) for r in rows}


def create_inventory_check_lines(db: Session, check_id: int, lines: list[dict]):
    if not lines:
        return
    q = text(
        """
        INSERT INTO ypg_db_dev.inventory_check_line
            (check_id, item_id, system_remaining_value, counted_remaining_value)
        VALUES
            (:check_id, :item_id, :system_remaining_value, :counted_remaining_value)
        """
    )
    for line in lines:
        db.execute(
            q,
            {
                "check_id": check_id,
                "item_id": line["item_id"],
                "system_remaining_value": line["system_remaining_value"],
                "counted_remaining_value": line["counted_remaining_value"],
            },
        )


def get_current_responsibility(db: Session):
    q = text(
        """
        SELECT responsibility_id::bigint AS responsibility_id,
               user_id::int AS user_id,
               started_at
        FROM ypg_db_dev.fridge_responsibility
        WHERE ended_at IS NULL
        ORDER BY started_at DESC
        LIMIT 1
        """
    )
    return db.execute(q).mappings().first()


def end_current_responsibility(db: Session, responsibility_id: int):
    q = text(
        """
        UPDATE ypg_db_dev.fridge_responsibility
        SET ended_at = now()
        WHERE responsibility_id = :rid
          AND ended_at IS NULL
        """
    )
    db.execute(q, {"rid": responsibility_id})


def create_fridge_responsibility(
    db: Session,
    check_id: int,
    user_id: int,
    memo: str | None,
    summary: str,
):
    q = text(
        """
        INSERT INTO ypg_db_dev.fridge_responsibility
            (check_id, user_id, started_at, ended_at, memo, summary, created_at)
        VALUES
            (:check_id, :user_id, now(), NULL, :memo, :summary, now())
        RETURNING responsibility_id::bigint AS responsibility_id
        """
    )
    return db.execute(
        q,
        {"check_id": check_id, "user_id": user_id, "memo": memo, "summary": summary},
    ).mappings().first()
