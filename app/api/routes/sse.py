import asyncio
import json
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.core.sse_broker import user_broker

router = APIRouter(prefix="/sse", tags=["sse"])


@router.get("/events")
async def sse_events(request: Request):
    queue = user_broker.register()

    async def event_generator():
        try:
            # 마지막 이벤트가 있으면 최초 1회 전달
            if user_broker.last_event:
                yield f"event: {user_broker.last_event['type']}\n"
                yield f"data: {json.dumps(user_broker.last_event, ensure_ascii=False)}\n\n"

            while True:
                if await request.is_disconnected():
                    break

                try:
                    event = await asyncio.wait_for(queue.get(), timeout=15)
                    yield f"event: {event['type']}\n"
                    yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
                except asyncio.TimeoutError:
                    yield ": ping\n\n"
        finally:
            user_broker.unregister(queue)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
