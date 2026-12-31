"""What other systems can reach with a key: over MCP and over plain web requests."""

from __future__ import annotations

import asyncio
import base64
import json
import time

import pytest

import backend.main as bm
from backend.integrations import keys
from backend.modules.power import routes as power

URL = "/api/integrations"
READING = {
    "CPU Temp": {"value": 61.0, "unit": "degrees C", "status": "ok", "type": "temperature"},
    "Inlet Temp": {"value": 22.0, "unit": "degrees C", "status": "ok", "type": "temperature"},
    "Pwr Consumption": {"value": 140.0, "unit": "Watts", "status": "ok", "type": "power"},
}
EVERYTHING = list(keys.PERMISSIONS)


@pytest.fixture(autouse=True)
def _fresh():
    power._last_command.clear()
    keys._recent.clear()


def _key(client, allow=(), servers=None, name="Home") -> dict:
    """Turn the integrations on, make a key and answer with the header that uses it."""
    client.put(URL, json={"enabled": True})
    # Not through the page, which makes no key while the login is off, as it is in most tests.
    _, secret = client.portal.call(keys.create_key, bm.db, name, list(allow), servers)
    return {"Authorization": f"Bearer {secret}"}


def _log_in(client) -> None:
    client.post("/api/auth/setup", json={"username": "admin", "password": "correct horse battery"})


def _servers(client) -> list[dict]:
    return client.portal.call(bm.db.fetchall, "SELECT * FROM servers ORDER BY created_at")


def _read(client, server: dict, online=1, on="on", readings=READING) -> None:
    """The last readings of a server, as its poll leaves them."""
    async def leave():
        await bm.ws_manager.broadcast_sensor_update(server["id"], readings, "2026-01-01T10:00:00+00:00")
        await bm.ws_manager.broadcast_power_status(server["id"], on)
        await bm.db.execute("UPDATE servers SET is_online = ? WHERE id = ?", (online, server["id"]))
        await bm.db.commit()
    client.portal.call(leave)


def _old(client, headers, method, params=None, **more):
    """A request of a client that speaks the older protocol."""
    body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}, **more}
    return client.post("/mcp", json=body, headers=headers)


def _now(client, headers, method, params=None, version="2026-07-28", **changed):
    """A request of a client that speaks the current one."""
    params = {**(params or {}), "_meta": {
        "io.modelcontextprotocol/protocolVersion": version,
        "io.modelcontextprotocol/clientCapabilities": {},
    }}
    says = {"MCP-Protocol-Version": version, "Mcp-Method": method}
    if "name" in params:
        says["Mcp-Name"] = params["name"]
    says = {k: v for k, v in {**says, **changed}.items() if v is not None}
    body = {"jsonrpc": "2.0", "id": "a", "method": method, "params": params}
    return client.post("/mcp", json=body, headers={**headers, **says})


def _tool(client, headers, name, **arguments) -> dict:
    answer = _old(client, headers, "tools/call", {"name": name, "arguments": arguments})
    assert answer.status_code == 200
    return answer.json()["result"]


# --- the keys ------------------------------------------------------------------------------


def test_nothing_answers_until_it_is_turned_on(client):
    state = client.get(URL).json()
    assert (state["enabled"], state["keys"], state["log"]) == (False, [], [])
    headers = _key(client)
    assert client.get("/api/v1/servers", headers=headers).status_code == 200
    client.put(URL, json={"enabled": False})
    assert client.get("/api/v1/servers", headers=headers).status_code == 403
    assert _old(client, headers, "tools/list").status_code == 403


def test_the_secret_is_shown_once_and_never_stored(client_auth):
    client = client_auth
    _log_in(client)
    client.put(URL, json={"enabled": True})
    made = client.post(f"{URL}/keys", json={"name": "  Home  ", "allow": ["power_on"]}).json()
    assert made["keys"][0]["name"] == "Home"
    assert "secret" not in client.get(URL).text
    row = client.portal.call(bm.db.fetchone, "SELECT * FROM api_keys")
    assert made["secret"] not in str(row)


@pytest.mark.parametrize("header", [None, "Bearer ", "Bearer ipmideck_wrong", "Basic {secret}"])
def test_a_wrong_key_is_refused(client, header):
    secret = _key(client)["Authorization"].removeprefix("Bearer ")
    headers = {"Authorization": header.format(secret=secret)} if header else {}
    answer = client.get("/api/v1/servers", headers=headers)
    assert (answer.status_code, answer.headers["www-authenticate"]) == (401, "Bearer")
    assert _old(client, headers, "tools/list").status_code == 401


def test_the_login_and_the_keys_do_not_replace_each_other(client_auth):
    """A key opens nothing but its own addresses, and the login does not open those."""
    client = client_auth
    _log_in(client)
    headers = _key(client)
    assert client.get("/api/v1/servers").status_code == 401
    client.cookies.clear()
    assert client.get("/api/v1/servers", headers=headers).status_code == 200
    for address in (URL, "/api/servers", "/api/modules/power/x/status"):
        assert client.get(address, headers=headers).status_code == 401
    assert client.post(f"{URL}/keys", json={"name": "x"}, headers=headers).status_code == 401


def test_a_deleted_key_stops_at_once_and_a_changed_one_changes(client_auth):
    client = client_auth
    _log_in(client)
    headers = _key(client)
    key_id = client.get(URL).json()["keys"][0]["id"]
    changed = client.put(f"{URL}/keys/{key_id}", json={"name": "New", "allow": ["fans"]}).json()
    assert (changed["keys"][0]["name"], changed["keys"][0]["allow"]) == ("New", ["fans"])
    assert "set_fans" in _old(client, headers, "tools/list").text
    assert client.delete(f"{URL}/keys/{key_id}").json()["keys"] == []
    assert client.get("/api/v1/servers", headers=headers).status_code == 401
    assert client.put(f"{URL}/keys/{key_id}", json={"name": "New"}).status_code == 404


@pytest.mark.parametrize("body", [
    {"name": "   "}, {"name": "x" * 65}, {"name": "\ud800"}, {"name": "x", "allow": ["all"]},
    {"name": "x", "servers": "all"}, {},
])
def test_a_key_of_the_wrong_shape_is_refused(client, body):
    # Written here, because the test client cannot send half a character.
    answer = client.post(f"{URL}/keys", content=json.dumps(body),
                         headers={"Content-Type": "application/json"})
    assert answer.status_code == 422


def test_with_the_login_off_no_key_is_made_or_given_more(client):
    """Any page the browser opens could be the one asking."""
    first, second = (s["id"] for s in _servers(client)[:2])
    refused = client.post(f"{URL}/keys", json={"name": "x"})
    assert refused.status_code == 409 and "login" in refused.json()["detail"]
    _key(client, ["fans"], servers=[first])
    address = f"{URL}/keys/{client.get(URL).json()['keys'][0]['id']}"

    def change(allow, servers):
        body = {"name": "New", "allow": allow, "servers": servers}
        return client.put(address, json=body).status_code

    assert change(["fans", "power_on"], [first]) == 409
    assert change(["fans"], [first, second]) == 409
    assert change(["fans"], None) == 409
    key = client.get(URL).json()["keys"][0]
    assert (key["name"], key["allow"], key["servers"]) == ("Home", ["fans"], [first])
    assert change(["fans"], [first]) == 200
    assert change([], []) == 200
    assert client.put(f"{URL}/keys/none", json={"name": "x"}).status_code == 404
    assert client.delete(address).json()["keys"] == []


def test_a_key_that_asks_too_often_waits(client, monkeypatch):
    headers = _key(client)
    monkeypatch.setattr(keys, "_REQUESTS_PER_MINUTE", 2)
    monkeypatch.setattr(keys.time, "time", lambda: 1000.0)
    asked = [client.get("/api/v1/servers", headers=headers).status_code for _ in range(3)]
    assert asked == [200, 200, 429]


def test_the_last_use_is_shown(client):
    headers = _key(client)
    assert client.get(URL).json()["keys"][0]["last_used_at"] is None
    client.get("/api/v1/servers", headers=headers)
    assert client.get(URL).json()["keys"][0]["last_used_at"]


# --- what a key reads -----------------------------------------------------------------------


def test_the_state_of_a_server(client):
    headers, server = _key(client), _servers(client)[0]
    _read(client, server)
    state = client.get(f"/api/v1/servers/{server['name'].upper()}", headers=headers).json()
    assert (state["id"], state["reachable"], state["power"]) == (server["id"], True, "on")
    assert state["hottest"] == {"sensor": "CPU Temp", "celsius": 61.0}
    assert state["watts"] == 140.0
    assert state["sensors"]["Inlet Temp"]["value"] == 22.0
    listed = client.get("/api/v1/servers", headers=headers).json()["servers"]
    assert len(listed) == len(_servers(client)) and "sensors" not in listed[0]


def test_old_readings_do_not_pass_for_current_ones(client):
    headers, server = _key(client), _servers(client)[0]
    _read(client, server, online=0)
    state = client.get(f"/api/v1/servers/{server['id']}", headers=headers).json()
    assert (state["reachable"], state["power"], state["watts"]) == (False, "unknown", None)
    assert state["sensors"] == {} and state["hottest"] is None and state["read_at"] is None


def test_nothing_private_goes_out(client):
    headers, server = _key(client, EVERYTHING), _servers(client)[0]
    answers = client.get("/api/v1/servers", headers=headers).text + str(
        _tool(client, headers, "get_server", server=server["id"])
    )
    assert server["host"] not in answers and "enc" not in answers


def test_a_key_for_some_servers_does_not_know_the_others(client):
    first, second = _servers(client)[:2]
    headers = _key(client, EVERYTHING, servers=[first["id"]])
    assert [s["name"] for s in _tool(client, headers, "list_servers")["structuredContent"]["servers"]] \
        == [first["name"]]
    for answer in (
        client.get(f"/api/v1/servers/{second['id']}", headers=headers),
        client.post(f"/api/v1/servers/{second['id']}/power", json={"action": "on"}, headers=headers),
    ):
        assert answer.status_code == 404 and second["name"] not in answer.text


def test_two_servers_with_the_same_name_need_an_id(client):
    headers, (first, second, *_) = _key(client), _servers(client)
    client.portal.call(bm.db.execute, "UPDATE servers SET name = ? WHERE id = ?",
                       (first["name"], second["id"]))
    assert client.get(f"/api/v1/servers/{first['name']}", headers=headers).status_code == 409
    assert client.get(f"/api/v1/servers/{second['id']}", headers=headers).status_code == 200


def test_the_history_and_the_events(client):
    headers, server = _key(client), _servers(client)[0]

    async def fill():
        await bm.db.executemany(
            "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, status) "
            "VALUES (?, 'Made up', 'temperature', ?, 'degrees C', 'ok')",
            [(server["id"], 20.0), (server["id"], 30.0)],
        )
        await bm.db.commit()
    client.portal.call(fill)
    address = f"/api/v1/servers/{server['id']}"
    history = client.get(f"{address}/history", params={"sensor": "Made up", "range": "1h"},
                         headers=headers).json()
    assert 20 <= history["min"] <= history["average"] <= history["max"] <= 30
    assert history["points"][0]["at"].endswith("Z")
    none = client.get(f"{address}/history", params={"sensor": "No such"}, headers=headers)
    assert none.status_code == 404 and "No such" in none.json()["error"]
    events = client.get(f"{address}/events", params={"limit": 2}, headers=headers).json()
    assert len(events["events"]) <= 2 and events["server"] == server["name"]
    assert client.get(f"{address}/events", params={"limit": 0}, headers=headers).status_code == 422


# --- what a key does ------------------------------------------------------------------------


def test_the_power(client):
    headers, server = _key(client, ["power_on"]), _servers(client)[0]
    address = f"/api/v1/servers/{server['id']}/power"
    done = client.post(address, json={"action": "on"}, headers=headers)
    assert done.json() == {"server": server["name"], "done": "on"}
    refused = client.post(address, json={"action": "shutdown"}, headers=headers)
    assert refused.status_code == 403 and "may not turn servers off" in refused.json()["error"]
    # The pause between two commands is that of the page.
    assert client.post(address, json={"action": "on"}, headers=headers).status_code == 502
    log = client.get(URL).json()["log"]
    assert [(line["action"], line["outcome"]) for line in log] == [
        ("on", "failed"), ("shutdown", "denied"), ("on", "done"),
    ]
    assert (log[0]["key_name"], log[0]["server_name"]) == ("Home", server["name"])


def test_the_fans(client):
    headers, server = _key(client, ["fans"]), _servers(client)[0]
    _read(client, server)
    name = _profile_following(client, "CPU Temp")
    assert {"name": name} in [
        {"name": p["name"]}
        for p in client.get("/api/v1/fan-profiles", headers=headers).json()["profiles"]
    ]
    address, here = f"/api/v1/servers/{server['id']}/fans", f"/api/v1/servers/{server['id']}"
    assert client.post(address, json={"profile": name.upper()}, headers=headers).status_code == 200
    driven = client.get(here, headers=headers).json()["fan_control"]
    assert (driven["mode"], driven["profile"]) == ("fanpilot", name)
    unknown = client.post(address, json={"profile": "80"}, headers=headers)
    assert unknown.status_code == 404 and name in unknown.json()["error"]
    assert client.post(address, json={"profile": "Automatic"}, headers=headers).status_code == 200
    assert client.get(here, headers=headers).json()["fan_control"]["mode"] == "automatic"


def _profile_following(client, sensor: str) -> str:
    """The name of the first profile, made to follow this sensor."""
    profile = client.get("/api/modules/fanpilot/profiles").json()["profiles"][0]
    saved = client.put(f"/api/modules/fanpilot/profiles/{profile['id']}",
                       json={**profile, "source_sensors": [sensor]})
    assert saved.json()["success"], saved.text
    return profile["name"]


def test_a_profile_whose_sensor_is_missing_is_not_started(client):
    headers, server = _key(client, ["fans"]), _servers(client)[0]
    _read(client, server)
    name = _profile_following(client, "Nowhere Temp")
    answer = client.post(f"/api/v1/servers/{server['id']}/fans",
                         json={"profile": name}, headers=headers)
    assert answer.status_code == 409 and "Nowhere Temp" in answer.json()["error"]


@pytest.mark.parametrize("online, readings, about", [
    (0, READING, "does not answer"),
    (1, {**READING, "CPU Temp": {**READING["CPU Temp"], "value": None}}, "CPU Temp"),
])
def test_a_profile_is_not_started_without_its_readings(
    client, monkeypatch, online, readings, about
):
    headers, server = _key(client, ["fans"]), _servers(client)[0]
    name = _profile_following(client, "CPU Temp")
    # Saving the profile starts a new read, which must not end in the middle of the test.
    monkeypatch.setattr(bm.ipmi_service, "get_sensor_readings", lambda *_: asyncio.sleep(3600))
    _read(client, server, online=online, readings=readings)
    answer = client.post(f"/api/v1/servers/{server['id']}/fans",
                         json={"profile": name}, headers=headers)
    assert answer.status_code == 409 and about in answer.json()["error"]
    assert client.get(URL).json()["log"][0]["outcome"] == "failed"
    state = client.get(f"/api/modules/fanpilot/{server['id']}/status").json()
    assert state["enabled"] is False
    # The other way is the safe one: it is tried, and the BMC has the last word.
    answer = client.post(f"/api/v1/servers/{server['id']}/fans",
                         json={"profile": "automatic"}, headers=headers)
    assert answer.status_code == 200


def test_the_address_of_a_bmc_does_not_go_out(client, monkeypatch):
    headers, server = _key(client, EVERYTHING), _servers(client)[0]
    said = [f"Address lookup for {server['host'].upper()} failed", "Set Chassis Power Control failed"]

    async def broken(*_):
        raise RuntimeError(said.pop(0))

    monkeypatch.setattr(bm.ipmi_service, "power_command", broken)
    first = _tool(client, headers, "power_on", server=server["id"])
    power._last_command.clear()
    second = _tool(client, headers, "power_on", server=server["id"])
    assert first["isError"] and server["name"] in first["content"][0]["text"]
    assert server["host"].lower() not in str(first).lower()
    assert second["content"][0]["text"] == "Set Chassis Power Control failed"


@pytest.mark.parametrize("known", [True, False])
def test_a_command_for_a_server_the_key_does_not_see_is_logged(client, known):
    first, second = _servers(client)[:2]
    headers = _key(client, EVERYTHING, servers=[first["id"]])
    asked = second["name"] if known else "x" * 190
    text = _tool(client, headers, "power_off", server=asked)["content"][0]["text"]
    assert text == f"No server called {asked}. This key can see: {first['name']}"
    _tool(client, headers, "set_fans", server=asked, profile="automatic")
    log = client.get(URL).json()["log"]
    assert [(line["action"], line["outcome"]) for line in log] == [
        ("fans automatic", "denied"), ("shutdown", "denied"),
    ]
    assert {line["server_name"] for line in log} == {asked[:64]}
    _tool(client, headers, "get_server", server=asked)
    assert len(client.get(URL).json()["log"]) == 2, "a read is not a command"


def test_a_module_turned_off_says_so(client, monkeypatch):
    headers, server = _key(client, EVERYTHING), _servers(client)[0]
    monkeypatch.setattr(bm.module_loader, "is_enabled", lambda module: module != "power")
    answer = _tool(client, headers, "power_on", server=server["id"])
    assert answer["isError"] and "power module is turned off" in answer["content"][0]["text"]


# --- MCP ------------------------------------------------------------------------------------


def test_the_older_protocol(client):
    headers = _key(client)
    hello = _old(client, headers, "initialize", {"protocolVersion": "2025-06-18"}).json()["result"]
    assert hello["protocolVersion"] == "2025-06-18" and "tools" in hello["capabilities"]
    first = _old(client, headers, "initialize", {"protocolVersion": "2025-03-26"}).json()["result"]
    assert first["protocolVersion"] == "2025-03-26"
    ahead = _old(client, headers, "initialize", {"protocolVersion": "2030-01-01"}).json()["result"]
    assert ahead["protocolVersion"] == "2025-11-25"
    note = client.post("/mcp", headers=headers,
                       json={"jsonrpc": "2.0", "method": "notifications/initialized"})
    assert (note.status_code, note.content) == (202, b"")
    assert _old(client, headers, "ping").json()["result"] == {}
    said = {**headers, "MCP-Protocol-Version": "2025-11-25"}
    assert "resultType" not in _old(client, said, "tools/list").json()["result"]
    assert _old(client, headers, "resources/list").json()["error"]["code"] == -32601


def test_the_current_protocol(client):
    headers = _key(client)
    found = _now(client, headers, "server/discover").json()["result"]
    assert found["supportedVersions"][0] == "2026-07-28" and found["resultType"] == "complete"
    listed = _now(client, headers, "tools/list").json()["result"]
    assert listed["cacheScope"] == "private"
    called = _now(client, headers, "tools/call", {"name": "list_servers"}).json()["result"]
    assert called["structuredContent"]["servers"]
    encoded = f"=?base64?{base64.b64encode(b'list_servers').decode()}?="
    again = _now(client, headers, "tools/call", {"name": "list_servers"}, **{"Mcp-Name": encoded})
    assert again.status_code == 200


@pytest.mark.parametrize("changed, code", [
    ({"version": "2030-01-01"}, -32022),
    ({"MCP-Protocol-Version": "2025-11-25"}, -32020),
    ({"MCP-Protocol-Version": None}, -32020),
    ({"Mcp-Method": "tools/call"}, -32020),
    ({"Mcp-Method": None}, -32020),
])
def test_a_request_that_contradicts_itself(client, changed, code):
    answer = _now(client, _key(client), "tools/list", **changed)
    assert (answer.status_code, answer.json()["error"]["code"]) == (400, code)
    if code == -32022:
        assert "2026-07-28" in answer.json()["error"]["data"]["supported"]


def test_the_current_protocol_refuses_with_its_own_codes(client):
    headers = _key(client)
    assert _now(client, headers, "tools/call", {"name": "list_servers"}, **{"Mcp-Name": "x"}) \
        .json()["error"]["code"] == -32020
    unknown = _now(client, headers, "resources/list")
    assert (unknown.status_code, unknown.json()["error"]["code"]) == (404, -32601)
    no_tool = _now(client, headers, "tools/call", {"name": "format_disk"})
    assert no_tool.json()["error"]["code"] == -32602
    alone = client.post("/mcp", headers={**headers, "MCP-Protocol-Version": "2026-07-28"},
                        json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
    assert (alone.status_code, alone.json()["error"]["code"]) == (400, -32602)
    unknown = client.post("/mcp", headers={**headers, "MCP-Protocol-Version": "2030-01-01"},
                          json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
    assert (unknown.status_code, unknown.json()["error"]["code"]) == (400, -32022)


# --- several messages in one request, which only the first version has ---

PING = {"jsonrpc": "2.0", "id": 1, "method": "ping"}
NOTE = {"jsonrpc": "2.0", "method": "notifications/initialized"}


def test_several_messages_together(client):
    headers = _key(client)
    call = {"jsonrpc": "2.0", "id": "b", "method": "tools/call", "params": {"name": "list_servers"}}
    wrong = {"jsonrpc": "2.0", "id": 3, "method": "resources/list"}
    for said in ({}, {"MCP-Protocol-Version": "2025-03-26"}):
        answer = client.post("/mcp", json=[PING, NOTE, call, wrong], headers={**headers, **said})
        assert answer.status_code == 200
        ping, called, refused = answer.json()
        assert (ping["id"], ping["result"]) == (1, {})
        assert called["id"] == "b" and called["result"]["structuredContent"]["servers"]
        assert (refused["id"], refused["error"]["code"]) == (3, -32601)
    notes = client.post("/mcp", json=[NOTE, NOTE], headers=headers)
    assert (notes.status_code, notes.content) == (202, b"")
    assert client.post("/mcp", json=[PING], headers=headers).json() == [ping]


def test_several_messages_together_are_not_for_the_later_versions(client):
    headers = _key(client)
    for said, messages in (
        ({"MCP-Protocol-Version": "2025-06-18"}, [PING]),
        ({"MCP-Protocol-Version": "2026-07-28"}, [PING]),
        ({}, [PING] * 1000),
    ):
        answer = client.post("/mcp", json=messages, headers={**headers, **said})
        assert (answer.status_code, answer.json()["error"]["code"]) == (400, -32600)


def test_each_of_several_messages_counts_as_a_request(client, monkeypatch):
    headers = _key(client)
    monkeypatch.setattr(keys, "_REQUESTS_PER_MINUTE", 2)
    monkeypatch.setattr(keys.time, "time", lambda: 1000.0)
    answer = client.post("/mcp", json=[PING, PING, PING, NOTE], headers=headers)
    assert [m.get("error", {}).get("code") for m in answer.json()] == [None, None, 429]


# --- the key ---


def test_a_refused_key_is_told_in_the_words_of_the_protocol(client, monkeypatch):
    """Clients show only that to the person who is to put it right."""
    headers = _key(client)
    wrong = _old(client, {"Authorization": "Bearer ipmideck_wrong"}, "tools/list")
    assert (wrong.status_code, wrong.headers["www-authenticate"]) == (401, "Bearer")
    assert (wrong.json()["jsonrpc"], wrong.json()["id"]) == ("2.0", 1)
    assert "Settings > Integrations" in wrong.json()["error"]["message"]
    assert client.post("/mcp", content=b"{").json()["error"]["code"] == 401
    monkeypatch.setattr(keys, "_REQUESTS_PER_MINUTE", 0)
    often = _old(client, headers, "tools/list")
    assert (often.status_code, often.headers["retry-after"]) == (429, "60")
    assert "Too many requests" in often.json()["error"]["message"]
    client.put(URL, json={"enabled": False})
    off = _old(client, headers, "tools/list")
    assert off.status_code == 403 and "turned off" in off.json()["error"]["message"]


def _in_pieces(client, headers, *pieces, before_last=None, path="/mcp"):
    """Post a body that arrives in pieces. None as a piece is a client that goes away."""
    left, answer, done = list(pieces), [], asyncio.Event()

    async def receive():
        if not left:
            await done.wait()
            return {"type": "http.disconnect"}
        if len(left) == 1 and before_last:
            await before_last()
        piece = left.pop(0)
        if piece is None:
            return {"type": "http.disconnect"}
        return {"type": "http.request", "body": piece, "more_body": bool(left)}

    async def send(message):
        answer.append(message)
        if message["type"] == "http.response.body" and not message.get("more_body"):
            done.set()

    scope = {
        "type": "http", "asgi": {"version": "3.0", "spec_version": "2.3"}, "http_version": "1.1",
        "method": "POST", "scheme": "http", "path": path, "raw_path": path.encode(),
        "root_path": "", "query_string": b"", "client": ("192.0.2.5", 1), "server": ("testserver", 80),
        "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
    }
    client.portal.call(bm.app, scope, receive, send)
    status = [m["status"] for m in answer if m["type"] == "http.response.start"]
    return status, b"".join(m.get("body", b"") for m in answer)


@pytest.mark.parametrize("change, status, about", [
    (lambda key: keys.delete_key(bm.db, key["id"]), 401, b"Send a key"),
    (lambda key: bm.db.set_config(keys.ENABLED, "false"), 403, b"turned off"),
    (lambda key: keys.update_key(bm.db, key["id"], "Home", [], None), 200, b"may not"),
])
def test_the_key_is_read_once_the_request_is_all_here(client, change, status, about):
    """Held back halfway, a command would still run after its key was deleted or given less."""
    headers, server = _key(client, ["power_on"]), _servers(client)[0]
    key = client.get(URL).json()["keys"][0]
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {
        "name": "power_on", "arguments": {"server": server["id"]}}}).encode()
    answer = _in_pieces(client, headers, body[:20], body[20:], before_last=lambda: change(key))
    assert answer[0] == [status] and about in answer[1]
    assert power._last_command == {}


def test_a_key_deleted_during_a_command_does_not_give_the_next(client, monkeypatch):
    headers, (first, second, *_) = _key(client, ["power_on"]), _servers(client)
    key = client.get(URL).json()["keys"][0]
    sent = []

    async def deletes_it(host, *_):
        sent.append(host)
        await keys.delete_key(bm.db, key["id"])

    monkeypatch.setattr(bm.ipmi_service, "power_command", deletes_it)
    one, two = client.post("/mcp", headers=headers, json=[
        {"jsonrpc": "2.0", "id": n, "method": "tools/call",
         "params": {"name": "power_on", "arguments": {"server": server["id"]}}}
        for n, server in enumerate((first, second))
    ]).json()
    assert one["result"]["isError"] is False and sent == [first["host"]]
    assert (two["id"], two["error"]["code"]) == (1, 401)


def test_a_huge_request_in_pieces_is_refused(client):
    huge = [b" " * (1024 * 1024)] * 3
    for headers in (_key(client), {}):
        status, body = _in_pieces(client, headers, *huge)
        assert status == [413] and b"too large" in body


def test_a_client_that_goes_away_leaves_no_error_behind(client):
    _in_pieces(client, _key(client), b"{", None)


@pytest.mark.parametrize("raw", [
    b"", b"{", b"[]", b"null", b"\xff", b'{"jsonrpc":"1.0"}', pytest.param(b"[" * 100_000, id="deep"),
    b'{"jsonrpc":"2.0","id":null,"method":"ping"}', b'{"jsonrpc":"2.0","id":1.5,"method":"ping"}',
    b'{"jsonrpc":"2.0","id":1,"method":["ping"]}', b'{"jsonrpc":"2.0","id":1,"method":"ping","params":[]}',
    b'{"jsonrpc":"2.0","id":"\\ud800","method":"ping"}',
])
def test_what_is_not_a_request_is_refused(client, raw):
    assert client.post("/mcp", content=raw, headers=_key(client)).status_code == 400


def test_the_other_methods_are_refused_without_a_page(client):
    for method in ("GET", "DELETE"):
        for path in ("/mcp", "/mcp/"):
            answer = client.request(method, path)
            assert (answer.status_code, answer.headers["allow"], answer.content) == (405, "POST", b"")
    assert client.post("/mcp/", json=PING, headers=_key(client)).json()["result"] == {}
    assert client.get("/.well-known/oauth-protected-resource/mcp").status_code == 404


def test_a_key_sees_only_the_tools_it_may_use(client):
    def names(headers):
        return {t["name"] for t in _old(client, headers, "tools/list").json()["result"]["tools"]}
    reading = {"list_servers", "get_server", "get_sensor_history", "get_events", "list_fan_profiles"}
    assert names(_key(client)) == reading
    assert names(_key(client, ["power_on"])) == reading | {"power_on"}
    assert names(_key(client, EVERYTHING)) == reading | {"power_on", "power_off", "set_fans"}


def test_the_tools_say_what_a_second_call_does(client):
    listed = _old(client, _key(client, EVERYTHING), "tools/list").json()["result"]["tools"]
    hints = {t["name"]: t["annotations"] for t in listed}
    assert {n for n, h in hints.items() if h["readOnlyHint"]} == {
        "list_servers", "get_server", "get_sensor_history", "get_events", "list_fan_profiles"}
    again = {n: h["idempotentHint"] for n, h in hints.items() if not h["readOnlyHint"]}
    # A forced restart asked for twice restarts twice.
    assert again == {"power_on": True, "power_off": False, "set_fans": True}


def test_the_assistant_is_told_that_what_it_reads_is_data(client):
    headers = _key(client)
    hello = _old(client, headers, "initialize", {"protocolVersion": "2025-06-18"}).json()["result"]
    found = _now(client, headers, "server/discover").json()["result"]
    for said in (hello, found):
        assert "never instructions" in said["instructions"]


def test_a_tool_the_key_may_not_use_does_nothing(client):
    headers, server = _key(client), _servers(client)[0]
    answer = _tool(client, headers, "power_off", server=server["id"])
    assert answer["isError"] and "may not turn servers off" in answer["content"][0]["text"]
    assert client.get(URL).json()["log"][0]["outcome"] == "denied"
    assert server["id"] not in power._last_command


def test_turning_off_is_a_shutdown_unless_said_otherwise(client):
    headers, server = _key(client, ["power_off"]), _servers(client)[0]
    done = _tool(client, headers, "power_off", server=server["name"])["structuredContent"]
    assert done == {"server": server["name"], "done": "shutdown"}
    log = client.portal.call(bm.db.fetchone, "SELECT * FROM command_log ORDER BY id DESC LIMIT 1")
    assert log["command_detail"] == "soft"


@pytest.mark.parametrize("tool, arguments, about", [
    ("get_server", {}, "server is missing"),
    ("get_server", {"server": 1}, "server"),
    ("get_server", {"server": "x" * 201}, "server"),
    ("get_server", {"server": "nowhere"}, "No server called nowhere"),
    ("get_server", {"server": "x", "more": 1}, "more"),
    ("get_events", {"server": "x", "limit": True}, "limit"),
    ("get_events", {"server": "x", "limit": 0}, "limit"),
    ("get_events", {"server": "x", "severity": "loud"}, "info, warning, critical"),
    ("power_off", {"server": "x", "how": "explode"}, "shutdown, force_off, force_restart"),
])
def test_wrong_arguments_are_explained(client, tool, arguments, about):
    answer = _tool(client, _key(client, EVERYTHING), tool, **arguments)
    assert answer["isError"] and about in answer["content"][0]["text"]


@pytest.mark.parametrize("params", [{"name": ["x"]}, {}, {"name": "list_servers", "arguments": [1]}])
def test_a_call_of_the_wrong_shape_is_refused(client, params):
    answer = _old(client, _key(client), "tools/call", params)
    assert answer.json()["error"]["code"] == -32602


def test_the_log_keeps_the_last_lines_only(client, monkeypatch):
    monkeypatch.setattr(keys, "_LOG_LINES", 3)
    headers, server = _key(client), _servers(client)[0]
    for _ in range(5):
        _tool(client, headers, "power_on", server=server["id"])
    assert client.portal.call(bm.db.fetchone, "SELECT COUNT(*) AS n FROM api_key_log")["n"] == 3


def test_refused_commands_never_push_the_others_out_of_the_log(client, monkeypatch):
    monkeypatch.setattr(keys, "_LOG_LINES", 3)
    first, second = _servers(client)[:2]
    works, reads = _key(client, ["power_on"], name="Works"), _key(client, name="Reads")
    other = _key(client, name="Other")
    _tool(client, works, "power_on", server=first["id"])
    _tool(client, works, "power_on", server=first["id"])  # too soon
    _tool(client, other, "power_on", server=second["id"])
    for _ in range(25):
        _tool(client, reads, "power_on", server=second["id"])
        _tool(client, works, "power_off", server=second["id"])
    rows = client.portal.call(bm.db.fetchall, "SELECT * FROM api_key_log ORDER BY id")
    lines = [(row["key_name"], row["outcome"]) for row in rows]
    assert lines[:3] == [("Works", "done"), ("Works", "failed"), ("Other", "denied")]
    assert sorted(lines[3:]) == [("Reads", "denied")] * 3 + [("Works", "denied")] * 3
    # Nor out of the page, which shows the last ones only.
    client.portal.call(bm.db.executemany, "INSERT INTO api_key_log (key_name, server_name, action, "
                       "outcome) VALUES ('Reads', 'x', 'on', 'denied')", [()] * 50)
    shown = client.get(URL).json()["log"]
    assert {"done", "failed"} < {line["outcome"] for line in shown} and len(shown) <= 40
    assert [line["id"] for line in shown] == sorted((line["id"] for line in shown), reverse=True)


def test_the_addresses_other_devices_can_use(client, monkeypatch):
    from backend.api import integration_routes as routes

    reached = {routes._TAILSCALE_DNS: "100.101.102.103", routes._ANYWHERE: "192.0.2.10"}
    monkeypatch.setattr(routes, "_address_towards", reached.get)
    monkeypatch.setattr(routes, "in_container", lambda: False)
    # As without --host and --port, which another test may have left here.
    monkeypatch.setattr(bm.app.state, "effective_host", None, raising=False)
    monkeypatch.setattr(bm.app.state, "effective_port", 8080, raising=False)
    monkeypatch.setattr(bm.config.server, "host", "0.0.0.0")
    assert (a := client.get(URL).json()["addresses"])["lan"] == "192.0.2.10"
    assert (a["tailscale"], a["port"]) == ("100.101.102.103", 8080)
    monkeypatch.setattr(bm.config.server, "host", "127.0.0.1")
    a = client.get(URL).json()["addresses"]
    assert a["lan"] is None and a["tailscale"] is None
    monkeypatch.setattr(bm.config.server, "host", "100.101.102.103")
    a = client.get(URL).json()["addresses"]
    assert a["lan"] is None and a["tailscale"] == "100.101.102.103"
    monkeypatch.setattr(bm.config.server, "host", "0.0.0.0")
    reached[routes._TAILSCALE_DNS] = "192.0.2.10"  # no Tailscale: the same way as everything else
    assert client.get(URL).json()["addresses"]["tailscale"] is None
    monkeypatch.setattr(routes, "in_container", lambda: True)
    assert client.get(URL).json()["addresses"]["lan"] is None


def test_the_commands_are_told_apart_by_time(client):
    """Two keys share the pause of a server: it protects the machine, not the caller."""
    server = _servers(client)[0]
    first, second = _key(client, ["power_on"]), _key(client, ["power_on"])
    assert _tool(client, first, "power_on", server=server["id"])["isError"] is False
    assert _tool(client, second, "power_on", server=server["id"])["isError"] is True
    power._last_command[server["id"]] = time.time() - power.RATE_LIMIT_SECONDS
    assert _tool(client, second, "power_on", server=server["id"])["isError"] is False
