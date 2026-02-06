from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.inventory.service import (
    get_inventory_items,
    get_item_detail,
    commit_stocktake,
    get_instance_detail,
    patch_inventory,
    get_inventory_timeline,
    check_inventory_existence_by_barcode,
)
from app.domains.inventory.repository import count_expired_inventory

from app.domains.inventory.schemas import (
    InventoryListOut,
    InventoryItemDetailOut,
    StocktakeCommitIn,
    StocktakeCommitOut,
    InventoryInstanceOut,
    InventoryUpdateIn,
    InventoryUpdateOut,
    InventoryTimelineOut,
    InventoryExistenceIn,
    InventoryExistenceOut,
)

from app.domains.handover.schemas import (
    HandoverScanValidateIn,
    HandoverScanValidateOut,
)
from app.domains.handover.service import validate_scan as handover_validate_scan

router = APIRouter(prefix="/inventory", tags=["inventory"])


# [추가] 재고 스캔 validate (handover 로직 재사용)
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
    q: str | None = Query(default=None),
    disposalPending: bool | None = Query(default=None),  # 폐기 대기
    narcotic: bool | None = Query(default=None),  # 향정(is_controlled)
    opened: bool | None = Query(default=None),  # 개봉(is_opened)
    page: int = Query(default=0, ge=0),
    size: int = Query(default=20, ge=1, le=200),
) -> InventoryListOut:
    return get_inventory_items(
        db,
        q=q,
        disposal_pending=disposalPending,
        narcotic=narcotic,
        opened=opened,
        page=page,
        size=size,
    )


# [추가] 요구사항: 약품(item) 상세 조회
@router.get("/items/{id}", response_model=InventoryItemDetailOut)
def inventory_item_detail(id: int, db: Session = Depends(get_db)) -> InventoryItemDetailOut:
    return get_item_detail(db, id)


# [수정] 요구사항: 실사 커밋 (잔량 반영 포함)
@router.post("/stocktake/commit", response_model=StocktakeCommitOut)
def stocktake_commit(payload: StocktakeCommitIn, db: Session = Depends(get_db)) -> StocktakeCommitOut:
    return commit_stocktake(db, payload)


# [추가] 요구사항: 인스턴스 상세 조회
@router.get("/instances/{instanceId}", response_model=InventoryInstanceOut)
def inventory_instance_detail(instanceId: int, db: Session = Depends(get_db)) -> InventoryInstanceOut:
    return get_instance_detail(db, instanceId)


@router.patch("/{instance_id}", response_model=InventoryUpdateOut)
def update_inventory(
    instance_id: int,
    payload: InventoryUpdateIn,
    db: Session = Depends(get_db),
) -> InventoryUpdateOut:
    return patch_inventory(db, instance_id, payload)


@router.get("/{instance_id}/timeline", response_model=InventoryTimelineOut)
def read_timeline(instance_id: int, db: Session = Depends(get_db)) -> InventoryTimelineOut:
    return get_inventory_timeline(db, instance_id)


# [추가] 실시간 중복 확인 API
@router.post("/check-existence", response_model=InventoryExistenceOut)
def check_existence(
    payload: InventoryExistenceIn,
    db: Session = Depends(get_db),
) -> InventoryExistenceOut:
    return check_inventory_existence_by_barcode(db, payload)


@router.get("/expired-count", response_model=int, summary="만료된 약품 개수 조회")
def read_expired_medicines_count(db: Session = Depends(get_db)):
    """
    현재 날짜를 기준으로 유효기한이 경과한 약품의 총 개수를 조회합니다.
    """
    return count_expired_inventory(db)
