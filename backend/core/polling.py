"""Polls every server on its own, so that one that does not answer never delays the others."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable

logger = logging.getLogger("ipmideck.polling")


async def still_at(ctx, server: dict) -> bool:
    """False when a read ends after the server was removed or got another address: it says
    nothing about the machine that is there now.

    Ask right before keeping anything about the server, with no await in between: the removal
    clears it only once.
    """
    now = await ctx.db.fetchone("SELECT host FROM servers WHERE id = ?", (server["id"],))
    return bool(now) and now["host"] == server["host"]


class ServerPolls:
    """At most one poll at a time for each server.

    A loop starts what is due and goes on without waiting: a command to a server that is not
    there takes half a minute to give up, and in the meantime the readings of the others would
    get old enough for FanPilot to stop trusting them.
    """

    def __init__(self) -> None:
        self._tasks: dict[str, asyncio.Task] = {}
        self._again: set[str] = set()

    def start(
        self, server_id: str, poll: Callable[[], Awaitable[None]], again: bool = False
    ) -> None:
        """Poll a server, unless its last poll is still going. With ``again`` that one is followed
        by another: what it reads may be from before a command."""
        if server_id not in self._tasks:
            self._tasks[server_id] = asyncio.create_task(self._run(server_id, poll))
        elif again:
            self._again.add(server_id)

    async def _run(self, server_id: str, poll: Callable[[], Awaitable[None]]) -> None:
        try:
            await poll()
            while server_id in self._again:
                self._again.discard(server_id)
                await poll()
        except Exception:
            logger.exception("Poll of server %s failed", server_id)
        finally:
            self._again.discard(server_id)
            del self._tasks[server_id]

    async def stop(self) -> None:
        tasks = list(self._tasks.values())
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
