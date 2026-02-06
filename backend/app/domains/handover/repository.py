from __future__ import annotations

from sqlalchemy import text
from sqlalchemy.orm import Session


def get_latest_expiry_warn_days(db: Session) -> int:
    q = text(
        """
        SELECT expiry_warn_days::int AS expiry_warn_days
        FROM ypg_db_dev.policy_log
        WHERE is_active = true
        ORDER BY created_at DESC
        LIMIT 1
        """
    )
    row = db.execute(q).mappings().first()
    if not row or row.get("expiry_warn_days") is None:
        return 30
    return int(row["expiry_warn_days"])


def get_session_for_confirm(db: Session, session_id: str, user_id: int):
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


def get_inventory_scan_detail_by_barcode(db: Session, barcode_id: str):
    q = text(
        """
        SELECT
            i.instance_id::bigint AS instance_id,
            i.barcode_id::text AS barcode_id,
            i.item_id::bigint AS item_id,
            im.item_name::text AS item_name,
            im.unit::text AS unit,
            i.expires_at,
            i.is_opened::bool AS is_opened,
            i.opened_at,
            i.remaining_value::float AS remaining_value,
            i.note::text AS note,
            im.is_controlled::bool AS is_controlled,
            im.method::text AS method,
            EXISTS (
                SELECT 1
                FROM ypg_db_dev.outbound_history oh
                WHERE oh.instance_id = i.instance_id
                  AND oh.disposal_at IS NOT NULL
            ) AS has_disposal_done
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


def get_handover_total(db: Session) -> int:
    q = text(
        """
        SELECT count(*)::int AS cnt
        FROM ypg_db_dev.fridge_responsibility
        """
    )
    return db.execute(q).scalar() or 0


def get_handover_list(db: Session, limit: int, offset: int):
    q = text(
        """
        WITH fr AS (
            SELECT fr.responsibility_id,
                   fr.check_id,
                   fr.user_id AS to_user_id,
                   fr.started_at,
                   fr.memo,
                   fr.summary,
                   LAG(fr.user_id) OVER (ORDER BY fr.started_at) AS from_user_id
            FROM ypg_db_dev.fridge_responsibility fr
        )
        SELECT
            fr.responsibility_id::int AS handover_id,
            fr.started_at AS changed_at,

            fr.from_user_id::int AS from_user_id,
            ufrom.user_name::text AS from_user_name,

            fr.to_user_id::int AS to_user_id,
            uto.user_name::text AS to_user_name,

            (
              SELECT coalesce(sum(icl.system_remaining_value), 0)::int
              FROM ypg_db_dev.inventory_check_line icl
              WHERE icl.check_id = fr.check_id
            ) AS total_count,

            (
              SELECT coalesce(sum(CASE WHEN im.is_controlled THEN icl.system_remaining_value ELSE 0 END), 0)::int
              FROM ypg_db_dev.inventory_check_line icl
              JOIN ypg_db_dev.item_master im ON im.item_id = icl.item_id
              WHERE icl.check_id = fr.check_id
            ) AS controlled_count,

            (
              SELECT tl.temperature::float
              FROM ypg_db_dev.inventory_check ic
              JOIN ypg_db_dev.temperature_log tl
                ON tl.recorded_at <= ic.performed_at
              WHERE ic.check_id = fr.check_id
              ORDER BY tl.recorded_at DESC
              LIMIT 1
            ) AS temperature,

            fr.memo::text AS memo,
            fr.summary::text AS summary

        FROM fr
        JOIN ypg_db_dev.users uto ON uto.user_id = fr.to_user_id
        LEFT JOIN ypg_db_dev.users ufrom ON ufrom.user_id = fr.from_user_id
        ORDER BY fr.started_at DESC
        LIMIT :limit
        OFFSET :offset
        """
    )
    return db.execute(q, {"limit": limit, "offset": offset}).mappings().all()


def get_handover_one(db: Session, handover_id: int):
    q = text(
        """
        WITH fr AS (
            SELECT fr.responsibility_id,
                   fr.check_id,
                   fr.user_id AS to_user_id,
                   fr.started_at,
                   fr.memo,
                   fr.summary,
                   LAG(fr.user_id) OVER (ORDER BY fr.started_at) AS from_user_id
            FROM ypg_db_dev.fridge_responsibility fr
        )
        SELECT
            fr.responsibility_id::int AS handover_id,
            fr.check_id::int AS check_id,
            fr.started_at AS changed_at,

            fr.from_user_id::int AS from_user_id,
            ufrom.user_name::text AS from_user_name,

            fr.to_user_id::int AS to_user_id,
            uto.user_name::text AS to_user_name,

            (
              SELECT coalesce(sum(icl.system_remaining_value), 0)::int
              FROM ypg_db_dev.inventory_check_line icl
              WHERE icl.check_id = fr.check_id
            ) AS total_count,

            (
              SELECT coalesce(sum(CASE WHEN im.is_controlled THEN icl.system_remaining_value ELSE 0 END), 0)::int
              FROM ypg_db_dev.inventory_check_line icl
              JOIN ypg_db_dev.item_master im ON im.item_id = icl.item_id
              WHERE icl.check_id = fr.check_id
            ) AS controlled_count,

            (
              SELECT tl.temperature::float
              FROM ypg_db_dev.inventory_check ic
              JOIN ypg_db_dev.temperature_log tl
                ON tl.recorded_at <= ic.performed_at
              WHERE ic.check_id = fr.check_id
              ORDER BY tl.recorded_at DESC
              LIMIT 1
            ) AS temperature,

            fr.memo::text AS memo,
            fr.summary::text AS summary

        FROM fr
        JOIN ypg_db_dev.users uto ON uto.user_id = fr.to_user_id
        LEFT JOIN ypg_db_dev.users ufrom ON ufrom.user_id = fr.from_user_id
        WHERE fr.responsibility_id = :handover_id
        LIMIT 1
        """
    )
    return db.execute(q, {"handover_id": handover_id}).mappings().first()


def get_check_lines_with_item(db: Session, check_id: int):
    q = text(
        """
        SELECT
            icl.item_id::bigint AS item_id,
            icl.system_remaining_value::int AS quantity,
            im.item_name::text AS item_name,
            im.unit::text AS unit,
            im.is_controlled::bool AS is_controlled
        FROM ypg_db_dev.inventory_check_line icl
        JOIN ypg_db_dev.item_master im ON im.item_id = icl.item_id
        WHERE icl.check_id = :check_id
        ORDER BY im.item_name ASC
        """
    )
    return db.execute(q, {"check_id": check_id}).mappings().all()


def get_inventory_instances_by_item(db: Session, item_id: int, limit: int = 200):
    q = text(
        """
        SELECT
            barcode_id::text AS barcode_id,
            expires_at,
            is_opened,
            opened_at,
            remaining_value::float AS remaining_value,
            note::text AS note
        FROM ypg_db_dev.inventory
        WHERE item_id = :item_id
        ORDER BY expires_at ASC
        LIMIT :limit
        """
    )
    return db.execute(q, {"item_id": item_id, "limit": limit}).mappings().all()


def get_inventory_meta_by_barcodes(db: Session, barcode_ids: list[str]) -> list[dict]:
    if not barcode_ids:
        return []

    q = text(
        """
        SELECT
            i.barcode_id::text AS barcode_id,
            i.instance_id::bigint AS instance_id,
            i.item_id::bigint AS item_id,
            i.is_opened AS is_opened,
            i.opened_at AS opened_at
        FROM ypg_db_dev.inventory i
        WHERE i.barcode_id = ANY(:barcode_ids)
        """
    )
    rows = db.execute(q, {"barcode_ids": barcode_ids}).mappings().all()
    return [dict(r) for r in rows]


def bulk_update_inventory_remaining_values(db: Session, updates: list[dict]):
    if not updates:
        return

    ids = [int(u["instance_id"]) for u in updates]

    remain_case_sql = "CASE instance_id\n" + "\n".join(
        [f"  WHEN {int(u['instance_id'])} THEN {float(u['remaining_value'])}" for u in updates]
    ) + "\nEND"

    opened_lines = []
    for u in updates:
        if u.get("is_opened") is True:
            opened_lines.append(f"  WHEN {int(u['instance_id'])} THEN TRUE")
    opened_case_sql = None
    if opened_lines:
        opened_case_sql = "CASE instance_id\n" + "\n".join(opened_lines) + "\nELSE is_opened\nEND"

    opened_at_lines = []
    for u in updates:
        if u.get("opened_at") is not None:
            opened_at_lines.append(f"  WHEN {int(u['instance_id'])} THEN :opened_at_{int(u['instance_id'])}")
    opened_at_case_sql = None
    if opened_at_lines:
        opened_at_case_sql = "CASE instance_id\n" + "\n".join(opened_at_lines) + "\nELSE opened_at\nEND"

    expires_at_lines = []
    for u in updates:
        if u.get("expires_at") is not None:
            expires_at_lines.append(f"  WHEN {int(u['instance_id'])} THEN :expires_at_{int(u['instance_id'])}")
    expires_at_case_sql = None
    if expires_at_lines:
        expires_at_case_sql = "CASE instance_id\n" + "\n".join(expires_at_lines) + "\nELSE expires_at\nEND"

    set_parts = [f"remaining_value = {remain_case_sql}"]
    if opened_case_sql:
        set_parts.append(f"is_opened = {opened_case_sql}")
    if opened_at_case_sql:
        set_parts.append(f"opened_at = {opened_at_case_sql}")
    if expires_at_case_sql:
        set_parts.append(f"expires_at = {expires_at_case_sql}")

    q = text(
        f"""
        UPDATE ypg_db_dev.inventory
        SET {", ".join(set_parts)}
        WHERE instance_id = ANY(:ids)
        """
    )

    params: dict = {"ids": ids}

    for u in updates:
        iid = int(u["instance_id"])
        if u.get("opened_at") is not None:
            params[f"opened_at_{iid}"] = u["opened_at"]
        if u.get("expires_at") is not None:
            params[f"expires_at_{iid}"] = u["expires_at"]

    db.execute(q, params)


def fetch_paos_hours_map_by_item_ids(
    db: Session,
    item_ids: list[int],
) -> dict[int, int | None]:
    if not item_ids:
        return {}

    q = text(
        """
        SELECT
            im.item_id::bigint AS item_id,
            im.paos_hours::int AS paos_hours
        FROM ypg_db_dev.item_master im
        WHERE im.item_id = ANY(:item_ids)
        """
    )

    rows = db.execute(q, {"item_ids": item_ids}).mappings().all()

    return {int(r["item_id"]): r["paos_hours"] for r in rows}


def end_current_responsibility_if_matches(db: Session, from_user_id: int) -> int:
    q = text(
        """
        UPDATE ypg_db_dev.fridge_responsibility
        SET ended_at = now()
        WHERE ended_at IS NULL
          AND user_id = :from_user_id
        """
    )
    res = db.execute(q, {"from_user_id": from_user_id})
    return res.rowcount


def fetch_instances_by_barcodes(db: Session, barcode_ids: list[str]) -> list[dict]:
    if not barcode_ids:
        return []
    q = text(
        """
        SELECT instance_id::bigint AS instance_id,
               barcode_id::text AS barcode_id,
               remaining_value::float AS remaining_value
        FROM ypg_db_dev.inventory
        WHERE barcode_id = ANY(:barcode_ids)
        """
    )
    rows = db.execute(q, {"barcode_ids": barcode_ids}).mappings().all()
    return [dict(r) for r in rows]


def get_inventory_all_barcodes(db: Session) -> list[str]:
    q = text(
        """
        SELECT barcode_id::text AS barcode_id FROM ypg_db_dev.inventory
        """)
    return [str(r[0]) for r in db.execute(q).all()]


def get_inventory_missing_instances(db: Session, scanned_barcodes: list[str]) -> list[dict]:
    if not scanned_barcodes:
        q = text("""
            SELECT
                i.instance_id::bigint AS instance_id,
                i.barcode_id::text AS barcode_id,
                im.item_id::bigint AS item_id,
                im.item_name::text AS item_name,
                im.unit::text AS unit,
                i.expires_at AS expires_at,
                i.remaining_value::float AS remaining_value,
                im.is_controlled::bool AS is_controlled
            FROM ypg_db_dev.inventory i
            JOIN ypg_db_dev.item_master im ON im.item_id = i.item_id
        """)
        return [dict(r) for r in db.execute(q).mappings().all()]

    q = text("""
        SELECT
            i.instance_id::bigint AS instance_id,
            i.barcode_id::text AS barcode_id,
            im.item_id::bigint AS item_id,
            im.item_name::text AS item_name,
            im.unit::text AS unit,
            i.expires_at AS expires_at,
            i.remaining_value::float AS remaining_value,
            im.is_controlled::bool AS is_controlled
        FROM ypg_db_dev.inventory i
        JOIN ypg_db_dev.item_master im ON im.item_id = i.item_id
        WHERE NOT (i.barcode_id = ANY(:scanned))
    """)
    rows = db.execute(q, {"scanned": scanned_barcodes}).mappings().all()
    return [dict(r) for r in rows]


def get_inventory_total_count(db: Session) -> int:
    q = text("""
        SELECT COUNT(*) AS cnt
        FROM ypg_db_dev.inventory
    """)
    return int(db.execute(q).scalar() or 0)


def get_inventory_instance_by_barcode(db: Session, barcode_id: str) -> dict | None:
    q = text("""
        SELECT
            i.instance_id           AS instance_id,
            i.barcode_id            AS barcode_id,
            i.expires_at            AS expires_at,
            i.is_opened             AS is_opened,
            i.opened_at             AS opened_at,
            i.remaining_value       AS remaining_value,
            i.note                  AS note,

            m.item_id               AS item_id,
            m.item_name             AS item_name,
            m.unit                  AS unit,
            m.is_controlled         AS is_controlled,
            m.method                AS method,
            m.gtin                  AS gtin
        FROM ypg_db_dev.inventory i
        JOIN ypg_db_dev.item_master m
          ON m.item_id = i.item_id
        WHERE i.barcode_id = :barcode_id
        LIMIT 1
    """)
    row = db.execute(q, {"barcode_id": barcode_id}).mappings().first()
    return dict(row) if row else None


def get_master_by_gtin(db: Session, gtin: str) -> dict | None:
    q = text("""
        SELECT
            m.item_id       AS item_id,
            m.item_name     AS item_name,
            m.unit          AS unit,
            m.is_controlled AS is_controlled,
            m.method        AS method,
            m.gtin          AS gtin
        FROM ypg_db_dev.item_master m
        WHERE m.gtin = :gtin
        LIMIT 1
    """)
    row = db.execute(q, {"gtin": gtin}).mappings().first()
    return dict(row) if row else None
