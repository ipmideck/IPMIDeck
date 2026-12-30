"""A server that does not answer never delays the readings of the others."""

from __future__ import annotations

import asyncio
import time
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


@pytest.fixture
def rounds(request, monkeypatch):
    """The sensor loop with two servers that answer at once and a round every 0.2 seconds, or
    every as many as the test asks for."""
    seen: list[tuple[float, str]] = []

    async def poll(server, key):
        seen.append((time.monotonic(), server["id"]))

    ctx = SimpleNamespace(
        db=_Db(),
        config=SimpleNamespace(
            ipmi=SimpleNamespace(poll_interval=getattr(request, "param", 0.2))
        ),
    )
    monkeypatch.setattr("backend.modules.get_ctx", lambda: ctx)
    monkeypatch.setattr("backend.main.auth", SimpleNamespace(get_encryption_key=lambda: b""))
    monkeypatch.setattr(sensor_tasks, "_poll_one_server", poll)
    monkeypatch.setattr(sensor_tasks, "_next_retry", {})
    monkeypatch.setattr(sensor_tasks, "_reads_to_come", {})
    return seen


no_other_round = pytest.mark.parametrize("rounds", [60], indirect=True)


def _reads(rounds, name: str) -> int:
    return [server for _, server in rounds].count(name)


async def _until_read(rounds, name: str, times: int, meanwhile=lambda: None) -> None:
    """Wait for this many reads, however slow the computer is."""
    async with asyncio.timeout(10):
        while _reads(rounds, name) < times:
            meanwhile()
            await asyncio.sleep(0.01)


async def _run_loop_for(seconds: float, meanwhile=None) -> None:
    task = asyncio.create_task(sensor_tasks.sensor_polling_loop())
    await asyncio.sleep(0.05)
    if meanwhile:
        await meanwhile()
    await asyncio.sleep(seconds)
    task.cancel()
    await asyncio.gather(task, return_exceptions=True)


@no_other_round
async def test_a_server_read_out_of_turn_does_not_read_the_others(rounds):
    async def wake_often():
        for times in range(2, 7):
            sensor_tasks.wake_loop("alive")
            await _until_read(rounds, "alive", times)

    await _run_loop_for(0, wake_often)
    assert _reads(rounds, "dead") == 1


async def test_a_server_read_out_of_turn_does_not_put_off_the_round_of_the_others(rounds):
    async def wake_all_the_time():
        await _until_read(rounds, "dead", 2, lambda: sensor_tasks.wake_loop("alive"))

    await _run_loop_for(0, wake_all_the_time)
    first, second = [t for t, name in rounds if name == "dead"][:2]
    assert second - first > 0.15, "the rounds are 0.2 seconds apart"


@no_other_round
async def test_all_the_servers_are_read_at_once_when_none_is_named(rounds):
    async def wake():
        sensor_tasks.wake_loop()
        await _until_read(rounds, "alive", 2)
        await _until_read(rounds, "dead", 2)

    await _run_loop_for(0.05, wake)
    assert sorted(name for _, name in rounds) == ["alive", "alive", "dead", "dead"]


# Far apart: on a busy computer two reads due at almost the same time become one.
@no_other_round
@pytest.mark.parametrize("changes", [1, 4])
async def test_the_new_speed_is_read_twice_after_the_last_change(rounds, monkeypatch, changes):
    monkeypatch.setattr(sensor_tasks, "_AFTER_CHANGE_SECONDS", (0.1, 0.7))

    async def change():
        for _ in range(changes):
            sensor_tasks.read_after_change("alive")
        await _until_read(rounds, "alive", 3)

    await _run_loop_for(0.2, change)
    assert (_reads(rounds, "alive"), _reads(rounds, "dead")) == (3, 1)


@no_other_round
async def test_a_removed_server_is_not_read_again(rounds, monkeypatch):
    monkeypatch.setattr(sensor_tasks, "_AFTER_CHANGE_SECONDS", (0.1, 0.2))

    async def change_and_remove():
        sensor_tasks.read_after_change("alive")
        sensor_tasks.forget_server("alive")

    await _run_loop_for(0.4, change_and_remove)
    assert _reads(rounds, "alive") == 1
    assert "alive" not in sensor_tasks._reads_to_come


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
