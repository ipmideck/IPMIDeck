"""A temperature that stays too high is announced once, not at every poll."""

from __future__ import annotations

from types import SimpleNamespace

import pytest

from backend.modules.sensors import tasks


class _Browsers:
    connection_count = 1

    def __init__(self):
        self.said = []

    async def broadcast_alert(self, **alert):
        self.said.append((alert["server_id"], alert["sensor"], alert["value"]))


@pytest.fixture
def ctx():
    tasks._announced.clear()
    yield SimpleNamespace(ws=_Browsers())
    tasks._announced.clear()


async def _read(ctx, value, name="CPU Temp", server_id="a"):
    reading = {"name": name, "type": "temperature", "value": value, "unit": "C"}
    await tasks._announce_heat(ctx, server_id, [reading])


async def test_one_alert_while_it_stays_hot(ctx):
    for value in (79.0, 80.0, 84.0, 79.0, 81.0):
        await _read(ctx, value)
    assert ctx.ws.said == [("a", "CPU Temp", 80.0)]


async def test_a_new_alert_after_it_cooled_down(ctx):
    for value in (85.0, 70.0, 82.0):
        await _read(ctx, value)
    assert [value for *_, value in ctx.ws.said] == [85.0, 82.0]


async def test_every_sensor_and_every_server_is_announced(ctx):
    await _read(ctx, 85.0)
    await _read(ctx, 85.0, name="CPU 2 Temp")
    await _read(ctx, 85.0, server_id="b")
    assert len(ctx.ws.said) == 3


async def test_it_waits_for_somebody_to_be_there(ctx):
    ctx.ws.connection_count = 0
    await _read(ctx, 85.0)
    assert ctx.ws.said == []
    ctx.ws.connection_count = 1
    await _read(ctx, 85.0)
    assert len(ctx.ws.said) == 1


async def test_a_deleted_server_is_forgotten(ctx):
    await _read(ctx, 85.0)
    await _read(ctx, 85.0, server_id="b")
    tasks.forget_server("a")
    assert tasks._announced == {("b", "CPU Temp")}
