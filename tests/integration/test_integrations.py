"""What other systems can reach with a key: over MCP and over plain web requests."""

from __future__ import annotations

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


def _key(client, allow=(), servers=None) -> dict:
    """Turn the integrations on, make a key and answer with the header that uses it."""
    client.put(URL, json={"enabled": True})
    answer = client.post(f"{URL}/keys", json={
        "name": "Home", "allow": list(allow), "servers": servers,
    }).json()
    return {"Authorization": f"Bearer {answer['secret']}"}


def _servers(client) -> list[dict]:
    return client.portal.call(bm.db.fetchall, "SELECT * FROM servers ORDER BY created_at")


def _read(client, server: dict, online=1, on="on") -> None:
    """The last readings of a server, as its poll leaves them."""
    async def leave():
        await bm.ws_manager.broadcast_sensor_update(server["id"], READING, "2026-01-01T10:00:00+00:00")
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


def test_the_secret_is_shown_once_and_never_stored(client):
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
    client.post("/api/auth/setup", json={"username": "admin", "password": "correct horse battery"})
    headers = _key(client)
    assert client.get("/api/v1/servers").status_code == 401
    client.cookies.clear()
    assert client.get("/api/v1/servers", headers=headers).status_code == 200
    for address in (URL, "/api/servers", "/api/modules/power/x/status"):
        assert client.get(address, headers=headers).status_code == 401
    assert client.post(f"{URL}/keys", json={"name": "x"}, headers=headers).status_code == 401


def test_a_deleted_key_stops_at_once_and_a_changed_one_changes(client):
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
    assert (alone.status_code, alone.json()["error"]["code"]) == (400, -32020)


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
        answer = client.request(method, "/mcp")
        assert (answer.status_code, answer.headers["allow"], answer.content) == (405, "POST", b"")
    assert client.get("/.well-known/oauth-protected-resource/mcp").status_code == 404


def test_a_key_sees_only_the_tools_it_may_use(client):
    def names(headers):
        return {t["name"] for t in _old(client, headers, "tools/list").json()["result"]["tools"]}
    reading = {"list_servers", "get_server", "get_sensor_history", "get_events", "list_fan_profiles"}
    assert names(_key(client)) == reading
    assert names(_key(client, ["power_on"])) == reading | {"power_on"}
    assert names(_key(client, EVERYTHING)) == reading | {"power_on", "power_off", "set_fans"}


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
