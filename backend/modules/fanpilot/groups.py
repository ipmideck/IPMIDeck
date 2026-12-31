"""Fan groups: finding out which command moves which fan, and storing the groups built on that.

A BMC lists its fans as sensors, but not which command moves which of them: on a Dell each fan
usually has its own, on a Supermicro a command moves a whole zone, and models differ. So nothing
is assumed from the vendor or from the fan names: each control is raised alone, once, and the
fans whose RPM follows are the ones it moves.
"""

from __future__ import annotations

import asyncio
import json
import math
import time

from backend.core.ipmi_service import FAN_CONTROL_LIMIT

BASE_PCT = 30          # every fan, while one control at a time is tried
TEST_PCT = 50          # the control being tried
RISE = 1.2             # a fan follows a control when its RPM grows at least this much
MAX_TEMP_C = 75.0      # the recognition gives up at this temperature
SETTLE_SECONDS = 10.0  # time a fan is given to change speed and the BMC to report it

# The controls the command for all the fans leaves out. A Supermicro's names zones 0 and 1, and a
# board can have more: the manual mode puts those at full speed, and they need their own command.
_LEFT_OUT = {"supermicro": range(2, FAN_CONTROL_LIMIT["supermicro"])}


class DetectionStopped(Exception):
    """The recognition cannot go on. The code says why, and the web UI has a sentence for it."""

    def __init__(self, code: str) -> None:
        super().__init__(code)
        self.code = code


async def drive_fans(ctx, server_id: str, login: tuple[str, str, str], vendor: str,
                     every: int | None, each: dict[int, int] | None = None):
    """Take the fans of a server from its BMC and give them their speed. Returns the outcome.

    ``every`` is for all of them, ``each`` ({fan control: percent}) for single ones after that. A
    zone the recognition has not found is not written to: it stays at full speed.
    """
    left_out = _LEFT_OUT.get(vendor.lower())
    if every is not None and left_out:
        layout = await load_layout(ctx.db, server_id, login[0], vendor)
        found = {c["id"]: every for c in layout["controls"] if c["id"] in left_out}
        each = {**found, **(each or {})}
    return await ctx.ipmi.set_fans(*login, every, each, vendor=vendor)


async def detect_controls(ipmi, login: tuple[str, str, str], vendor: str, progress: dict,
                          settle: float = SETTLE_SECONDS) -> list[dict]:
    """Try the fan controls one at a time; return [{"id": 0, "fans": ["Fan 1"]}, ...].

    Leaves the fans under manual control: giving them back is up to the caller, whatever happens
    here. ``progress`` receives what is going on, for the web UI: "phase" ("start" while all the
    fans slow down, then "test"), "command" (the one being tried, from 1), "step_seconds" (how
    long this step takes), "total" and "fans" (how many there are, and those recognised so far).
    A true "stop" in it ends the recognition within about a second.
    """

    async def read() -> dict[str, float]:
        if progress.get("stop"):
            raise DetectionStopped("stopped")
        fans, temps = {}, []
        for r in await ipmi.get_sensor_readings(*login):
            value = r.get("value")
            if not isinstance(value, (int, float)) or not math.isfinite(value):
                continue
            if r.get("type") == "fan" and value > 0:
                fans[r["name"]] = value
            elif r.get("type") == "temperature":
                temps.append(value)
        if not fans or not temps:
            raise DetectionStopped("no_readings")
        if max(temps) >= MAX_TEMP_C:
            raise DetectionStopped("too_hot")
        return fans

    async def settled(seconds: float) -> dict[str, float]:
        """The reading taken once the fans have had this long; watches the heat meanwhile."""
        end = time.monotonic() + seconds
        while True:
            started = time.monotonic()
            fans = await read()
            if started >= end:
                return fans
            await asyncio.sleep(min(1.0, max(0.05, end - time.monotonic())))

    def check(result) -> None:
        if not result.ok:
            raise DetectionStopped("no_answer" if result.kind == "transient" else "refused")

    # Nothing is touched on a server that is off, already hot, or with nothing to tell apart.
    fans = await read()
    if len(fans) < 2:
        raise DetectionStopped("one_fan")
    progress.update(phase="start", total=len(fans), step_seconds=settle * 1.5)
    check(await ipmi.set_fan_mode(*login, manual=True, vendor=vendor))
    check(await ipmi.set_fan_speed(*login, BASE_PCT, vendor=vendor))
    for control in _LEFT_OUT.get(vendor, ()):
        result = await ipmi.set_fan_speeds(*login, {control: BASE_PCT}, vendor=vendor)
        if result.kind != "rejected":  # that one is not there
            check(result)
    rest = await settled(settle * 1.5)
    progress.update(phase="test", total=len(rest), fans=[], step_seconds=settle)

    controls: list[dict] = []
    known: set[str] = set()
    for control in range(FAN_CONTROL_LIMIT[vendor]):
        progress["command"] = control + 1
        result = await ipmi.set_fan_speeds(*login, {control: TEST_PCT}, vendor=vendor)
        if result.kind == "rejected":
            continue  # this server has no such control
        check(result)
        now = await settled(settle)
        if any(fan not in now for fan in rest):
            raise DetectionStopped("no_readings")
        # A fan already recognised may still be slowing down from its own turn: it is not news.
        moved = [f for f in rest if f not in known and now[f] > rest[f] * RISE]
        check(await ipmi.set_fan_speeds(*login, {control: BASE_PCT}, vendor=vendor))
        if moved:
            controls.append({"id": control, "fans": moved})
            known.update(moved)
            progress["fans"] = [*progress["fans"], *moved]
        if len(known) == len(rest):
            break
    if len(controls) < 2:
        raise DetectionStopped("not_separable")
    return controls


def groups_fit(groups, controls: list[dict]) -> bool:
    """True when the groups share out every fan control, each one exactly once.

    One group without controls stands for all the fans of the server, and needs no recognition.
    """
    if not groups:
        return False
    try:
        if len(groups) == 1 and groups[0]["controls"] == []:
            return True
        used = sorted(c for g in groups for c in g["controls"])
        return all(g["controls"] for g in groups) and used == sorted(c["id"] for c in controls)
    except (TypeError, KeyError):
        return False


async def load_layout(db, server_id: str, host: str, vendor: str) -> dict:
    """{"controls": [...], "groups": [...]}, both empty when not known for this machine."""
    row = await db.fetchone(
        "SELECT host, vendor, controls, fan_groups FROM fan_layouts WHERE server_id = ?",
        (server_id,),
    )
    if not row or (row["host"], row["vendor"]) != (host, vendor):
        return {"controls": [], "groups": []}
    controls = json.loads(row["controls"] or "[]")
    groups = json.loads(row["fan_groups"] or "[]")
    return {"controls": controls, "groups": groups if groups_fit(groups, controls) else []}


async def save_groups(db, server_id: str, host: str, vendor: str, groups: list[dict]) -> None:
    """Store the groups of this machine. What was recognised on another one is forgotten."""
    await db.execute(
        "INSERT INTO fan_layouts (server_id, host, vendor, fan_groups) VALUES (?, ?, ?, ?) "
        "ON CONFLICT(server_id) DO UPDATE SET "
        "controls = CASE WHEN host = excluded.host AND vendor = excluded.vendor "
        "THEN controls END, "
        "host = excluded.host, vendor = excluded.vendor, fan_groups = excluded.fan_groups",
        (server_id, host, vendor, json.dumps(groups)),
    )


async def save_controls(db, server_id: str, host: str, vendor: str, controls: list[dict]) -> None:
    """Store a finished recognition. Groups made on other controls stop counting (load_layout)."""
    await db.execute(
        "UPDATE fan_layouts SET host = ?, vendor = ?, controls = ? WHERE server_id = ?",
        (host, vendor, json.dumps(controls), server_id),
    )
    await db.commit()


async def mark_probing(db, server_id: str, probing: bool) -> None:
    """Note that the recognition holds the fans of a server, or that it gave them back."""
    await db.execute(
        "INSERT INTO fan_layouts (server_id, probing) VALUES (?, ?) "
        "ON CONFLICT(server_id) DO UPDATE SET probing = excluded.probing",
        (server_id, int(probing)),
    )
    await db.commit()
