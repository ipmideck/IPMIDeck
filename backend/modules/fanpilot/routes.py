"""FanPilot routes — profiles CRUD, mode control, status."""

from __future__ import annotations

import asyncio
import json
import math
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator, model_validator

from backend.core.i18n import get_lang, t
from backend.core.ipmi_service import has_fan_controls, is_fan_capable
from backend.core.ipmitool import ERROR_CODE as IPMITOOL_MISSING
from backend.core.ipmitool import known_missing as ipmitool_known_missing
from backend.core.notifications import notifier
from backend.modules import get_ctx
from backend.modules.fanpilot.engine import (
    MAX_SAFETY_THRESHOLD,
    MAX_SOURCE_SENSORS,
    clean_sensor_names,
    normalize_profile_sensors,
)
from backend.modules.fanpilot.groups import groups_fit, load_layout, save_groups, set_every_fan
from backend.modules.fanpilot.tasks import (
    announce_state,
    detection_state,
    get_last_state,
    return_fans,
    set_groups_state,
    set_last_state,
    start_detection,
    stop_detection,
    take_fan_lock,
    wake_loop,
)
from backend.modules.sensors.tasks import wake_loop as wake_sensor_loop

router = APIRouter()


def _fan_argv_echo(*results) -> str:
    """Collect the per-vendor would-be ipmitool argv carried in FanWriteResult.detail (D-17).

    The DemoIPMIService surfaces the would-be argv in `.detail` as a "raw 0x.. ..." string so
    per-vendor routing is assertable via GET /api/logs without hardware. The REAL
    LocalIPMIService returns detail="" on a successful write, so this is a no-op on the real
    path (an empty echo changes nothing). Only details that start with "raw " are treated as
    an argv echo — completion-code messages (e.g. "rsp=0xd4: ...") are deliberately excluded.
    """
    echoes = [
        d
        for res in results
        if res is not None and (d := (res.detail or "").strip()) and d.startswith("raw ")
    ]
    return "; ".join(echoes)


def _bad_numbers(body: BaseModel) -> str | None:
    """The error for a profile body with a number the control loop cannot use, or None.

    Those are NaN / Infinity, an integer too large to be a float, and a safety limit too high to
    ever be reached.

    The request body is parsed by json.loads, which accepts the bare tokens NaN and Infinity.
    Stored, such a curve cannot be serialised back out (GET answers 500), and a NaN
    comparison is always False, so a NaN safety_threshold would silently disable the safety
    override. An integer that no float can hold raises as soon as it is read. Checked here rather than with a model validator: FastAPI's 422 body echoes the
    rejected input, and a NaN in it cannot be encoded as JSON either.
    """
    values = [
        getattr(body, "hysteresis", None),
        getattr(body, "safety_threshold", None),
        getattr(body, "curve_points", None),
    ]
    # A point is a free-form dict, so a NaN can sit at any depth inside it and still end up
    # stored; walk the whole structure, not just the top-level values.
    while values:
        value = values.pop()
        if isinstance(value, dict):
            values.extend(value.values())
        elif isinstance(value, list):
            values.extend(value)
        elif isinstance(value, (int, float)):
            try:
                if not math.isfinite(value):
                    return "invalid_curve_values"
            except OverflowError:
                return "invalid_curve_values"
    limit = getattr(body, "safety_threshold", None)
    return "invalid_safety_threshold" if limit is not None and limit > MAX_SAFETY_THRESHOLD else None


def _load_curve(stored: str):
    """Decode a stored curve, reading NaN / Infinity as null.

    A row saved before those values were refused would otherwise make the response
    impossible to encode, and one such profile would take down the whole listing.
    """
    return json.loads(stored, parse_constant=lambda _token: None)


def _bad_numbers_response(code: str, lang: str) -> JSONResponse:
    return JSONResponse(status_code=422, content={"success": False, "error": t(code, lang)})


SensorMode = Literal["max", "avg"]
# SQLite raises when it is asked for a larger number.
ProfileId = Annotated[int, Field(ge=-(2**63), le=2**63 - 1)]


class _SensorFields(BaseModel):
    """Validation shared by the create and update bodies for the sensors a profile follows.

    source_sensors (the list) wins over source_sensor; a body with only source_sensor is an
    older client and means that one sensor, combined as the hottest.
    """

    @field_validator("source_sensors", check_fields=False)
    @classmethod
    def _check_sensor_list(cls, value):
        if value is None:
            return None
        names = clean_sensor_names(value)
        if names is None:
            raise ValueError(
                f"source_sensors must hold 1 to {MAX_SOURCE_SENSORS} different, non-empty "
                "sensor names of at most 64 characters"
            )
        return names

    @field_validator("source_sensor", check_fields=False)
    @classmethod
    def _check_single_sensor(cls, value):
        if value is None:
            return None
        names = clean_sensor_names([value])
        if names is None:
            raise ValueError("source_sensor must be a non-empty name of at most 64 characters")
        return names[0]


class ProfileCreate(_SensorFields):
    name: str
    description: str = ""
    curve_points: list[dict]
    interpolation: str = "linear"
    hysteresis: float = 3.0
    safety_threshold: float = 85.0
    source_sensor: str = "CPU Temp"
    source_sensors: list[str] | None = None
    sensor_mode: SensorMode | None = None


class ProfileUpdate(_SensorFields):
    name: str | None = None
    description: str | None = None
    curve_points: list[dict] | None = None
    interpolation: str | None = None
    hysteresis: float | None = None
    safety_threshold: float | None = None
    source_sensor: str | None = None
    source_sensors: list[str] | None = None
    sensor_mode: SensorMode | None = None


def _with_sensors(row: dict) -> dict:
    """Replace the stored sensor-list text with the list the control loop actually follows."""
    row["source_sensors"], row["sensor_mode"] = normalize_profile_sensors(row)
    return row


class FanGroup(_SensorFields):
    """Some fan controls of a server and what they follow: a fixed speed or a profile.

    With a profile, the sensors, the hysteresis and the safety limit given here count instead of
    its own: its curve can then follow another processor for each group.
    """

    name: str = Field(min_length=1, max_length=40)
    controls: list[int]  # empty in the only group of a server: all its fans
    speed: int | None = Field(default=None, ge=0, le=100)
    profile_id: ProfileId | None = None
    source_sensors: list[str] | None = None
    sensor_mode: SensorMode | None = None
    hysteresis: float | None = None
    safety_threshold: float | None = None
    color: int | None = Field(default=None, ge=0, le=99)  # which of the web UI's group colours

    @model_validator(mode="after")
    def _one_setting(self):
        if (self.speed is None) == (self.profile_id is None):
            raise ValueError("a group has either a speed or a profile_id")
        own = (self.source_sensors, self.sensor_mode, self.hysteresis, self.safety_threshold)
        if self.speed is not None and any(value is not None for value in own):
            raise ValueError("only a group with a profile follows a temperature")
        return self


class FanMode(BaseModel):
    """Mode change request. ``manual_speed`` is also accepted as ``speed`` (the JS
    client sends the latter) — see ``populate_by_name`` + ``Field(alias=...)``."""

    model_config = {"populate_by_name": True}

    mode: str  # auto, manual, fanpilot, groups
    profile_id: ProfileId | None = None
    groups: list[FanGroup] | None = None
    manual_speed: int | None = Field(default=None, alias="speed", ge=0, le=100)


# === Profiles ===

@router.get("/profiles")
async def list_profiles():
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    rows = await ctx.db.fetchall("SELECT * FROM fan_profiles ORDER BY is_preset DESC, name")
    for row in rows:
        row["curve_points"] = _load_curve(row["curve_points"])
        _with_sensors(row)
    return {"profiles": rows}


@router.post("/profiles")
async def create_profile(body: ProfileCreate, lang: str = Depends(get_lang)):
    if bad := _bad_numbers(body):
        return _bad_numbers_response(bad, lang)
    sensors = body.source_sensors or [body.source_sensor]
    mode = body.sensor_mode or "max"
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    # source_sensor always holds the first sensor, so an older version reads a real one.
    await ctx.db.execute(
        "INSERT INTO fan_profiles (name, description, curve_points, interpolation, hysteresis, "
        "safety_threshold, source_sensor, source_sensors, sensor_mode) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (body.name, body.description, json.dumps(body.curve_points), body.interpolation,
         body.hysteresis, body.safety_threshold, sensors[0], json.dumps(sensors), mode),
    )
    await ctx.db.commit()
    row = await ctx.db.fetchone("SELECT last_insert_rowid() as id")
    return {"success": True, "profile_id": row["id"]}


@router.get("/profiles/{profile_id}")
async def get_profile(profile_id: ProfileId, lang: str = Depends(get_lang)):
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    row = await ctx.db.fetchone("SELECT * FROM fan_profiles WHERE id = ?", (profile_id,))
    if not row:
        return {"success": False, "error": t("profile_not_found", lang)}
    row["curve_points"] = _load_curve(row["curve_points"])
    return {"profile": _with_sensors(row)}


@router.put("/profiles/{profile_id}")
async def update_profile(profile_id: ProfileId, body: ProfileUpdate, lang: str = Depends(get_lang)):
    if bad := _bad_numbers(body):
        return _bad_numbers_response(bad, lang)
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    existing = await ctx.db.fetchone("SELECT is_preset FROM fan_profiles WHERE id = ?", (profile_id,))
    if not existing:
        return {"success": False, "error": t("profile_not_found", lang)}

    updates = []
    params = []
    for field in ["name", "description", "interpolation", "hysteresis", "safety_threshold"]:
        val = getattr(body, field, None)
        if val is not None:
            updates.append(f"{field} = ?")
            params.append(val)

    # The list wins; a body with only source_sensor comes from an older client and means
    # that one sensor, combined as the hottest unless the body also names a mode.
    sensors = None
    mode = body.sensor_mode
    if body.source_sensors is not None:
        sensors = body.source_sensors
    elif body.source_sensor is not None:
        sensors = [body.source_sensor]
        mode = mode or "max"
    if sensors is not None:
        updates.append("source_sensor = ?")
        params.append(sensors[0])
        updates.append("source_sensors = ?")
        params.append(json.dumps(sensors))
    if mode is not None:
        updates.append("sensor_mode = ?")
        params.append(mode)

    if body.curve_points is not None:
        updates.append("curve_points = ?")
        params.append(json.dumps(body.curve_points))

    if not updates:
        return {"success": False, "error": t("no_fields_to_update", lang)}

    updates.append("updated_at = CURRENT_TIMESTAMP")
    params.append(profile_id)
    await ctx.db.execute(f"UPDATE fan_profiles SET {', '.join(updates)} WHERE id = ?", tuple(params))
    await ctx.db.commit()
    # Wake the loop so any server currently running this profile applies the new
    # curve/hysteresis/safety within ~1s instead of waiting up to 30s. Also wake the
    # sensor loop so the resulting RPM change reaches the UI within ~5s instead of
    # up to one poll interval.
    wake_loop()
    wake_sensor_loop()
    return {"success": True}


@router.delete("/profiles/{profile_id}")
async def delete_profile(profile_id: ProfileId, lang: str = Depends(get_lang)):
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    existing = await ctx.db.fetchone("SELECT is_preset FROM fan_profiles WHERE id = ?", (profile_id,))
    if not existing:
        return {"success": False, "error": t("profile_not_found", lang)}
    if existing["is_preset"]:
        return {"success": False, "error": t("cannot_delete_preset", lang)}
    if await _profile_in_use(ctx.db, profile_id):
        return {"success": False, "error": t("profile_in_use", lang)}
    await ctx.db.execute("DELETE FROM fan_profiles WHERE id = ?", (profile_id,))
    await ctx.db.commit()
    return {"success": True}


async def _profile_in_use(db, profile_id: int) -> bool:
    """True while a profile is driving fans: without it they would keep their last speed."""
    for row in await db.fetchall(
        "SELECT s.fan_desired_mode, s.fanpilot_profile_id, l.fan_groups FROM servers s "
        "LEFT JOIN fan_layouts l ON l.server_id = s.id WHERE s.fanpilot_enabled = 1"
    ):
        if row["fan_desired_mode"] == "groups":
            if any(g.get("profile_id") == profile_id for g in json.loads(row["fan_groups"] or "[]")):
                return True
        elif row["fanpilot_profile_id"] == profile_id:
            return True
    return False


# === Server FanPilot control ===

@router.get("/{server_id}/status")
async def get_fanpilot_status(server_id: str, lang: str = Depends(get_lang)):
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    server = await ctx.db.fetchone(
        "SELECT fanpilot_enabled, fanpilot_profile_id, fan_desired_mode, vendor "
        "FROM servers WHERE id = ?",
        (server_id,),
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}

    profile = None
    if server["fanpilot_profile_id"]:
        profile = await ctx.db.fetchone(
            "SELECT id, name FROM fan_profiles WHERE id = ?", (server["fanpilot_profile_id"],)
        )

    # In-memory state: written by the loop, the recovery path, and the mode-change
    # route. Cold-start fallback: if the cache is at its default but the DB says
    # FanPilot is enabled, trust the DB (the loop will refresh `speed_pct` shortly).
    cached = get_last_state(server_id)
    mode = cached["mode"]
    # SX0-B: only report "fanpilot" for fan-capable vendors. A monitoring-only vendor (HPE,
    # Lenovo, generic) never has FanPilot actively driving fans, so reporting "fanpilot" would
    # be a false-active. Default a NULL/empty vendor to "dell" to match /mode's Decision G.
    if mode == "auto" and server["fanpilot_enabled"] and is_fan_capable(server["vendor"] or "dell"):
        mode = "groups" if server["fan_desired_mode"] == "groups" else "fanpilot"

    return {
        "server_id": server_id,
        "enabled": bool(server["fanpilot_enabled"]),
        "profile": profile,
        "mode": mode,
        "current_speed_pct": cached["speed_pct"],
        # What each fan group is doing, and whether heat holds them all at 100%.
        "groups": cached.get("groups", []),
        "hot": cached.get("hot", False),
    }


@router.get("/{server_id}/fans")
async def get_fans(server_id: str, lang: str = Depends(get_lang)):
    """Which fans can be told apart on this server, and the groups they are divided into."""
    ctx = get_ctx()
    server = await ctx.db.fetchone("SELECT host, vendor FROM servers WHERE id = ?", (server_id,))
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}
    vendor = server["vendor"] or "dell"
    return {
        "success": True,
        "supported": has_fan_controls(vendor),
        **await load_layout(ctx.db, server_id, server["host"], vendor),
        "detection": detection_state(server_id),
    }


@router.post("/{server_id}/fans/detect")
async def detect_fans(server_id: str, lang: str = Depends(get_lang)):
    """Start finding out which fans each command moves. Follow it with GET /{server_id}/fans."""
    ctx = get_ctx()
    server = await ctx.db.fetchone(
        "SELECT id, host, username_enc, password_enc, vendor, fan_desired_mode, "
        "fan_desired_speed FROM servers WHERE id = ?",
        (server_id,),
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}
    if not has_fan_controls(server["vendor"] or "dell"):
        return {"success": False, "error": t("fan_groups_unsupported", lang)}
    if detection_state(server_id)["running"]:
        return {"success": False, "error": t("fan_detection_running", lang)}
    start_detection(server)
    return {"success": True}


@router.delete("/{server_id}/fans/detect")
async def stop_detecting_fans(server_id: str):
    """Stop the recognition. The fans go back to what they were doing within a few seconds."""
    stop_detection(server_id)
    return {"success": True}


@router.post("/{server_id}/mode")
async def set_fanpilot_mode(server_id: str, body: FanMode, lang: str = Depends(get_lang)):
    from backend.core.crypto import decrypt
    from backend.main import auth  # AuthManager not in ModuleContext — kept (Decision J)

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    server = await ctx.db.fetchone(
        "SELECT id, host, username_enc, password_enc, vendor FROM servers WHERE id = ?",
        (server_id,),
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}
    if detection_state(server_id)["running"]:
        return {"success": False, "error": t("fan_detection_running", lang)}

    key = auth.get_encryption_key()
    host = server["host"]
    try:
        user = decrypt(server["username_enc"], key)
        pwd = decrypt(server["password_enc"], key)
    except Exception:
        # Answering with the same shape as any other failure keeps an unreadable
        # credential from being distinguishable by status code from a BMC that simply
        # refused the write.
        return {"success": False, "error": t("credentials_unreadable", lang)}
    # 04-W4-02: vendor-aware dispatch (default 'dell' if NULL/empty — Decision G).
    vendor = server["vendor"] or "dell"

    # P0-3 (D-P03-03): the route must NEVER report success on a rejected write.
    # The immediate writes (auto/manual) are driven HERE, so we inspect the returned
    # FanWriteResult. The `fanpilot` branch only flips DB state — the loop drives the
    # actual write and owns honesty there (P0-3 loop reaction), so it stays success.
    write_ok = True
    write_detail = ""
    no_answer = False
    # D-17: the demo service echoes the would-be per-vendor argv here; "" on the real path.
    argv_echo = ""

    # 05-03 (FANPILOT-RESUME-STATE / D-SR-01): persist the operator's DESIRED fan state
    # (fan_desired_mode + fan_desired_speed) on every /mode change so startup state-resume
    # can re-apply it after a restart. Intent is recorded only on a SUCCESSFUL write — we
    # never persist a 'manual @ speed' intent the BMC refused (coordinates with the 05-02
    # success-honesty fix). 'auto' clears the speed (NULL); 'fanpilot' leaves speed NULL
    # (fanpilot_profile_id already captures that case).
    half_done = False
    lock = await take_fan_lock(server_id)  # a write of the loop may be going on
    if lock is None:
        return {"success": False, "error": t("ipmi_timeout", lang)}
    try:
        # Meanwhile the server may have been removed, or have become another machine: a speed set
        # on the one it was would stay there with nobody watching it.
        now = await ctx.db.fetchone("SELECT host, vendor FROM servers WHERE id = ?", (server_id,))
        if not now or (now["host"], now["vendor"]) != (host, server["vendor"]):
            return {"success": False, "error": t("server_not_found", lang)}
        if body.mode == "auto":
            mode_res = await ctx.ipmi.set_fan_mode(host, user, pwd, manual=False, vendor=vendor)
            write_ok = mode_res is None or mode_res.ok
            write_detail = "" if write_ok else mode_res.detail
            no_answer = not write_ok and mode_res.kind == "transient"
            argv_echo = _fan_argv_echo(mode_res)
            if write_ok:
                await ctx.db.execute(
                    "UPDATE servers SET fanpilot_enabled = 0, "
                    "fan_desired_mode = 'auto', fan_desired_speed = NULL WHERE id = ?",
                    (server_id,),
                )
                set_last_state(server_id, "auto")
        elif body.mode == "manual":
            speed = body.manual_speed if body.manual_speed is not None else 50
            mode_res = await ctx.ipmi.set_fan_mode(host, user, pwd, manual=True, vendor=vendor)
            speed_res = None
            if mode_res is None or mode_res.ok:
                speed_res = await set_every_fan(ctx, server_id, (host, user, pwd), speed, vendor)
            write_ok = (mode_res is None or mode_res.ok) and (speed_res is None or speed_res.ok)
            argv_echo = _fan_argv_echo(mode_res, speed_res)
            if not write_ok:
                # Surface the rejected write's detail; prefer the speed result's message.
                failed = speed_res if (speed_res is not None and not speed_res.ok) else mode_res
                write_detail = failed.detail if failed is not None else ""
                no_answer = failed is not None and failed.kind == "transient"
            if write_ok:
                await ctx.db.execute(
                    "UPDATE servers SET fanpilot_enabled = 0, "
                    "fan_desired_mode = 'manual', fan_desired_speed = ? WHERE id = ?",
                    (speed, server_id),
                )
                set_last_state(server_id, "manual", speed)
            # On rejection: do NOT flip to a "manual @ speed" success state — leave the prior
            # state (and the prior desired intent) so /status and startup-resume reflect
            # reality, not a write that didn't take effect. A BMC that was on automatic goes back
            # to it: in manual mode it would hold its last speed with nobody watching. An answer
            # that got lost counts too: the command may have arrived.
            half_done = not write_ok and (speed_res is not None or no_answer)
        elif body.mode == "fanpilot":
            profile_id = body.profile_id
            if not profile_id:
                return {"success": False, "error": t("profile_id_required", lang)}
            if not await ctx.db.fetchone("SELECT 1 FROM fan_profiles WHERE id = ?", (profile_id,)):
                return {"success": False, "error": t("profile_not_found", lang)}
            await ctx.db.execute(
                "UPDATE servers SET fanpilot_enabled = 1, fanpilot_profile_id = ?, "
                "fan_desired_mode = 'fanpilot', fan_desired_speed = NULL WHERE id = ?",
                (profile_id, server_id),
            )
            # The loop will overwrite `speed_pct` on its first tick; until then the UI
            # shows '--' which is honest (we don't know yet).
            set_last_state(server_id, "fanpilot")
        elif body.mode == "groups":
            for group in body.groups or []:
                if bad := _bad_numbers(group):
                    return _bad_numbers_response(bad, lang)
            layout = await load_layout(ctx.db, server_id, host, vendor)
            groups = [g.model_dump(exclude_none=True) for g in body.groups or []]
            if not is_fan_capable(vendor) or not groups_fit(groups, layout["controls"]):
                return {"success": False, "error": t("fan_groups_invalid", lang)}
            for profile_id in {g["profile_id"] for g in groups if "profile_id" in g}:
                if not await ctx.db.fetchone("SELECT 1 FROM fan_profiles WHERE id = ?", (profile_id,)):
                    return {"success": False, "error": t("profile_not_found", lang)}
            await save_groups(ctx.db, server_id, host, vendor, groups)
            await ctx.db.execute(
                "UPDATE servers SET fanpilot_enabled = 1, "
                "fan_desired_mode = 'groups', fan_desired_speed = NULL WHERE id = ?",
                (server_id,),
            )
            # As for a profile: the loop writes the speeds, and says so once they are accepted.
            set_groups_state(server_id)
        else:
            return {"success": False, "error": f"Invalid mode: {body.mode}"}

        await ctx.db.commit()
    except asyncio.CancelledError:
        # The app is stopping, maybe between the manual mode and the speed: nothing says yet that
        # this server is driven, so the shutdown would leave it as it is.
        if body.mode == "manual":
            await return_fans(ctx, server, wait=False)
        raise
    finally:
        lock.release()
    if half_done and not ipmitool_known_missing():
        await return_fans(ctx, server, wait=not no_answer)
    if write_ok:
        notifier.fan_mode_changed(server_id)
    if body.mode in ("fanpilot", "groups"):
        # The first tick happens within ~1s instead of up to 30s.
        wake_loop()
    # Every mode changes fan state on the BMC, so wake the sensor loop to read back the new RPMs within ~5s instead of
    # waiting up to one poll interval.
    wake_sensor_loop()

    # Log the REAL outcome — 'rejected' (with the BMC detail in error_message) when the
    # immediate write was refused, 'success' otherwise. Never an unconditional 'success'.
    result = "success" if write_ok else "rejected"
    # D-17: when the service echoed the would-be per-vendor argv (demo mode), append it to
    # command_detail so GET /api/logs proves routing (e.g. supermicro -> 0x30 0x70 0x66) with
    # no hardware. Empty on the real path, so command_detail stays just the mode there.
    command_detail = f"{body.mode} | {argv_echo}" if argv_echo else body.mode
    await ctx.db.execute(
        "INSERT INTO command_log (server_id, command_type, command_detail, result, error_message) "
        "VALUES (?, ?, ?, ?, ?)",
        (server_id, "fan_mode", command_detail, result, None if write_ok else write_detail),
    )
    await ctx.db.commit()

    if not write_ok:
        # A write that never reached the BMC because ipmitool is not installed is not a
        # rejection, and saying so would send the operator looking at the wrong machine.
        code = "ipmi_timeout" if no_answer else "fan_write_rejected"
        code = IPMITOOL_MISSING if ipmitool_known_missing() else code
        return {
            "success": False,
            "mode": body.mode,
            "error": t(code, lang),
            **({"error_code": code} if code == IPMITOOL_MISSING else {}),
        }
    # FanPilot and the groups are announced by the loop, once its first write has been accepted.
    if body.mode not in ("fanpilot", "groups"):
        await announce_state(ctx, server_id)
    return {"success": True, "mode": body.mode}
