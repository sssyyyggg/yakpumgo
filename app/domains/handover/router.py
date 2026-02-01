from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.handover.schemas import (
    HandoverScanValidateIn,
    HandoverScanValidateOut,
    HandoverConfirmIn,
    HandoverConfirmOut,
)
from app.domains.handover.service import validate_scan, confirm_handover


router = APIRouter(prefix="/handover", tags=["handover"])


@router.post("/scan/validate", response_model=HandoverScanValidateOut)
def handover_scan_validate(payload: HandoverScanValidateIn, db: Session = Depends(get_db)):
    return validate_scan(
        db,
        barcode_id=payload.barcode_id,
        scanned_barcode_ids=payload.scanned_barcode_ids,
    )


@router.post("/confirm", response_model=HandoverConfirmOut)
def handover_confirm(payload: HandoverConfirmIn, db: Session = Depends(get_db)):
    return confirm_handover(
        db,
        session_id=payload.session_id,
        user_id=payload.user_id,
        handover_id=payload.handover_id,
        to_user_id=payload.to_user_id,
        tag_id=payload.tag_id,
        scanned_barcode_ids=payload.scanned_barcode_ids,
        memo=payload.memo,
        summary=payload.summary,
    )
