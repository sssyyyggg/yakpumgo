# import asyncio
# import json

# from fastapi import APIRouter, Request
# from fastapi.responses import StreamingResponse

# from app.core.sse_broker import user_broker

# router = APIRouter(prefix="/sse", tags=["sse"])


# def format_sse(event_name: str, data: dict) -> str:
#     payload = json.dumps(data, ensure_ascii=False)
#     return f"event: {event_name}\ndata: {payload}\n\n"


# @router.get("/events")
# async def stream_events(request: Request):
#     async def event_stream():
#         queue = user_broker.register()
#         try:
#             # 마지막 이벤트가 있으면 최초 1회 밀어줌
#             if user_broker.last_event is not None:
#                 last = user_broker.last_event
#                 event_name = last.get("type", "message")
#                 yield format_sse(event_name, last)

#             while True:
#                 # 클라이언트가 끊기면 종료
#                 if await request.is_disconnected():
#                     break

#                 try:
#                     data = await asyncio.wait_for(queue.get(), timeout=15)
#                     event_name = data.get("type", "message")
#                     yield format_sse(event_name, data)
#                 except asyncio.TimeoutError:
#                     # keep-alive
#                     yield ": ping\n\n"
#         finally:
#             user_broker.unregister(queue)

#     return StreamingResponse(
#         event_stream(),
#         media_type="text/event-stream",
#         headers={"Cache-Control": "no-cache"},
#     )


# @router.get("/user")
# async def stream_user(request: Request):
#     """
#     기존 호환용.
#     예전 프론트가 /sse/user 를 쓰고 있어도 안 깨지게 남겨둠.
#     (통합 스트림은 /sse/events 를 사용)
#     """
#     async def event_stream():
#         queue = user_broker.register()
#         try:
#             while True:
#                 if await request.is_disconnected():
#                     break

#                 try:
#                     data = await asyncio.wait_for(queue.get(), timeout=15)
#                     yield format_sse("user", data)
#                 except asyncio.TimeoutError:
#                     yield ": ping\n\n"
#         finally:
#             user_broker.unregister(queue)

#     return StreamingResponse(
#         event_stream(),
#         media_type="text/event-stream",
#         headers={
#             "Cache-Control": "no-cache",
#             "Connection": "keep-alive",
#             "X-Accel-Buffering": "no",
#         },
#     )
