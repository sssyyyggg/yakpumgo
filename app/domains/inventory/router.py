from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.domains.inventory.schemas import (
    InventoryListOut,
    InventoryTimelineOut,
    InventoryUpdateIn,
    InventoryUpdateOut,
)
from app.domains.inventory.service import (
    get_inventory_list,
    get_inventory_timeline,
    patch_inventory,
)

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("", response_model=InventoryListOut)
def read_inventory(db: Session = Depends(get_db)) -> InventoryListOut:
    return get_inventory_list(db)


@router.patch("/{instance_id}", response_model=InventoryUpdateOut)
def update_inventory(
    instance_id: int,
    payload: InventoryUpdateIn,
    db: Session = Depends(get_db),
) -> InventoryUpdateOut:
    return patch_inventory(db, instance_id, payload)


@router.get("/{instance_id}/timeline", response_model=InventoryTimelineOut)
def read_timeline(
    instance_id: int,
    db: Session = Depends(get_db),
) -> InventoryTimelineOut:
    return get_inventory_timeline(db, instance_id)
