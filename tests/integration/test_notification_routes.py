"""The Telegram settings over HTTP, and what the running app reports to the notifier."""

from __future__ import annotations

import io
import json
import logging
import time
import zipfile

import pytest

import backend.main as bm
from backend.core import notifications
from backend.core.notifications import KINDS, notifier

URL = "/api/notifications/telegram"
SECRET = "Fake-token"  # the part of FakeTelegram.TOKEN nobody may ever see again


@pytest.fixture(autouse=True)
def _no_gathering(monkeypatch):
    monkeypatch.setattr(notifications, "GATHER_SECONDS", 0.05)
    monkeypatch.setattr(notifications, "BETWEEN_SECONDS", 0.05)


def _configure(client, fake_telegram, lang="en"):
    headers = {"Accept-Language": lang}
    assert client.put(URL, json={"token": fake_telegram.TOKEN}, headers=headers).json()["success"]
    answer = client.put(URL, json={"chat_id": "42", "chat_name": "Sam"}, headers=headers).json()
    assert answer["success"]
    return answer


def _wait_for(condition, seconds=5.0):
    end = time.monotonic() + seconds
    while not condition():
        assert time.monotonic() < end, "it never happened"
        time.sleep(0.02)


def _server(client) -> dict:
    return client.portal.call(bm.db.fetchone, "SELECT * FROM servers WHERE vendor = 'dell'")


def test_nothing_is_contacted_until_configured(client, fake_telegram):
    answer = client.get(URL).json()
    assert answer == {
        "success": True, "configured": False, "error": None, "enabled": True, "bot": "",
        "chat_id": "", "chat_name": "", "kinds": {**dict.fromkeys(KINDS, True), "power": False},
        "warnings": False, "servers": None,
    }
    assert client.post(f"{URL}/test").json()["error_code"] == "no_bot"
    assert client.post(f"{URL}/chats").json()["error_code"] == "no_bot"
    assert fake_telegram.calls == []


def test_from_the_token_to_the_test_message(client, fake_telegram):
    answer = client.put(URL, json={"token": f" {fake_telegram.TOKEN}\n"}).json()
    assert (answer["configured"], answer["bot"]) == (True, "test_deck_bot")
    assert client.post(f"{URL}/test").json()["error_code"] == "no_chat"
    assert client.post(f"{URL}/chats").json()["error_code"] == "no_chats"

    fake_telegram.replies["getUpdates"] = {"ok": True, "result": [
        {"message": {"chat": {"id": 42, "type": "private", "first_name": "Sam"}}},
    ]}
    chat = client.post(f"{URL}/chats").json()["chats"][0]
    assert (chat["id"], chat["name"], chat["type"]) == ("42", "Sam", "private")
    answer = client.put(URL, json={"chat_id": chat["id"], "chat_name": chat["name"]}).json()
    assert (answer["chat_id"], answer["chat_name"]) == ("42", "Sam")

    assert client.post(f"{URL}/test", headers={"Accept-Language": "it"}).json() == {"success": True}
    assert fake_telegram.sent == ["Questa è una prova di IPMIDeck: le notifiche arriveranno qui."]


def test_refusals_in_plain_words(client, fake_telegram):
    headers = {"Accept-Language": "it"}
    for token in ("nonsense", "123456789:" + "w" * 35, "x" * 5000):
        answer = client.put(URL, json={"token": token}, headers=headers).json()
        assert answer["success"] is False and answer["error_code"] == "bad_token"
        assert "BotFather" in answer["error"] and "Telegram non riconosce" in answer["error"]
    assert client.get(URL).json()["configured"] is False  # a refused token is not kept
    assert client.put(URL, json={"chat_id": "my chat"}).json()["error_code"] == "bad_chat"

    _configure(client, fake_telegram)
    fake_telegram.replies["sendMessage"] = 403, {
        "ok": False, "description": "Forbidden: bot can't initiate conversation with a user",
    }
    answer = client.post(f"{URL}/test").json()
    assert answer["error_code"] == "blocked" and "press Start" in answer["error"]


def test_choices_are_kept_and_the_rest_is_left_alone(client, fake_telegram):
    _configure(client, fake_telegram)
    client.put(URL, json={"kinds": {"power": True, "fans": False}, "servers": ["a"]})
    answer = client.put(URL, json={"warnings": True}).json()
    assert answer["kinds"] == {**dict.fromkeys(KINDS, True), "fans": False}
    assert (answer["servers"], answer["warnings"], answer["chat_name"]) == (["a"], True, "Sam")
    assert client.put(URL, json={"servers": None}).json()["servers"] is None
    assert client.put(URL, json={"kinds": {"weather": True}}).status_code == 422
    client.put(URL, json={}, headers={"Accept-Language": "de"})
    assert notifier.settings["lang"] == "de"

    answer = client.delete(URL).json()
    assert (answer["configured"], answer["chat_id"], answer["warnings"]) == (False, "", False)


def test_the_token_never_comes_back(client, fake_telegram, caplog, monkeypatch, tmp_path):
    seen = []
    with caplog.at_level(logging.DEBUG):
        for request in (
            lambda: client.put(URL, json={"token": fake_telegram.TOKEN}),
            lambda: client.put(URL, json={"chat_id": "42"}),
            lambda: client.post(f"{URL}/test"),
            lambda: client.post(f"{URL}/chats"),
            lambda: client.get(URL),
            lambda: client.get("/api/system/app-config/telegram.token_enc"),
            lambda: client.get("/api/system/app-config/telegram.settings"),
            lambda: client.get("/api/config"),
            lambda: client.get("/api/logs"),
        ):
            seen.append(request().text)
        # And when Telegram cannot be reached.
        monkeypatch.setattr("backend.core.telegram.API_BASE", "http://127.0.0.1:9")
        seen.append(client.post(f"{URL}/test").text)
        seen.append(client.put(URL, json={"token": fake_telegram.TOKEN}).text)
        client.portal.call(notifier.fans_not_returned, _server(client)["id"])
        _wait_for(lambda: notifier.last_error == "no_connection", seconds=20)
        seen.append(client.get(URL).text)
    assert "key_not_allowed" in seen[5] and "key_not_allowed" in seen[6]
    assert "api.telegram.org" in json.loads(seen[-1])["error"]
    assert SECRET not in "".join(seen) + caplog.text + repr(notifier)

    backup = zipfile.ZipFile(io.BytesIO(client.post("/api/system/backup").content))
    assert "ipmideck.db" in " ".join(backup.namelist())
    for name in backup.namelist():
        assert SECRET.encode() not in backup.read(name), name
    for path in tmp_path.rglob("*"):
        if path.is_file():
            assert SECRET.encode() not in path.read_bytes(), path.name


def test_needs_the_login_and_the_own_origin(client_auth, fake_telegram):
    for method, url in (
        ("GET", URL), ("PUT", URL), ("DELETE", URL),
        ("POST", f"{URL}/chats"), ("POST", f"{URL}/test"),
    ):
        assert client_auth.request(method, url, json={}).status_code == 401
    foreign = {"Origin": "http://elsewhere.example"}
    assert client_auth.put(URL, json={}, headers=foreign).status_code == 403


# --- What the running app reports ---

def test_power_command_from_the_app_is_not_news(client, fake_telegram):
    server = _server(client)
    _configure(client, fake_telegram)
    notifier._power[server["id"]] = "on"
    assert client.post(
        f"/api/modules/power/{server['id']}/command", json={"action": "off"}
    ).json()["success"]
    notifier.power(server["id"], "off")
    assert notifier._pending == [] and fake_telegram.sent == []


def test_fail_safe_and_safety_limit_reach_telegram(client, fake_telegram):
    from backend.modules import get_ctx
    from backend.modules.fanpilot import tasks

    server = _server(client)
    _configure(client, fake_telegram)

    async def over_the_limit():
        ctx = get_ctx()
        now = "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, " \
              "status) VALUES (?, 'CPU X', 'temperature', 91, 'C', 'ok')"
        await ctx.db.execute(now, (server["id"],))
        await ctx.db.commit()
        row = {
            **server, "curve_points": '[{"temp": 30, "speed": 20}, {"temp": 80, "speed": 90}]',
            "hysteresis": 3, "safety_threshold": 85, "source_sensor": "CPU X",
            "source_sensors": None, "sensor_mode": "max", "profile_name": "Test",
        }
        return await tasks._curve_target(ctx, row, "test-key", 120, True)

    speed, _, over = client.portal.call(over_the_limit)
    assert (speed, over) == (100, True)
    _wait_for(lambda: any("safety limit" in text for text in fake_telegram.sent))
    assert "91 °C (limit 85 °C)" in fake_telegram.sent[-1]

    async def fail_safe():
        await tasks._recover_to_bmc_auto(
            get_ctx(), server["id"], server["host"], server["username_enc"],
            server["password_enc"], reason="sensor_stale", vendor="dell",
        )

    client.portal.call(fail_safe)
    _wait_for(lambda: any("Fan control stopped" in text for text in fake_telegram.sent))
    assert "Fans at 100%" in fake_telegram.sent[-1]
    assert server["host"] not in "".join(fake_telegram.sent)


def test_a_new_entry_of_the_event_log_reaches_telegram(client, fake_telegram):
    from backend.modules import get_ctx
    from backend.modules.sel import tasks

    server = _server(client)
    _configure(client, fake_telegram)

    async def two_reads():
        old = {"event_id": "1", "sensor_name": "Old", "event_type": "Failure", "severity": "critical"}
        new = {**old, "event_id": "2", "sensor_name": "PS2 Status"}
        await tasks.set_bookmark(server["id"], 1)
        await tasks._announce_new_events(get_ctx(), server["id"], [old, new])

    client.portal.call(two_reads)
    _wait_for(lambda: fake_telegram.sent)
    assert "Event log, critical: PS2 Status · Failure" in fake_telegram.sent[0]
    assert "Old" not in fake_telegram.sent[0]


def test_a_deleted_server_is_forgotten(client, fake_telegram):
    server = _server(client)
    _configure(client, fake_telegram)
    notifier._power[server["id"]] = "on"
    client.delete(f"/api/servers/{server['id']}")
    assert server["id"] not in notifier._power
