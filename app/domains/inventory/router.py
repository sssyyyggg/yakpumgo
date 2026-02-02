from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.domains.inventory.service import *
from app.domains.inventory.schemas import *
from app.domains.handover.schemas import (
    HandoverScanValidateIn,
    HandoverScanValidateOut,
)
from app.domains.handover.service import validate_scan as handover_validate_scan

router = APIRouter(prefix="/inventory", tags=["inventory"])

# [추가] 재고 스캔 validate
@router.post("/scan/validate", response_model=HandoverScanValidateOut)
def inventory_scan_validate(
    payload: HandoverScanValidateIn,
    db: Session = Depends(get_db),
) -> HandoverScanValidateOut:
    return handover_validate_scan(
        db,
        barcode_id=payload.barcode_id,
        scanned_barcode_ids=payload.scanned_barcode_ids,
    )


# [추가] 요구사항: 재고 리스트 조회 
@router.get("/items", response_model=InventoryListOut)
def inventory_items(
    db: Session = Depends(get_db),
    q: str | None = None,
    filterStatus: str = "ALL",
    expiry: int = 30,
    narcotic: bool | None = None,
    opened: bool | None = None,
    page: int = 0,
    size: int = 20,
):
    return get_inventory_items(
        db,
        q=q,
        filter_status=filterStatus,
        expiry_days=expiry,
        narcotic=narcotic,
        opened=opened,
        page=page,
        size=size,
    )


# [추가] 요구사항: 약품(item) 상세 조회
@router.get("/items/{id}", response_model=InventoryItemDetailOut)
def inventory_item_detail(id: int, db: Session = Depends(get_db)):
    return get_item_detail(db, id)


# [추가] 요구사항: 실사 커밋
@router.post("/stocktake/commit", response_model=StocktakeCommitOut)
def stocktake_commit(payload: StocktakeCommitIn, db: Session = Depends(get_db)):
    return commit_stocktake(db, payload)


# [추가] 요구사항: 인스턴스 상세 조회
@router.get("/instances/{instanceId}", response_model=InventoryInstanceOut)
def inventory_instance_detail(instanceId: int, db: Session = Depends(get_db)):
    return get_instance_detail(db, instanceId)


@router.patch("/{instance_id}", response_model=InventoryUpdateOut)
def update_inventory(
    instance_id: int,
    payload: InventoryUpdateIn,
    db: Session = Depends(get_db),
):
    return patch_inventory(db, instance_id, payload)


@router.get("/{instance_id}/timeline", response_model=InventoryTimelineOut)
def read_timeline(instance_id: int, db: Session = Depends(get_db)):
    return get_inventory_timeline(db, instance_id)
