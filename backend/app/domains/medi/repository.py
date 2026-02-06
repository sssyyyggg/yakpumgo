from sqlalchemy import text
from sqlalchemy.orm import Session


FETCH_ITEM_BY_BARCODE_SQL = """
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
WHERE gtin = :barcode
LIMIT 1;
"""


def fetch_item_master_by_barcode(db: Session, barcode: str) -> dict | None:
    row = db.execute(
        text(FETCH_ITEM_BY_BARCODE_SQL),
        {"barcode": barcode},
    ).mappings().first()
    return dict(row) if row else None
