"""The power commands: one at a time for each server, and no state shown before it is true."""

from __future__ import annotations

import asyncio

import pytest

import backend.main as bm
from backend.modules.power import routes as power

SERVER = "demo-dell"


@pytest.fixture(autouse=True)
def _fresh():
    power._last_command.clear()
    yield
    power._last_command.clear()  # the pause would reach the test after this one


@pytest.fixture
def sent(client, monkeypatch):
    """The commands that reach the BMC. ``sent.during`` runs while one is being carried out."""
    class Sent(list):
        during = staticmethod(lambda: asyncio.sleep(0.05))

    sent = Sent()

    async def power_command(host, user, password, action):
        sent.append(action)
        await sent.during()
        return "ok"

    monkeypatch.setattr(bm.ipmi_service, "power_command", power_command)
    return sent


async def _ask(action, server=SERVER):
    return await power.power_command(server, power.PowerAction(action=action), "en")


def test_of_the_commands_sent_together_one_runs(client, sent):
    async def together(*actions):
        return await asyncio.gather(*(_ask(action) for action in actions))

    answers = client.portal.call(together, "reset", "reset", "off", "on", "reset", "reset")
    assert sent == ["reset"]
    assert [a["success"] for a in answers] == [True] + [False] * 5
    assert {a["error"] for a in answers[1:]} == {power.t("power_too_soon", "en")}


def test_the_pause_counts_from_the_end_of_a_command(client, sent, monkeypatch):
    now = [1000.0]
    monkeypatch.setattr(power.time, "time", lambda: now[0])
    seen = []

    async def slow():
        if len(sent) == 1:
            now[0] += 20
            seen.append(await _ask("off"))

    sent.during = slow
    assert client.portal.call(_ask, "on")["success"] is True
    assert seen[0]["success"] is False, "one while another is going on"
    now[0] += power.RATE_LIMIT_SECONDS - 1
    assert client.portal.call(_ask, "off")["success"] is False
    now[0] += 1
    assert client.portal.call(_ask, "off")["success"] is True
    assert sent == ["on", "off"]


def test_a_failed_command_does_not_block_the_next_for_good(client, sent, monkeypatch):
    now = [1000.0]
    monkeypatch.setattr(power.time, "time", lambda: now[0])

    async def broken():
        raise TimeoutError

    sent.during = broken
    assert client.portal.call(_ask, "on")["success"] is False
    now[0] += power.RATE_LIMIT_SECONDS
    client.portal.call(_ask, "on")
    assert sent == ["on", "on"]


def test_no_entry_stays_for_a_server_that_is_not_there(client, sent):
    assert client.portal.call(_ask, "on", "made-up")["success"] is False
    assert client.portal.call(_ask, "explode")["success"] is False
    assert power._last_command == {}

    async def deleted_meanwhile():
        power.forget_server(SERVER)

    sent.during = deleted_meanwhile
    client.portal.call(_ask, "on")
    assert sent == ["on"] and power._last_command == {}


@pytest.mark.parametrize("action, told", [
    ("on", ["on"]), ("off", ["off"]), ("reset", ["on"]), ("cycle", ["on"]),
    # It takes its time to go off, and may refuse to: the next read of its state says it.
    ("soft", []),
])
def test_what_the_browsers_are_told(client, sent, monkeypatch, action, told):
    said = []

    async def broadcast(server_id, status):
        said.append(status)

    async def first_read():
        while SERVER not in bm.ws_manager._last_power:
            await asyncio.sleep(0.01)

    client.portal.call(first_read)  # which would be told in the middle of the command

    monkeypatch.setattr(bm.ws_manager, "broadcast_power_status", broadcast)
    assert client.portal.call(_ask, action)["success"] is True
    assert said == told
