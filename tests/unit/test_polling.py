"""A server that does not answer never delays the readings of the others."""

from __future__ import annotations

import asyncio
from types import SimpleNamespace

import pytest

from backend.core.polling import ServerPolls
from backend.modules.power import tasks as power_tasks
from backend.modules.sensors import tasks as sensor_tasks


class _Db:
    async def fetchall(self, *args):
        return [{"id": name, "host": name} for name in ("dead", "alive")]


@pytest.fixture
def loops(monkeypatch):
    """The two loops with no hardware: "dead" never answers, "alive" answers at once."""
    seen: list[str] = []

    async def poll(server, key):
        seen.append(server["id"])
        if server["id"] == "dead":
            await asyncio.Event().wait()

    ctx = SimpleNamespace(
        db=_Db(),
        config=SimpleNamespace(ipmi=SimpleNamespace(poll_interval=0.01, power_poll_interval=0.01)),
    )
    monkeypatch.setattr("backend.modules.get_ctx", lambda: ctx)
    monkeypatch.setattr("backend.main.auth", SimpleNamespace(get_encryption_key=lambda: b""))
    for tasks in (sensor_tasks, power_tasks):
        monkeypatch.setattr(tasks, "_poll_one_server", poll)
        monkeypatch.setattr(tasks, "_next_retry", {})
    return seen


@pytest.mark.parametrize("loop", [
    sensor_tasks.sensor_polling_loop, power_tasks.power_status_loop,
])
async def test_a_dead_server_does_not_hold_back_the_others(loops, loop):
    before = asyncio.all_tasks()
    task = asyncio.create_task(loop())
    async with asyncio.timeout(5):
        while loops.count("alive") < 3:
            await asyncio.sleep(0.01)
    assert loops.count("dead") == 1, "its first poll is still going"
    task.cancel()
    await asyncio.gather(task, return_exceptions=True)
    assert asyncio.all_tasks() == before, "nothing is left behind"


async def test_a_poll_asked_for_while_one_is_going_comes_after_it():
    polls, answer, seen = ServerPolls(), asyncio.Event(), []

    async def poll():
        seen.append(answer.is_set())
        await answer.wait()

    polls.start("a", poll)
    await asyncio.sleep(0)
    polls.start("a", poll)
    polls.start("a", poll, again=True)
    polls.start("a", poll, again=True)
    answer.set()
    await asyncio.sleep(0.01)
    assert seen == [False, True]
    polls.start("a", poll)
    await asyncio.sleep(0.01)
    assert seen == [False, True, True]


async def test_a_poll_that_fails_leaves_the_server_free_for_the_next():
    polls, seen = ServerPolls(), []

    async def poll():
        seen.append(1)
        raise RuntimeError("no")

    for _ in range(2):
        polls.start("a", poll)
        await asyncio.sleep(0.01)
    assert len(seen) == 2
