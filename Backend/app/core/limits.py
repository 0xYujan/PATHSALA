"""Limits how often one visitor can do something. Counts are kept in memory."""
import time
from collections import defaultdict

from fastapi import HTTPException, Request, status


class Limit:
    def __init__(self, limit: int, window: int):
        self.limit, self.window = limit, window
        self.times: dict[str, list[float]] = defaultdict(list)

    def reached(self, key: str) -> bool:
        recent = [t for t in self.times.get(key, []) if t > time.monotonic() - self.window]
        if recent:
            self.times[key] = recent
        else:
            self.times.pop(key, None)
        return len(recent) >= self.limit

    def add(self, key: str) -> None:
        if len(self.times) > 10_000:
            for old in list(self.times):
                self.reached(old)
        self.times[key].append(time.monotonic())

    def clear(self, key: str) -> None:
        self.times.pop(key, None)


def address_of(request: Request) -> str:
    return request.client.host if request.client else "unknown"


# High enough for a classroom that shares one connection.
forms = Limit(limit=40, window=60 * 60)


async def limit_forms(request: Request) -> None:
    address = address_of(request)
    if forms.reached(address):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many messages from this connection. Please try again in an hour.")
    forms.add(address)
