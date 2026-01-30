import asyncio
import json
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.core.sse_broker import user_broker

router = APIRouter(prefix="/sse", tags=["sse"])


def format_sse(event_name: str, data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False)
    return f"event: {event_name}\ndata: {payload}\n\n"


@router.get("/events")
async def sse_events(request: Request):
    async def event_generator():
        queue = user_broker.register()
        print("SSE connected")
        try:
            # 마지막 이벤트가 있으면 최초 1회 전달
            if user_broker.last_event:
                last = user_broker.last_event
                event_name = last.get("type", "message")
                yield format_sse(event_name, last)

            while True:
                # 클라이언트가 끊기면 종료
                if await request.is_disconnected():
                    break

                try:
                    event = await asyncio.wait_for(queue.get(), timeout=15)
                    event_name = event.get("type", "message")
                    yield format_sse(event_name, event)
                except asyncio.TimeoutError:
                    yield ": ping\n\n"
        finally:
            user_broker.unregister(queue)
            print("SSE disconnected")
            
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
