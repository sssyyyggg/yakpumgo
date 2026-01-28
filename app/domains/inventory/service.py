from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.domains.inventory import repository
from app.domains.inventory.schemas import (
    InventoryItemOut,
    InventoryListOut,
    InventoryTimelineOut,
    InventoryUpdateIn,
    InventoryUpdateOut,
)


def get_inventory_list(db: Session) -> InventoryListOut:
    items = repository.list_inventory(db)
    return InventoryListOut(items=[InventoryItemOut(**item) for item in items])


def patch_inventory(
    db: Session,
    instance_id: int,
    payload: InventoryUpdateIn,
) -> InventoryUpdateOut:
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    try:
        updated = repository.update_inventory(db, instance_id, updates)
        if not updated:
            raise HTTPException(status_code=404, detail="Inventory instance not found")
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to update inventory") from exc

    return InventoryUpdateOut(**updated)


def get_inventory_timeline(db: Session, instance_id: int) -> InventoryTimelineOut:
    if not repository.inventory_exists(db, instance_id):
        raise HTTPException(status_code=404, detail="Inventory instance not found")

    inbound = repository.fetch_inbound(db, instance_id)
    outbound = repository.fetch_outbound(db, instance_id)

    return InventoryTimelineOut(
        instance_id=instance_id,
        inbound=inbound,
        outbound=outbound,
    )
