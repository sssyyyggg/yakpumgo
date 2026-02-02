from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.medi.schemas import MediItemOut
from app.domains.medi.service import get_item_master_by_barcode

router = APIRouter(prefix="/medi", tags=["medi"])


@router.get("/{barcode}", response_model=MediItemOut)
def read_medi_item(barcode: str, db: Session = Depends(get_db)):
    return get_item_master_by_barcode(db, barcode)
