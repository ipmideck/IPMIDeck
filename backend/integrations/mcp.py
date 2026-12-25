"""The MCP endpoint: how an AI assistant reads the servers and, if its key may, commands them.

Only tools, each answered with one JSON object, which is all the protocol asks of a server that
never writes first. Two generations of it are spoken on the same address. In the current one every
request says its version and stands alone; in the older one the client opens with ``initialize``.
No session is kept in either.

Specification: https://modelcontextprotocol.io/specification/2026-07-28
"""

from __future__ import annotations

import base64
import binascii
import json
from dataclasses import dataclass
from typing import Awaitable, Callable

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import JSONResponse

from backend.core.branding import APP_NAME, VERSION
from backend.integrations import servers
from backend.integrations.keys import Key, require_key
from backend.integrations.servers import Refused

router = APIRouter()

CURRENT = "2026-07-28"
OLDER = ("2025-11-25", "2025-06-18")  # newest first

_META = "io.modelcontextprotocol/"
_SERVER = {"name": "ipmideck", "title": APP_NAME, "version": VERSION}
_INSTRUCTIONS = (
    f"{APP_NAME} watches and commands physical servers through their management controller (BMC). "
    "A server is named by its name or id, as list_servers gives them. When reachable is false its "
    "controller does not answer and there are no current readings. Turning a server off stops "
    "everything that runs on it: do it only when the user asked for that server by name."
)
# What a client may keep, in milliseconds: the tools change only when somebody edits the key.
_KEEP = {"ttlMs": 60_000, "cacheScope": "private"}

_PARSE_ERROR, _INVALID_REQUEST, _NO_METHOD, _INVALID_PARAMS = -32700, -32600, -32601, -32602
_HEADER_MISMATCH, _UNSUPPORTED_VERSION = -32020, -32022


@dataclass(frozen=True)
class Tool:
    name: str
    title: str
    description: str
    run: Callable[..., Awaitable[dict]]
    properties: dict
    required: tuple[str, ...] = ()
    permission: str | None = None
    destructive: bool = False

    def offered_to(self, key: Key) -> bool:
        return self.permission is None or self.permission in key.allow

    def described(self) -> dict:
        reads = self.permission is None
        return {
            "name": self.name,
            "title": self.title,
            "description": self.description,
            "inputSchema": {
                "type": "object",
                "properties": self.properties,
                "required": list(self.required),
                "additionalProperties": False,
            },
            "annotations": {
                "readOnlyHint": reads,
                **({} if reads else {
                    "destructiveHint": self.destructive, "idempotentHint": True,
                }),
                "openWorldHint": False,
            },
        }

    def problem_with(self, arguments: dict) -> str | None:
        """What is wrong with the arguments, in words the assistant can act on."""
        for name in self.required:
            if name not in arguments:
                return f"{name} is missing"
        for name, value in arguments.items():
            rule = self.properties.get(name)
            if rule is None:
                return f"{self.name} has no argument called {name}"
            if rule["type"] == "integer":
                if type(value) is not int or not rule["minimum"] <= value <= rule["maximum"]:
                    return f"{name} must be a whole number from {rule['minimum']} to {rule['maximum']}"
            elif not isinstance(value, str) or len(value) > 200:
                return f"{name} must be a short text"
            elif "enum" in rule and value not in rule["enum"]:
                return f"{name} must be one of: {', '.join(rule['enum'])}"
        return None


_WHICH = {"server": {"type": "string", "description": "Name or id of the server"}}


async def _power_on(key: Key, server: str) -> dict:
    return await servers.set_power(key, server, "on")


async def _power_off(key: Key, server: str, how: str = "shutdown") -> dict:
    return await servers.set_power(key, server, how)


TOOLS = (
    Tool(
        "list_servers", "List the servers",
        "Every server with its state: whether it answers, whether it is on, its hottest sensor, "
        "the power it draws in watts and who drives its fans.",
        servers.list_servers, {},
    ),
    Tool(
        "get_server", "Read one server",
        "One server with all its current sensors: temperatures, fan speeds, voltages, power.",
        servers.get_server, _WHICH, ("server",),
    ),
    Tool(
        "get_sensor_history", "Read a sensor over time",
        "The readings of one sensor over a period, with minimum, maximum and average. The sensor "
        "names are those get_server gives.",
        servers.get_history,
        {
            **_WHICH,
            "sensor": {"type": "string", "description": "Name of the sensor"},
            "range": {
                "type": "string", "enum": list(servers.HISTORY_RANGES), "default": "24h",
                "description": "How far back",
            },
        },
        ("server", "sensor"),
    ),
    Tool(
        "get_events", "Read the event log",
        "The hardware event log of a server, newest first: failed parts, lost power, open case.",
        servers.get_events,
        {
            **_WHICH,
            "limit": {
                "type": "integer", "minimum": 1, "maximum": 200, "default": 20,
                "description": "How many events",
            },
            "severity": {
                "type": "string", "enum": list(servers.SEVERITIES),
                "description": "Only events of this severity",
            },
        },
        ("server",),
    ),
    Tool(
        "power_on", "Turn a server on",
        "Turn a server on. It needs some minutes to start.",
        _power_on, _WHICH, ("server",), permission="power_on",
    ),
    Tool(
        "power_off", "Turn a server off",
        "Turn a server off or restart it. shutdown asks its operating system to stop, which can "
        "take minutes. force_off and force_restart act at once and can lose data: only when the "
        "user asked for that.",
        _power_off,
        {
            **_WHICH,
            "how": {
                "type": "string", "enum": ["shutdown", "force_off", "force_restart"],
                "default": "shutdown", "description": "How to do it",
            },
        },
        ("server",), permission="power_off", destructive=True,
    ),
    Tool(
        "list_fan_profiles", "List the fan profiles",
        "The fan profiles that set_fans can use.",
        servers.list_profiles, {},
    ),
    Tool(
        "set_fans", "Choose who drives the fans",
        "Let a fan profile drive the fans of a server, or give them back to the server. A profile "
        "follows the temperature; a fixed speed cannot be set.",
        servers.set_fans,
        {
            **_WHICH,
            "profile": {
                "type": "string",
                "description": "Name of a profile, or automatic to give the fans back to the server",
            },
        },
        ("server", "profile"), permission="fans",
    ),
)


def _error(status: int, request_id, code: int, message: str, data: dict | None = None):
    return JSONResponse(status_code=status, content={
        "jsonrpc": "2.0",
        **({} if request_id is None else {"id": request_id}),
        "error": {"code": code, "message": message, **({"data": data} if data else {})},
    })


def _result(request_id, result: dict, current: bool) -> JSONResponse:
    if current:
        result = {"resultType": "complete", **result, "_meta": {f"{_META}serverInfo": _SERVER}}
    return JSONResponse({"jsonrpc": "2.0", "id": request_id, "result": result})


def _header_value(value: str | None) -> str | None:
    """A header that may be written in Base64, for the names a header cannot hold."""
    if value and value.startswith("=?base64?") and value.endswith("?="):
        try:
            return base64.b64decode(value[9:-2], validate=True).decode()
        except (binascii.Error, UnicodeDecodeError):
            return None
    return value


def _refuse_current(request: Request, request_id, method: str, params: dict) -> JSONResponse | None:
    """The answer to a request of the current protocol that does not follow it, or None."""
    meta = params["_meta"]
    asked = meta[f"{_META}protocolVersion"]
    headers = request.headers
    if headers.get("mcp-protocol-version") != asked:
        return _error(400, request_id, _HEADER_MISMATCH,
                      "MCP-Protocol-Version does not match the version in the request")
    if asked != CURRENT:
        return _error(400, request_id, _UNSUPPORTED_VERSION, "Unsupported protocol version",
                      {"supported": [CURRENT, *OLDER], "requested": asked})
    if not isinstance(meta.get(f"{_META}clientCapabilities"), dict):
        return _error(400, request_id, _INVALID_PARAMS, f"{_META}clientCapabilities is missing")
    if headers.get("mcp-method") != method:
        return _error(400, request_id, _HEADER_MISMATCH, "Mcp-Method does not match the request")
    if method == "tools/call" and _header_value(headers.get("mcp-name")) != params.get("name"):
        return _error(400, request_id, _HEADER_MISMATCH, "Mcp-Name does not match the request")
    return None


async def _call(key: Key, tool: Tool, arguments: dict) -> dict:
    problem = tool.problem_with(arguments)
    if problem is None:
        try:
            answer = await tool.run(key, **arguments)
            return {
                "content": [{"type": "text", "text": json.dumps(answer, ensure_ascii=False)}],
                "structuredContent": answer,
                "isError": False,
            }
        except Refused as e:
            problem = str(e)
    return {"content": [{"type": "text", "text": problem}], "isError": True}


@router.post("/mcp")
async def mcp(request: Request, key: Key = Depends(require_key)):
    try:
        message = json.loads(await request.body())
        json.dumps(message, ensure_ascii=False).encode()  # half a character could not be answered
    except (ValueError, RecursionError):
        return _error(400, None, _PARSE_ERROR, "The request is not JSON")
    if not isinstance(message, dict) or message.get("jsonrpc") != "2.0":
        return _error(400, None, _INVALID_REQUEST, "Send one JSON-RPC 2.0 message per request")
    method, params = message.get("method"), message.get("params", {})
    if not isinstance(method, str) or not isinstance(params, dict):
        return _error(400, None, _INVALID_REQUEST, "The method or the params are not valid")
    if "id" not in message:
        return Response(status_code=202)
    request_id = message["id"]
    if type(request_id) not in (str, int):
        return _error(400, None, _INVALID_REQUEST, "The id must be a text or a whole number")

    meta = params.get("_meta")
    current = isinstance(meta, dict) and isinstance(meta.get(f"{_META}protocolVersion"), str)
    if current:
        if refusal := _refuse_current(request, request_id, method, params):
            return refusal
    elif request.headers.get("mcp-protocol-version", OLDER[0]) not in OLDER and method != "initialize":
        return _error(400, request_id, _HEADER_MISMATCH,
                      "The request does not say the protocol version its header says")

    if method == "tools/list":
        listed = {"tools": [tool.described() for tool in TOOLS if tool.offered_to(key)]}
        return _result(request_id, {**listed, **_KEEP} if current else listed, current)
    if method == "tools/call":
        name, arguments = params.get("name"), params.get("arguments") or {}
        # One the key may not use is found too, so the answer and the log say which key asked.
        tool = next((tool for tool in TOOLS if tool.name == name), None)
        if tool is None or not isinstance(arguments, dict):
            what = f"No tool called {name}" if tool is None else "The arguments are not valid"
            return _error(400 if current else 200, request_id, _INVALID_PARAMS, what)
        return _result(request_id, await _call(key, tool, arguments), current)
    if current and method == "server/discover":
        return _result(request_id, {
            "supportedVersions": [CURRENT, *OLDER],
            "capabilities": {"tools": {}},
            "instructions": _INSTRUCTIONS,
            **_KEEP,
        }, current)
    if not current and method == "initialize":
        asked = params.get("protocolVersion")
        return _result(request_id, {
            "protocolVersion": asked if asked in OLDER else OLDER[0],
            "capabilities": {"tools": {}},
            "serverInfo": _SERVER,
            "instructions": _INSTRUCTIONS,
        }, current)
    if not current and method == "ping":
        return _result(request_id, {}, current)
    return _error(404 if current else 200, request_id, _NO_METHOD, f"No method called {method}")


@router.api_route("/mcp", methods=["GET", "DELETE"])
async def mcp_other_methods():
    """The older protocol asks here for a stream or ends a session. There are none."""
    return Response(status_code=405, headers={"Allow": "POST"})
