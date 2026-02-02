from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.inventory import repository
from app.domains.inventory.schemas import *


def get_inventory_list(db: Session) -> InventoryListOut:
    total, items = repository.list_inventory_items(
        db,
        q=None,
        filter_status="ALL",
        expiry_days=30,
        narcotic=None,
        opened=None,
        page=0,
        size=1000,
    )
    return InventoryListOut(total=total, page=0, size=1000, items=items)


def get_inventory_items(
    db: Session,
    *,
    q: str | None,
    disposal_pending: bool | None,
    narcotic: bool | None,
    opened: bool | None,
    page: int,
    size: int,
) -> InventoryListOut:
    total, rows = repository.list_inventory_items(
        db,
        q=q,
        disposal_pending=disposal_pending,
        narcotic=narcotic,
        opened=opened,
        page=page,
        size=size,
    )
    return InventoryListOut(
        total=total,
        page=page,
        size=size,
        items=[InventoryItemOut(**r) for r in rows],
    )



def get_item_detail(db: Session, item_id: int) -> InventoryItemDetailOut:
    result = repository.fetch_item_detail(db, item_id)
    if not result:
        raise HTTPException(404, "Item not found")
    item, instances = result
    return InventoryItemDetailOut(
        **item,
        instances=[InventoryItemOut(**i) for i in instances],
    )


def get_instance_detail(db: Session, instance_id: int) -> InventoryInstanceOut:
    row = repository.fetch_instance_detail(db, instance_id)
    if not row:
        raise HTTPException(404, "Instance not found")
    return InventoryInstanceOut(**row)


def patch_inventory(db: Session, instance_id: int, payload: InventoryUpdateIn):
    updates = payload.model_dump(exclude_unset=True)
    updated = repository.update_inventory(db, instance_id, updates)
    if not updated:
        raise HTTPException(404, "Instance not found")
    db.commit()
    return InventoryUpdateOut(**updated)


def get_inventory_timeline(db: Session, instance_id: int) -> InventoryTimelineOut:
    if not repository.inventory_exists(db, instance_id):
        raise HTTPException(404, "Instance not found")
    return InventoryTimelineOut(
        instance_id=instance_id,
        inbound=repository.fetch_inbound(db, instance_id),
        outbound=repository.fetch_outbound(db, instance_id),
    )


def commit_stocktake(db: Session, payload: StocktakeCommitIn) -> StocktakeCommitOut:
    check_id = repository.insert_inventory_check(
        db, payload.session_id, payload.user_id
    )
    repository.end_session(db, payload.session_id)
    db.commit()
    return StocktakeCommitOut(check_id=check_id)
