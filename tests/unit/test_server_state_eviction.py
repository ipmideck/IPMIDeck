"""Deleting a server must not leave its state behind in memory."""

from __future__ import annotations

import pytest

import backend.main as bm
from backend.api import server_routes
from backend.modules.fanpilot import tasks as fanpilot_tasks
from backend.modules.power import routes as power_routes
from backend.modules.power import tasks as power_tasks
from backend.modules.sel import tasks as sel_tasks
from backend.modules.sensors import tasks as sensor_tasks


def _create_server(client) -> str:
    r = client.post("/api/servers", json={
        "name": "temporary", "host": "192.0.2.77",
        "username": "root", "password": "calvin", "vendor": "dell",
    })
    body = r.json()
    assert body.get("success") is True, body
    return body["server_id"]


def test_deleting_a_server_clears_every_tracker(client):
    server_id = _create_server(client)

    # Seed the state a running instance would have accumulated for this server.
    sensor_tasks._next_retry[server_id] = 123.0
    power_tasks._next_retry[server_id] = 123.0
    power_routes._last_command[server_id] = 123.0
    sel_tasks._last_seen_sel_id[server_id] = 7
    fanpilot_tasks._last_state[server_id] = {"mode": "auto"}
    fanpilot_tasks._garbage_counts[server_id] = 3
    bm.ws_manager._last_sensor[server_id] = {"Fan1": {"value": 2400}}
    bm.ws_manager._last_power[server_id] = {"status": "on"}

    assert client.delete(f"/api/servers/{server_id}").json()["success"] is True

    assert server_id not in sensor_tasks._next_retry
    assert server_id not in power_tasks._next_retry
    assert server_id not in power_routes._last_command
    assert server_id not in sel_tasks._last_seen_sel_id
    assert server_id not in fanpilot_tasks._last_state
    assert server_id not in fanpilot_tasks._garbage_counts
    # This one is a correctness bug as much as a memory one: cached readings for a
    # deleted server were replayed to every newly connected client.
    assert server_id not in bm.ws_manager._last_sensor
    assert server_id not in bm.ws_manager._last_power


def _nothing_kept(server_id: str) -> None:
    for tracker in (
        sensor_tasks._next_retry, power_tasks._next_retry, sel_tasks._last_seen_sel_id,
        bm.ws_manager._last_sensor, bm.ws_manager._last_power, bm.ws_manager._last_reachable,
    ):
        assert server_id not in tracker


@pytest.mark.parametrize("answers", [True, False])
@pytest.mark.parametrize("read", ["get_sensor_readings", "get_power_status", "get_sel"])
def test_a_read_that_ends_after_the_removal_keeps_nothing(client, monkeypatch, read, answers):
    server_id = _create_server(client)
    server = dict(client.portal.call(
        bm.db.fetchone, "SELECT * FROM servers WHERE id = ?", (server_id,)
    ))
    real = getattr(bm.ipmi_service, read)

    async def removed_meanwhile(*args):
        answer = await real(*args)
        await server_routes.delete_server(server_id)
        if not answers:
            raise TimeoutError
        return answer

    monkeypatch.setattr(bm.ipmi_service, read, removed_meanwhile)
    key = bm.auth.get_encryption_key()
    if read == "get_sel":
        client.portal.call(
            sel_tasks._poll_one_server, {**server, "username": "root", "password": "x"}
        )
    else:
        tasks = sensor_tasks if read == "get_sensor_readings" else power_tasks
        client.portal.call(tasks._poll_one_server, server, key)
    _nothing_kept(server_id)


def test_a_server_removed_while_its_readings_are_stored_keeps_nothing(client, monkeypatch):
    server_id = _create_server(client)
    server = dict(client.portal.call(
        bm.db.fetchone, "SELECT * FROM servers WHERE id = ?", (server_id,)
    ))
    real = sensor_tasks.mark_reachable

    async def removed_meanwhile(ctx, sid, online):
        if sid == server_id:
            await server_routes.delete_server(server_id)
        await real(ctx, sid, online)

    monkeypatch.setattr(sensor_tasks, "mark_reachable", removed_meanwhile)
    client.portal.call(sensor_tasks._poll_one_server, server, bm.auth.get_encryption_key())
    _nothing_kept(server_id)


def test_deleting_a_server_releases_its_command_lock(client):
    server_id = _create_server(client)
    bm.ipmi_service.forget_host("192.0.2.77")  # start from a known state
    if hasattr(bm.ipmi_service, "_host_locks"):
        bm.ipmi_service._get_host_lock("192.0.2.77")
        assert "192.0.2.77" in bm.ipmi_service._host_locks

    client.delete(f"/api/servers/{server_id}")

    if hasattr(bm.ipmi_service, "_host_locks"):
        assert "192.0.2.77" not in bm.ipmi_service._host_locks


def test_deleting_a_server_removes_its_event_log_bookmark(client):
    server_id = _create_server(client)
    # The second one is where earlier versions kept it.
    keys = (sel_tasks.bookmark_key(server_id), f"sel:last_seen_id:{server_id}")
    for key in keys:
        client.portal.call(bm.db.set_config, key, "42")

    client.delete(f"/api/servers/{server_id}")

    assert [client.portal.call(bm.db.get_config, key) for key in keys] == [None, None]


def test_deleting_a_server_that_does_not_exist_is_harmless(client):
    assert client.delete("/api/servers/no-such-server").json()["success"] is True


def test_a_command_for_an_unknown_server_leaves_no_entry(client):
    """The rate-limit key is a raw path segment, so this used to grow the table."""
    before = dict(power_routes._last_command)
    client.post("/api/modules/power/made-up-id/command", json={"action": "on"})
    assert "made-up-id" not in power_routes._last_command
    assert set(power_routes._last_command) == set(before)
