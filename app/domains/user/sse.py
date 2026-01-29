import asyncio
import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.core.sse_broker import user_broker

router = APIRouter(prefix="/sse", tags=["sse"])


def format_sse(data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False)
    return f"event: user\ndata: {payload}\n\n"


@router.get("/user")
async def stream_user():
    async def event_stream():
        queue = user_broker.register()
        try:
            if user_broker.last_event is not None:
                yield format_sse(user_broker.last_event)
            while True:
                data = await queue.get()
                yield format_sse(data)
        except asyncio.CancelledError:
            raise
        finally:
            user_broker.unregister(queue)

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache"},
    )
