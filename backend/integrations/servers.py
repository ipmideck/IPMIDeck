"""What a key can read and do. The same functions answer both ways of asking.

The commands go through the functions behind the web page, so the pause between two power
commands, the fan safety and the notifications count here too. The answers are in English: they
are read by programs.
"""

from __future__ import annotations

import re

from backend.core.ipmi_service import is_fan_capable
from backend.integrations.keys import Key, log_action
from backend.modules import get_ctx

LANG = "en"
AUTOMATIC = "automatic"

# What a key asks for -> (the permission it needs, the command).
POWER_ACTIONS = {
    "on": ("power_on", "on"),
    "shutdown": ("power_off", "soft"),
    "force_off": ("power_off", "off"),
    "force_restart": ("power_off", "reset"),
}
_NEEDS = {
    "power_on": "turn servers on",
    "power_off": "turn servers off",
    "fans": "change the fans",
}
HISTORY_RANGES = ("1h", "6h", "24h", "7d", "30d")
SEVERITIES = ("info", "warning", "critical")


class Refused(Exception):
    """The answer is no. The message says why, to whoever reads it on the other side."""

    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


def _need_module(module_id: str) -> None:
    from backend.main import module_loader

    if not module_loader.is_enabled(module_id):
        raise Refused(409, f"The {module_id} module is turned off in IPMIDeck")


async def _rows(key: Key) -> list[dict]:
    rows = await get_ctx().db.fetchall(
        "SELECT id, name, host, vendor, is_online FROM servers ORDER BY created_at"
    )
    return [row for row in rows if key.sees(row["id"])]


async def _find(key: Key, server: str) -> dict:
    """The server with this id or name, among those the key may see."""
    rows = await _rows(key)
    wanted = server.strip()
    found = [r for r in rows if r["id"] == wanted] or [
        r for r in rows if r["name"].casefold() == wanted.casefold()
    ]
    if len(found) == 1:
        return found[0]
    if found:
        raise Refused(409, f"More than one server is called {wanted}: use its id")
    names = ", ".join(r["name"] for r in rows) or "none"
    raise Refused(404, f"No server called {wanted}. This key can see: {names}")


def _watts(sensors: dict) -> float | None:
    names = [n for n, s in sensors.items() if s["type"] == "power" and s["value"] is not None]
    best = next((n for n in names if re.search("consum|total|input", n, re.I)), None)
    return sensors[best or names[0]]["value"] if names else None


async def _describe(row: dict) -> dict:
    from backend.main import module_loader
    from backend.modules.fanpilot.routes import get_fanpilot_status

    ctx = get_ctx()
    # The last readings of a server that stopped answering would pass for current ones.
    last = ctx.ws.last_known(row["id"]) if row["is_online"] else {}
    sensors = last.get("sensors", {})
    hottest = max(
        ((name, s["value"]) for name, s in sensors.items()
         if s["type"] == "temperature" and s["value"] is not None),
        key=lambda pair: pair[1], default=None,
    )
    fans = None
    if module_loader.is_enabled("fanpilot"):
        status = await get_fanpilot_status(row["id"], LANG)
        mode = AUTOMATIC if status["mode"] == "auto" else status["mode"]
        fans = {
            "mode": mode,
            "profile": status["profile"]["name"] if mode == "fanpilot" and status["profile"] else None,
            "speed_percent": status["current_speed_pct"],
        }
    return {
        "id": row["id"],
        "name": row["name"],
        "reachable": bool(row["is_online"]),
        "power": last.get("power") if last.get("power") in ("on", "off") else "unknown",
        "hottest": {"sensor": hottest[0], "celsius": hottest[1]} if hottest else None,
        "watts": _watts(sensors),
        "fan_control": fans,
        "read_at": last.get("read_at"),
        "sensors": sensors,
    }


async def list_servers(key: Key) -> dict:
    servers = [await _describe(row) for row in await _rows(key)]
    return {"servers": [{k: v for k, v in s.items() if k != "sensors"} for s in servers]}


async def get_server(key: Key, server: str) -> dict:
    return await _describe(await _find(key, server))


async def get_events(
    key: Key, server: str, limit: int = 20, severity: str | None = None
) -> dict:
    from backend.modules.sel.routes import get_sel

    _need_module("sel")
    row = await _find(key, server)
    log = await get_sel(row["id"], severity=severity, search=None, limit=limit)
    return {
        "server": row["name"],
        # The server's own clock and words, newest first.
        "events": [
            {k: e[k] for k in ("timestamp", "severity", "sensor_name", "description")}
            for e in log["events"]
        ],
        "total": sum(log["counts"].values()),
        "read_at": log["read_at"],
    }


async def get_history(key: Key, server: str, sensor: str, range: str = "24h") -> dict:
    from backend.modules.sensors.routes import get_sensor_history

    _need_module("sensors")
    row = await _find(key, server)
    data = (await get_sensor_history(row["id"], sensor_name=sensor, range=range))["data"]
    if not data:
        known = ", ".join(get_ctx().ws.last_known(row["id"]).get("sensors", {})) or "none"
        raise Refused(404, f"No readings of {sensor} in the last {range}. Sensors: {known}")
    values = [point["value"] for point in data]
    return {
        "server": row["name"],
        "sensor": sensor,
        "range": range,
        "min": round(min(values), 1),
        "max": round(max(values), 1),
        "average": round(sum(values) / len(values), 1),
        "points": [
            {"at": point["timestamp"].replace(" ", "T") + "Z", "value": round(point["value"], 1)}
            for point in data
        ],
    }


async def _find_to_command(key: Key, server: str, action: str) -> dict:
    """As ``_find``, for a command, which is logged even when it stops here. The name as it was
    asked for goes in the log, whether there is such a server or the key may not see it."""
    try:
        return await _find(key, server)
    except Refused as e:
        outcome = "denied" if e.status == 404 else "failed"
        await log_action(get_ctx().db, key, server.strip()[:64], action, outcome)
        raise


async def _act(key: Key, row: dict, action: str, permission: str, command) -> dict:
    """Run a command if the key may, and log it either way."""
    outcome = "failed"
    try:
        if permission not in key.allow:
            outcome = "denied"
            raise Refused(403, f"The key {key.name} may not {_NEEDS[permission]}")
        answer = await command()
        if not answer.get("success"):
            error = answer.get("error")
            # ipmitool can name the address of the BMC, which a key never gets to know.
            if not error or row["host"].casefold() in error.casefold():
                error = f"The controller of {row['name']} did not carry out the command"
            raise Refused(502, error)
        outcome = "done"
    finally:
        await log_action(get_ctx().db, key, row["name"], action, outcome)
    return {"server": row["name"], "done": action}


async def set_power(key: Key, server: str, action: str) -> dict:
    from backend.modules.power.routes import PowerAction, power_command

    _need_module("power")
    row = await _find_to_command(key, server, action)
    permission, command = POWER_ACTIONS[action]
    return await _act(
        key, row, action, permission,
        lambda: power_command(row["id"], PowerAction(action=command), LANG),
    )


async def list_profiles(key: Key) -> dict:
    _need_module("fanpilot")
    return {
        "profiles": [
            {"name": p["name"], "description": p["description"]} for p in await _profiles()
        ]
    }


async def _profiles() -> list[dict]:
    from backend.modules.fanpilot.routes import list_profiles as stored_profiles

    return (await stored_profiles())["profiles"]


async def set_fans(key: Key, server: str, profile: str) -> dict:
    """Let a profile drive the fans, or give them back to the server.

    There is no way to ask for a speed: a wrong one would stay with nobody looking at it, while a
    profile follows the temperature and has its own limit.
    """
    from backend.modules.fanpilot.routes import FanMode, set_fanpilot_mode

    _need_module("fanpilot")
    wanted = profile.strip()
    action = f"fans {wanted}"
    row = await _find_to_command(key, server, action)

    async def command() -> dict:
        if not is_fan_capable(row["vendor"] or "dell"):
            raise Refused(409, f"The fans of {row['name']} cannot be controlled")
        if wanted.casefold() == AUTOMATIC:
            return await set_fanpilot_mode(row["id"], FanMode(mode="auto"), LANG)
        profiles = await _profiles()
        found = next((p for p in profiles if p["name"].casefold() == wanted.casefold()), None)
        if found is None:
            names = ", ".join(p["name"] for p in profiles)
            raise Refused(404, f"No profile called {wanted}. There are: {names}")
        # Without its readings a profile stops after a while and the fans go to their safe speed.
        if not row["is_online"]:
            raise Refused(409, f"{row['name']} does not answer now, so no profile can follow it")
        sensors = get_ctx().ws.last_known(row["id"]).get("sensors", {})
        missing = [
            s for s in found["source_sensors"] if sensors.get(s, {}).get("value") is None
        ]
        if missing:
            raise Refused(
                409, f"{found['name']} follows {', '.join(missing)}, which {row['name']} does not "
                "report now. Turn the server on if it is off, or choose other sensors on the "
                "FanPilot page first",
            )
        return await set_fanpilot_mode(
            row["id"], FanMode(mode="fanpilot", profile_id=found["id"]), LANG
        )

    return await _act(key, row, action, "fans", command)
