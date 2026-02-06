from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.handover.schemas import (
    HandoverScanValidateIn,
    HandoverScanValidateOut,
    HandoverConfirmIn,
    HandoverConfirmOut,
    HandoverListOut,
    HandoverDetailOut,
    HandoverReconcileIn, 
    HandoverReconcileOut,
)
from app.domains.handover.service import (
    validate_scan,
    confirm_handover,
    get_handover_list,
    get_handover_detail,
    reconcile_handover_audit,
)

router = APIRouter(prefix="/handover", tags=["handover"])


@router.post("/scan/validate", response_model=HandoverScanValidateOut)
def scan_validate(payload: HandoverScanValidateIn, db: Session = Depends(get_db)) -> HandoverScanValidateOut:
    return validate_scan(db, payload.barcode_id, payload.scanned_barcode_ids)


@router.post("/confirm", response_model=HandoverConfirmOut)
def handover_confirm(payload: HandoverConfirmIn, db: Session = Depends(get_db)):
    return confirm_handover(
        db,
        session_id=payload.session_id,
        actor_user_id=payload.actor_user_id,
        from_user_id=payload.from_user_id,
        handover_id=payload.handover_id,
        to_user_id=payload.to_user_id,
        tag_id=payload.tag_id,
        scanned_barcode_ids=payload.scanned_barcode_ids,
        remaining_updates=payload.remaining_updates,
        memo=payload.memo,
        summary=payload.summary,
        adjust_inbound=payload.adjust_inbound,
        adjust_outbound=payload.adjust_outbound,
        adjust_disposal=payload.adjust_disposal,
    )

@router.post("/audit/reconcile", response_model=HandoverReconcileOut)
def audit_reconcile(payload: HandoverReconcileIn, db: Session = Depends(get_db)) -> HandoverReconcileOut:
    return reconcile_handover_audit(
        db=db,
        session_id=payload.session_id,
        actor_user_id=payload.actor_user_id,
        scanned_barcode_ids=payload.scanned_barcode_ids,
    )


@router.get("", response_model=HandoverListOut)
def read_handover_list(
    page: int = Query(1, ge=1, description="페이지 번호(1부터 시작)"),
    size: int = Query(20, ge=1, le=100, description="페이지 크기(기본 20, 최대 100)"),
    db: Session = Depends(get_db),
) -> HandoverListOut:
    return get_handover_list(db, page=page, size=size)


@router.get("/{handover_id}", response_model=HandoverDetailOut)
def read_handover_detail(handover_id: int, db: Session = Depends(get_db)) -> HandoverDetailOut:
    return get_handover_detail(db, handover_id=handover_id)
