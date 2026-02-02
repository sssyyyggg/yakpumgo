from __future__ import annotations

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.domains.logs import repository
from app.domains.logs.schemas import (
    LogCategory,
    LogDetailOut,
    LogListItemOut,
    LogsListOut,
    TimelineItemOut,
)


TYPE_TO_CATEGORY = {
    repository.TYPE_SESSION: LogCategory.SESSION,
    repository.TYPE_TEMP_ACTION: LogCategory.TEMP_ACTION,
    repository.TYPE_HANDOVER: LogCategory.HANDOVER,
    repository.TYPE_INVENTORY_CHECK: LogCategory.INVENTORY_CHECK,
}


def encode_log_id(type_code: int, source_pk: int) -> int:
    return int(type_code) * repository.ENCODE_BASE + int(source_pk)


def decode_log_id(log_id: int) -> tuple[int, int]:
    type_code = int(log_id // repository.ENCODE_BASE)
    source_pk = int(log_id % repository.ENCODE_BASE)
    return type_code, source_pk


def list_logs(
    db: Session,
    *,
    days: int,
    mode: str | None,
    page: int,
    size: int,
) -> LogsListOut:
    limit = size
    offset = (page - 1) * size

    total = repository.fetch_logs_total(db, days=days, mode=mode)
    rows = repository.fetch_logs_page(db, days=days, mode=mode, limit=limit, offset=offset)

    items: list[LogListItemOut] = []
    for r in rows:
        type_code = int(r["type_code"])
        source_pk = int(r["source_pk"])
        category = TYPE_TO_CATEGORY.get(type_code)
        if not category:
            continue

        items.append(
            LogListItemOut(
                id=encode_log_id(type_code, source_pk),
                category=category,
                occurred_at=r["occurred_at"].isoformat(),
                title=r["title"],
                badge=r.get("badge"),
                msg=r["msg"],
                user_id=r.get("user_id"),
                user_name=r.get("user_name"),
                session_id=r.get("session_id"),
                mode=r.get("mode"),
            )
        )

    return LogsListOut(total=total, logs=items)


def get_log_detail(db: Session, *, log_id: int) -> LogDetailOut:
    type_code, source_pk = decode_log_id(log_id)
    category = TYPE_TO_CATEGORY.get(type_code)
    if not category:
        raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})

    if type_code == repository.TYPE_SESSION:
        session_id = repository.fetch_session_id_by_hash(db, hashed_pk=source_pk, days=30)
        if not session_id:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})
        return _build_session_detail(db, log_id=log_id, session_id=session_id)

    if type_code == repository.TYPE_TEMP_ACTION:
        row = repository.fetch_temp_action_detail(db, action_id=source_pk)
        if not row:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})
        return _build_temp_action_detail(log_id=log_id, row=row)

    if type_code == repository.TYPE_HANDOVER:
        row = repository.fetch_handover_detail(db, responsibility_id=source_pk)
        if not row:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})
        return _build_handover_detail(log_id=log_id, row=row)

    if type_code == repository.TYPE_INVENTORY_CHECK:
        data = repository.fetch_inventory_check_detail(db, check_id=source_pk)
        if not data:
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})
        return _build_inventory_check_detail(log_id=log_id, data=data)

    raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})


def _build_session_detail(db: Session, *, log_id: int, session_id: str) -> LogDetailOut:
    info = repository.fetch_session_info(db, session_id=session_id)
    if not info:
        raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "msg": "로그 없음"})

    scans = repository.fetch_session_scans(db, session_id=session_id)
    inv_checks = repository.fetch_session_inventory_checks(db, session_id=session_id)

    timeline: list[TimelineItemOut] = [
        TimelineItemOut(
            time=info["started_at"].isoformat(),
            act="TAG",
            label=f"{info['user_name']} 카드 태깅",
        )
    ]

    for s in scans:
        detail_parts: list[str] = []
        if s.get("remaining_value") is not None:
            detail_parts.append(f"remaining={s['remaining_value']}")
        if s.get("note"):
            detail_parts.append(f"note={s['note']}")

        timeline.append(
            TimelineItemOut(
                time=s["time"].isoformat(),
                act="SCAN",
                label=f"{s['item_name']} 스캔",
                detail=", ".join(detail_parts) if detail_parts else None,
                meta={
                    "barcode_id": s.get("barcode_id"),
                    "item_name": s.get("item_name"),
                    "remaining_value": s.get("remaining_value"),
                },
            )
        )

    for ic in inv_checks:
        timeline.append(
            TimelineItemOut(
                time=ic["performed_at"].isoformat(),
                act="INVENTORY_CHECK",
                label="전수조사 실시",
                meta={"check_id": ic["check_id"]},
            )
        )

    if info.get("ended_at"):
        timeline.append(
            TimelineItemOut(
                time=info["ended_at"].isoformat(),
                act="COMMIT",
                label="세션 커밋 완료",
            )
        )

    badge = "출고" if info["mode"] == "OUTBOUND" else ("입고" if info["mode"] == "INBOUND" else "관리")

    return LogDetailOut(
        logId=log_id,
        category=LogCategory.SESSION,
        title="세션 타임라인",
        badge=badge,
        session_id=info["session_id"],
        mode=info["mode"],
        user_id=info["user_id"],
        user_name=info["user_name"],
        start_at=info["started_at"].isoformat(),
        end_at=info["ended_at"].isoformat() if info.get("ended_at") else None,
        timeline=timeline,
    )


def _build_temp_action_detail(*, log_id: int, row: dict) -> LogDetailOut:
    timeline: list[TimelineItemOut] = [
        TimelineItemOut(
            time=row["start_recorded_at"].isoformat(),
            act="EVENT_START",
            label=f"이탈 시작 ({row['event_type']})",
            detail=f"{row['start_temperature']}℃",
        ),
        TimelineItemOut(
            time=row["action_at"].isoformat(),
            act="ACTION",
            label=f"조치: {row['action_type']}",
            detail=row.get("action_note"),
            meta={"status": row.get("status"), "event_id": row.get("event_id")},
        ),
    ]
    if row.get("end_recorded_at"):
        timeline.append(
            TimelineItemOut(
                time=row["end_recorded_at"].isoformat(),
                act="EVENT_END",
                label="복구",
                detail=f"{row['end_temperature']}℃",
            )
        )

    return LogDetailOut(
        logId=log_id,
        category=LogCategory.TEMP_ACTION,
        title="온도 이벤트 조치 상세",
        badge=row.get("action_type"),
        session_id=row.get("session_id"),
        mode=None,
        user_id=row.get("user_id"),
        user_name=row.get("user_name"),
        start_at=row["start_recorded_at"].isoformat(),
        end_at=row["end_recorded_at"].isoformat() if row.get("end_recorded_at") else None,
        timeline=timeline,
    )


def _build_handover_detail(*, log_id: int, row: dict) -> LogDetailOut:
    timeline: list[TimelineItemOut] = []

    if row.get("started_at"):
        timeline.append(
            TimelineItemOut(time=row["started_at"].isoformat(), act="RESP_START", label="책임 시작")
        )

    timeline.append(
        TimelineItemOut(
            time=row["created_at"].isoformat(),
            act="HANDOVER",
            label="인수인계 등록",
            detail=row.get("summary"),
            meta={"memo": row.get("memo"), "check_id": row.get("check_id")},
        )
    )

    if row.get("ended_at"):
        timeline.append(
            TimelineItemOut(time=row["ended_at"].isoformat(), act="RESP_END", label="책임 종료")
        )

    return LogDetailOut(
        logId=log_id,
        category=LogCategory.HANDOVER,
        title="인수인계 상세",
        badge="담당자변경",
        session_id=None,
        mode=None,
        user_id=row.get("user_id"),
        user_name=row.get("user_name"),
        start_at=row["started_at"].isoformat() if row.get("started_at") else None,
        end_at=row["ended_at"].isoformat() if row.get("ended_at") else None,
        timeline=timeline,
    )


def _build_inventory_check_detail(*, log_id: int, data: dict) -> LogDetailOut:
    head = data["head"]
    mismatches = data["mismatches"]

    timeline: list[TimelineItemOut] = [
        TimelineItemOut(
            time=head["performed_at"].isoformat(),
            act="INVENTORY_CHECK",
            label="전수조사 실시",
            meta={"check_id": head["check_id"]},
        )
    ]

    for m in mismatches:
        timeline.append(
            TimelineItemOut(
                time=head["performed_at"].isoformat(),
                act="MISMATCH",
                label=f"{m['item_name']} 불일치",
                detail=f"system={m['system_remaining_value']}, counted={m['counted_remaining_value']}",
                meta={"item_id": m["item_id"]},
            )
        )

    return LogDetailOut(
        logId=log_id,
        category=LogCategory.INVENTORY_CHECK,
        title="재고 불일치 상세",
        badge="일일실사",
        session_id=head.get("session_id"),
        mode="MANAGE",
        user_id=head.get("user_id"),
        user_name=head.get("user_name"),
        start_at=head["performed_at"].isoformat(),
        end_at=None,
        timeline=timeline,
    )
