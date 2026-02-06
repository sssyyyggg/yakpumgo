from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.medi import repository
from app.domains.medi.schemas import MediItemOut


def get_item_master_by_barcode(db: Session, barcode: str) -> MediItemOut:
    row = repository.fetch_item_master_by_barcode(db, barcode)
    if not row:
        raise HTTPException(status_code=404, detail="Item not found")
    return MediItemOut(**row)
