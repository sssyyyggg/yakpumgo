import asyncio
from typing import Optional


class SSEBroker:
    def __init__(self) -> None:
        self._subscribers: set[asyncio.Queue] = set()
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        self._last_event: Optional[dict] = None

    @property
    def last_event(self) -> Optional[dict]:
        return self._last_event

    def register(self) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        self._subscribers.add(queue)
        try:
            self._loop = asyncio.get_running_loop()
        except RuntimeError:
            pass
        return queue

    def unregister(self, queue: asyncio.Queue) -> None:
        self._subscribers.discard(queue)

    def publish(self, event: dict, *, persist_last: bool = True) -> None:
        if persist_last:
            self._last_event = event

        if self._loop is not None and self._loop.is_running():
            for queue in list(self._subscribers):
                self._loop.call_soon_threadsafe(queue.put_nowait, event)
            return

        for queue in list(self._subscribers):
            queue.put_nowait(event)

    def clear_last_event(self) -> None:
        self._last_event = None


user_broker = SSEBroker()
