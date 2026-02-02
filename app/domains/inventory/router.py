from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.domains.inventory.service import *
from app.domains.inventory.schemas import *

router = APIRouter(prefix="/inventory", tags=["inventory"])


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


@router.get("/items/{id}", response_model=InventoryItemDetailOut)
def inventory_item_detail(id: int, db: Session = Depends(get_db)):
    return get_item_detail(db, id)


@router.post("/stocktake/commit", response_model=StocktakeCommitOut)
def stocktake_commit(payload: StocktakeCommitIn, db: Session = Depends(get_db)):
    return commit_stocktake(db, payload)


@router.get("/instances/{instanceId}", response_model=InventoryInstanceOut)
def inventory_instance_detail(instanceId: int, db: Session = Depends(get_db)):
    return get_instance_detail(db, instanceId)


@router.get("", response_model=InventoryListOut)
def read_inventory(db: Session = Depends(get_db)):
    return get_inventory_list(db)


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
