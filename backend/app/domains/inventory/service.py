from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.inventory import repository
from app.domains.inventory.schemas import (
    InventoryListOut,
    InventoryItemOut,
    InventoryItemDetailOut,
    InventoryInstanceOut,
    InventoryUpdateIn,
    InventoryUpdateOut,
    InventoryTimelineOut,
    StocktakeCommitIn,
    StocktakeCommitOut,
    InventoryExistenceIn,
    InventoryExistenceOut,
)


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


def patch_inventory(db: Session, instance_id: int, payload: InventoryUpdateIn) -> InventoryUpdateOut:
    updates = payload.model_dump(exclude_none=True)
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
    if not payload.lines:
        raise HTTPException(400, "No scanned lines")

    # 1) 인스턴스 환산용 capacity 필요
    instance_ids = [l.instance_id for l in payload.lines]
    inst_rows = repository.fetch_instances_for_stocktake(db, instance_ids)

    # 존재 검증
    found = {r["instance_id"] for r in inst_rows}
    missing = [i for i in instance_ids if i not in found]
    if missing:
        raise HTTPException(404, f"Instance not found: {missing}")

    meta = {int(r["instance_id"]): r for r in inst_rows}

    # 2) percent -> remaining_value 환산
    updates = []
    scanned_count_by_item: dict[int, int] = {}

    for line in payload.lines:
        m = meta[int(line.instance_id)]
        capacity = float(m["capacity"])
        remaining_value = capacity * (float(line.remaining_percent) / 100.0)

        updates.append(
            {
                "instance_id": int(line.instance_id),
                "remaining_value": float(remaining_value),
            }
        )

        item_id = int(m["item_id"])
        scanned_count_by_item[item_id] = scanned_count_by_item.get(item_id, 0) + 1

    # 3) inventory_check 생성
    check_id = repository.insert_inventory_check(db, payload.session_id, payload.user_id)

    # 4) inventory_check_line 적재 
    item_ids = list(scanned_count_by_item.keys())
    system_count_by_item = repository.count_inventory_by_item_ids(db, item_ids)

    for item_id, scanned_count in scanned_count_by_item.items():
        system_count = int(system_count_by_item.get(item_id, 0))
        repository.insert_inventory_check_line(
            db=db,
            check_id=check_id,
            item_id=item_id,
            system_count=system_count,
            scanned_count=scanned_count,
        )

    # 5) inventory.remaining_value update
    repository.bulk_update_remaining_values(db, updates)

    # 6) 세션 종료 + commit
    repository.end_session(db, payload.session_id)
    db.commit()

    return StocktakeCommitOut(check_id=check_id)


def check_inventory_existence_by_barcode(db: Session, payload: InventoryExistenceIn) -> InventoryExistenceOut:
    exists = repository.fetch_inventory_existence_by_barcode(db, payload.raw_barcode)
    return InventoryExistenceOut(exists=exists)
