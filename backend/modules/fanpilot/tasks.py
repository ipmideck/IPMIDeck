"""FanPilot background task — applies fan curves based on sensor readings."""

from __future__ import annotations

import asyncio
import json
import logging
from contextlib import asynccontextmanager, nullcontext
from datetime import datetime, timedelta
from functools import partial

from backend.core.ipmi_service import FanWriteResult, classify_ipmi_error, is_fan_capable
from backend.core.notifications import notifier
from backend.core.polling import ServerPolls
from backend.modules.fanpilot.engine import (
    CURVE_EMPTY,
    CURVE_NOT_FINITE,
    CURVE_UNREADABLE,
    MAX_SAFETY_THRESHOLD,
    FanPilotController,
    combine_temps,
    curve_problem,
    normalize_profile_sensors,
)
from backend.modules.fanpilot.groups import (
    SETTLE_SECONDS,
    DetectionStopped,
    detect_controls,
    load_layout,
    mark_probing,
    save_controls,
)
from backend.modules.sensors.tasks import wake_loop as wake_sensor_loop

logger = logging.getLogger("ipmideck.modules.fanpilot")

# Active controllers per server
_controllers: dict[str, FanPilotController] = {}
_running = True

# Last known fan-control state per server — read by /api/modules/fanpilot/<id>/status
# so the UI can highlight the active mode and show the current fan-speed %.
# In-memory only; recovery on startup repopulates it (forced to {"auto", None}),
# the loop updates it after each tick, and the mode-change route updates it on
# user input.
_last_state: dict[str, dict] = {}

# 04-W1-01: Tracks the last-seen is_online state per server so the fan loop can
# detect 1→0 transitions exactly once and trigger auto-recovery. Server IDs are
# TEXT in the schema (Decision C) — use str keys. Single uvicorn worker, so
# this in-memory map is safe (PROJECT constraint: single process). Module-level
# so it survives across loop iterations; cleared on fanpilot_shutdown().
_last_online_state: dict[str, bool] = {}

# 08-03 (D-14): one-shot skip alert for MONITORING-ONLY vendors (hpe/lenovo/generic —
# is_fan_capable(vendor) is False). Maps str server_id -> the vendor last alerted, so the loop
# alerts ONCE per (server, vendor) instead of every tick. Because the loop NEVER mutates
# fanpilot_enabled for these servers (unlike the write_rejected fail-safe), switching the
# server's vendor to a fan-capable one auto-resumes control on a later tick; the else-branch
# pops the entry so a later monitoring-only switch re-arms the alert. Cleared on
# fanpilot_shutdown() alongside the other per-server maps.
_monitoring_only_alerted: dict[str, str] = {}

# === Unusable fan curve: say why the fans are at 100% ===
# interpolate_curve() answers 100% for a curve it cannot use. That is the safe answer, but
# on its own it leaves the operator with loud fans and no reason. The loop reports the
# reason ONCE per (server, profile, reason) — a toast plus a command-log entry that stays
# visible after the fact — and re-arms when the curve becomes usable again.
CURVE_NOT_JSON = "not_json"
_CURVE_PROBLEM_TEXT = {
    CURVE_EMPTY: "has no points",
    CURVE_UNREADABLE: "has a point whose temp or speed is missing or not a number",
    CURVE_NOT_FINITE: "has a point whose temp or speed is NaN or Infinity",
    CURVE_NOT_JSON: "is not valid JSON",
}
_curve_problem_alerted: dict[str, tuple[str, str]] = {}

# === P0-2 (FANPILOT-FAILSAFE-VALUE): garbage-value plausibility guard ===
# A *fresh* sensor row holding an implausible value falls through the Phase-4
# freshness gate (timestamp-only, value-blind), so the curve would happily cool
# to idle on a 0 C reading (interpolate_curve floors to the lowest curve point at
# temp <= points[0]). This value-domain guard rejects implausible temps; a SINGLE
# transient bad read must NOT trip — only N consecutive bad ticks route through the
# existing fail-safe primitive (CONTEXT D-P02-01..04). Bounds/N are named constants
# so they are easy to tune (Claude's discretion per CONTEXT).
GARBAGE_TEMP_FLOOR_C = 0.0      # <= floor is garbage (disabled-sensor-reports-0 case)
GARBAGE_TEMP_CEILING_C = 150.0  # >= ceiling is garbage (runaway/garbage-high)
GARBAGE_DEBOUNCE_TICKS = 3      # consecutive bad ticks before fail-safe (CONTEXT D-P02-02)
# Per-server consecutive-bad-tick counter (str server_id keys — mirrors
# _last_online_state / _controllers). Cleared on fanpilot_shutdown().
_garbage_counts: dict[str, int] = {}


def _check_garbage_value(server_id: str, value: float) -> bool:
    """Update the per-server debounce counter for one tick; return True to trip fail-safe.

    A value at/below GARBAGE_TEMP_FLOOR_C or at/above GARBAGE_TEMP_CEILING_C is a "bad
    tick": the counter increments and we return True only once it reaches
    GARBAGE_DEBOUNCE_TICKS (so a single transient bad read never trips). A plausible
    value resets the counter to 0 and returns False. The fan loop calls this helper
    inline so behavior is identical to a direct guard; factored out only so the debounce
    logic is unit-testable without driving the whole loop.
    """
    if value <= GARBAGE_TEMP_FLOOR_C or value >= GARBAGE_TEMP_CEILING_C:
        _garbage_counts[server_id] = _garbage_counts.get(server_id, 0) + 1
        return _garbage_counts[server_id] >= GARBAGE_DEBOUNCE_TICKS
    # Good read — reset the per-server counter so transient blips don't accumulate.
    _garbage_counts[server_id] = 0
    return False


# === C11 (FANPILOT-FAILSAFE-VALUE): vanished source sensor gap guard ===
# A vanished source row (missing / NULL value) is INVISIBLE to the downstream Phase-4
# freshness gate (which only runs when a row exists), so a disappearing source sensor would
# otherwise leave the fans pinned indefinitely with the controller blind. Track the gap here
# per server: seeded to 'now' on first sight so a SINGLE missing tick never trips; only a
# sustained gap (>= stale_threshold) routes through the SAME fail-safe primitive. Monotonic
# seconds (jump-free). Cleared in _recover_to_bmc_auto + fanpilot_shutdown.
_source_last_seen: dict[str, float] = {}


def _check_source_missing(
    server_id: str, has_reading: bool, stale_threshold: float, now: float | None = None
) -> bool:
    """Update the per-server source-gap tracker for one tick; return True to trip fail-safe.

    Mirrors _check_garbage_value (monotonic clock injectable for tests). A usable reading
    refreshes last-seen and returns False. A missing reading on FIRST sight seeds last-seen
    to now and returns False (a single missing tick never trips). A missing reading whose
    recorded last-seen is older than stale_threshold returns True.
    """
    import time

    t = now if now is not None else time.monotonic()
    if has_reading:
        _source_last_seen[server_id] = t
        return False
    last = _source_last_seen.get(server_id)
    if last is None:
        # First sight: seed, don't trip on one missing tick.
        _source_last_seen[server_id] = t
        return False
    return (t - last) >= stale_threshold


# Servers whose BMC has not taken the fail-safe yet, as id -> (address, reason): every tick tries
# again. Whatever mode is set after it takes its place.
_failsafe_due: dict[str, tuple[str, str]] = {}

# The speed the loop last gave to all the fans of a server at once. It is the only command that
# reaches a fan no single one moves. Forgotten when something else may have moved the fans since,
# so that it is sent again.
_sent_to_all: dict[str, int | None] = {}


def set_last_state(server_id: str, mode: str, speed_pct: int | None = None) -> None:
    """Update the cached mode/speed for a server.

    When ``mode == "auto"`` the cached speed is cleared (the BMC owns it).
    When ``speed_pct is None`` for manual/fanpilot, the previous speed is preserved.
    """
    _failsafe_due.pop(server_id, None)
    _sent_to_all.pop(server_id, None)
    if mode == "auto":
        _last_state[server_id] = {"mode": "auto", "speed_pct": None}
        return
    prev = _last_state.get(server_id, {})
    _last_state[server_id] = {
        "mode": mode,
        "speed_pct": speed_pct if speed_pct is not None else prev.get("speed_pct"),
    }


def set_groups_state(server_id: str, groups: list[dict] | None = None, hot: bool = False) -> None:
    """Cache what the fan groups of a server are doing: [{"name": ..., "speed_pct": ...}].

    Without ``groups`` the mode was only just chosen and no speed has been written yet. ``hot``
    means a temperature is over its limit and every group is held at 100%.
    """
    if groups is None:
        # The groups may not be the ones of before: no memory of theirs applies.
        for tracker in (
            _controllers, _garbage_counts, _source_last_seen, _curve_problem_alerted, _sent_to_all,
        ):
            _drop_server(tracker, server_id)
    _failsafe_due.pop(server_id, None)
    _last_state[server_id] = {
        "mode": "groups",
        "speed_pct": max((g["speed_pct"] for g in groups), default=None) if groups else None,
        "groups": groups or [],
        "hot": hot,
    }


def get_last_state(server_id: str) -> dict:
    """Return cached state for a server, or a safe default."""
    return _last_state.get(server_id, {"mode": "auto", "speed_pct": None})


# The loop and whoever changes the mode both write to the fans of a server: one at a time, or a
# speed of the loop that arrives after a switch to automatic would hold the fans there for good.
_fan_locks: dict[str, asyncio.Lock] = {}


def fan_lock(server_id: str) -> asyncio.Lock:
    """Held by whoever is writing to the fans of a server."""
    return _fan_locks.setdefault(server_id, asyncio.Lock())


# How long someone in front of a page waits for the fans of a server.
_CLICK_SECONDS = 10.0
_clicks: dict[str, int] = {}  # server id -> how many are waiting


async def take_fan_lock(server_id: str) -> asyncio.Lock | None:
    """fan_lock, already held: the caller releases it. None when it does not come free in time,
    because whoever has it is waiting for a BMC that does not answer."""
    lock = fan_lock(server_id)
    _clicks[server_id] = _clicks.get(server_id, 0) + 1
    try:
        async with asyncio.timeout(_CLICK_SECONDS):
            await lock.acquire()
    except TimeoutError:
        return None
    finally:
        _clicks[server_id] -= 1
        if not _clicks[server_id]:
            del _clicks[server_id]
    return lock


def _let_clicks_first(server_id: str) -> None:
    """Before the command for one fan: whoever is waiting in front of a page goes first.

    A server with a speed for each fan takes one command per fan, several seconds in all. The
    loop starts again afterwards, also when the click changes nothing. A single command for all
    the fans does not give way: it is how a hot server gets its 100%, and requests that keep
    coming would put it off every time.
    """
    if server_id in _clicks:
        wake_loop()
        raise _Overtaken


class _Overtaken(Exception):
    """Someone else decides about these fans now: the loop must not write to them."""


@asynccontextmanager
async def _while_driving(ctx, server):
    """Hold the fans of a server the loop is about to write to.

    ``server`` was read when the tick began. _Overtaken is raised when meanwhile another mode
    or profile was chosen, the fans are being recognised, or the server was removed or changed
    machine. With "groups" in it, also when those are no longer the groups of the server.
    """
    if server["id"] in _detections:
        raise _Overtaken
    async with fan_lock(server["id"]):
        now = await ctx.db.fetchone(
            "SELECT host, vendor, fan_desired_mode, fanpilot_enabled, fanpilot_profile_id "
            "FROM servers WHERE id = ?",
            (server["id"],),
        )
        if not now or not now["fanpilot_enabled"] or any(
            now.get(key) != server.get(key)
            for key in ("host", "vendor", "fan_desired_mode", "fanpilot_profile_id")
        ):
            raise _Overtaken
        if "groups" in server:
            layout = await load_layout(
                ctx.db, server["id"], server["host"], server["vendor"] or "dell"
            )
            if layout["groups"] != server["groups"]:
                raise _Overtaken
        yield


async def announce_state(ctx, server_id: str) -> None:
    """Tell open pages which mode a server is in now.

    The curve loop announces only the writes it makes itself. Without this, a page keeps
    showing "FanPilot active" after a switch to manual or auto, or after the fail-safe.
    Display only: a failure here must never reach the fan-control path that called it.
    """
    state = get_last_state(server_id)
    try:
        if ctx.ws is None:
            return
        await ctx.ws.broadcast_fanpilot_status(
            server_id=server_id,
            mode=state["mode"],
            profile=None,
            speed_pct=state["speed_pct"],
            source_temp=None,
            **({"groups": state["groups"], "hot": state["hot"]} if "groups" in state else {}),
        )
    except Exception:
        logger.exception("Could not announce the fan mode of %s", server_id)


# Wake signal — lets routes ask the loop to run a tick now instead of waiting for the
# next 30s sleep. Used after a profile is edited or (re)activated, so changes propagate
# to the fans within ~1s instead of up to 30s. None until the loop starts.
_wake_event: asyncio.Event | None = None


def wake_loop() -> None:
    """Wake the fanpilot loop to run a tick immediately. No-op before the loop starts."""
    if _wake_event is not None:
        _wake_event.set()


def _parse_sqlite_timestamp(ts: str | None) -> datetime | None:
    """Normalize a SQLite-stored timestamp to a naive UTC datetime.

    SQLite's CURRENT_TIMESTAMP yields 'YYYY-MM-DD HH:MM:SS' (space, no tz).
    Some rows may come back already-normalized to ISO ('YYYY-MM-DDTHH:MM:SS[Z]')
    if produced by other code paths. Returns None on parse failure.
    """
    if not ts:
        return None
    s = ts.replace(" ", "T")
    if s.endswith("Z"):
        s = s[:-1]
    try:
        return datetime.fromisoformat(s)
    except ValueError:
        return None


def _whole_number(raw: str | None, default: int) -> int:
    """A setting as a whole number. Earlier versions stored 80 as "80.0"."""
    try:
        return int(float(raw))
    except (TypeError, ValueError, OverflowError):
        return default


def _resolve_failsafe(mode_raw: str | None, speed_raw: str | None) -> tuple[str, int]:
    """Normalize the persisted fail-safe config into (mode, speed).

    quick-260626-4px: defaults are safety-first — mode='fixed', speed=100 — so a
    missing/garbage config "fails to full fan speed" (BMC auto under-cools
    third-party GPUs the BMC's own fan curve does not model). speed is clamped to
    0..100; any parse error falls back to 100.
    """
    mode = (mode_raw or "fixed").lower()
    if mode not in ("fixed", "bmc_auto"):
        mode = "fixed"
    return mode, max(0, min(100, _whole_number(speed_raw, 100)))


# Time for the fail-safe to reach a BMC. The read that may be going on comes first, and some BMCs
# take 16 s for one.
_FAILSAFE_SECONDS = 45.0


async def _recover_to_bmc_auto(
    ctx,
    server_id: str,
    host: str,
    username_enc: str,
    password_enc: str,
    reason: str,
    vendor: str = "dell",
    again: bool = False,
) -> None:
    """Best-effort apply the fail-safe action + persist fanpilot_enabled=0 + log to command_log.

    Implements both 04-W1-01 (offline transition) and 04-W1-02 (stale sensor)
    recovery pathways. The applied action is governed by the operator's fail-safe
    setting (quick-260626-4px), read from app_config defaulting safety-first:

      - fanpilot.failsafe_mode == "fixed" (DEFAULT): force manual mode at
        fanpilot.failsafe_speed (default 100). "Fail to full speed" — BMC auto
        under-cools third-party GPUs the BMC does not model in its fan curve.
      - fanpilot.failsafe_mode == "bmc_auto": restore BMC-auto (legacy behavior).

    The command_log INSERT uses the REAL schema columns (command_type,
    command_detail, result — Decision F).

    Best-effort means: every step is wrapped in try/except. If BMC is
    unreachable (the offline case is the EXPECTED case), the IPMI call will
    fail and we proceed to persist + log anyway, so that FanPilot is off. The fans
    are still at their last speed then: the loop calls this again at every tick,
    silently, until the BMC takes it (_failsafe_due).

    Args:
        ctx: backend.modules context (has db, ipmi).
        server_id: TEXT primary key from servers.id.
        host: BMC host or IP.
        username_enc / password_enc: AES-encrypted credentials from servers table.
        reason: Free-form label for the warning log line
            ("offline_transition" or "sensor_stale").
        vendor: Server vendor for 04-W4-02 dispatch. Defaults to 'dell' so an
            unconfigured row keeps the Dell baseline.
        again: The BMC did not take it before, and that has been said.
    """
    from backend.core.crypto import decrypt
    from backend.main import auth

    # quick-260626-4px: read the operator's fail-safe choice (defaults safety-first
    # when the row is missing — fixed @ 100). Mode flips take effect at the next
    # recovery without restart.
    mode, speed = _resolve_failsafe(
        await ctx.db.get_config("fanpilot.failsafe_mode", "fixed"),
        await ctx.db.get_config("fanpilot.failsafe_speed", "100"),
    )
    vendor = vendor or "dell"

    # Best-effort IPMI apply. Decryption can raise if the credential blob is
    # malformed; wrap it. 04-W4-02: forward the server vendor (Decision G default).
    #
    # PITFALL 5 (D-P03-05): after 05-01, set_fan_* RETURN a FanWriteResult instead of
    # raising on a BMC rejection. A HARD-rejected fail-safe write (the doubly-rejected
    # 0xd4 case — the BMC won't even accept the fail-safe command) returns ok=False
    # WITHOUT raising, so the bare try/except no longer catches it. We must inspect the
    # returned .ok here: if the fail-safe write itself was rejected, the fail-safe did
    # NOT apply — record alert-only, never claim 'applied'. `ipmi_ok` distinguishes a
    # genuinely-applied fail-safe from one the BMC refused. `failsafe_rejected` is set
    # only when a write returned not-ok (vs an exception, which is the offline case).
    ipmi_ok = True
    failsafe_rejected = False
    try:
        key = auth.get_encryption_key()
        user = decrypt(username_enc, key)
        pwd = decrypt(password_enc, key)
        async with asyncio.timeout(_FAILSAFE_SECONDS):
            # Force manual mode and pin the configured speed (fail to full speed), or restore
            # BMC-auto fan mode (legacy behavior).
            results = [
                await ctx.ipmi.set_fan_mode(
                    host, user, pwd, manual=mode == "fixed", vendor=vendor
                )
            ]
            if mode == "fixed":
                results.append(await ctx.ipmi.set_fan_speed(host, user, pwd, speed, vendor=vendor))
        # The fail-safe applied only if ALL the writes were accepted.
        failed = [r for r in results if r is not None and not r.ok]
        ipmi_ok = not failed
        # A write that got no answer is transient: the BMC did not refuse anything.
        failsafe_rejected = any(r.kind != "transient" for r in failed)
        if failsafe_rejected and not again:
            # The BMC accepted the connection but REJECTED the fail-safe command itself
            # (e.g. 0xd4 lockout). The loop's write_rejected path already broadcasts a
            # critical alert AFTER this call, so the operator is signalled; our job here
            # is to NOT record a false "applied".
            logger.warning(
                "FanPilot fail-safe write also rejected; alert-only server_id=%s reason=%s",
                server_id, reason,
            )
    except Exception:
        ipmi_ok = False
    if not ipmi_ok and again:
        return  # already said: the next tick tries again
    if not ipmi_ok and not failsafe_rejected:
        # The offline case is the EXPECTED case here — log at warning so it's visible.
        logger.warning(
            "FanPilot recovery: BMC unreachable for server %s (host=%s, reason=%s)",
            server_id, host, reason,
        )

    # Persist fanpilot_enabled=0 + write the idempotency marker even if the BMC
    # was unreachable — the offline-transition case is exactly when the BMC
    # CAN'T be talked to, but we still need to ensure the next online tick
    # doesn't auto-resume manual mode (CONTEXT 04-W1-01: stay recovered, user
    # must manually re-engage).
    try:
        # (unchanged) always persist the enabled=0 idempotency anchor — every reason, every
        # ipmi state (incl. the unreachable-BMC exception path) — so the next online tick
        # doesn't auto-resume manual mode.
        await ctx.db.execute(
            "UPDATE servers SET fanpilot_enabled = 0 WHERE id = ?",
            (server_id,),
        )
        # C13: a recovered FANPILOT-intent server must not be re-marked 'fanpilot' by
        # _startup_state_resume (status/reality drift — the loop never drives a recovered
        # server). Realign ONLY the 'fanpilot' row, and ONLY when the fail-safe genuinely
        # applied (ipmi_ok and not failsafe_rejected). A deliberate 'manual' pin is
        # intentionally LEFT UNTOUCHED so it survives recovery + restart (C8 / D-SR / the
        # GPU-cook invariant) — that is why the UPDATE is scoped to fan_desired_mode='fanpilot'
        # (or 'groups', driven by the same loop) and never an unconditional intent clear. command_log.result encodes the applied
        # fail-safe; fan_desired_* is the durable resume intent only.
        if ipmi_ok and not failsafe_rejected:
            await ctx.db.execute(
                "UPDATE servers SET fan_desired_mode = 'auto', fan_desired_speed = NULL "
                "WHERE id = ? AND fan_desired_mode IN ('fanpilot', 'groups')",
                (server_id,),
            )
        # FIX-03 idempotency (quick-260626-4px option (a)): command_detail STAYS
        # 'auto' for BOTH branches so the FIX-03 layer-3 startup-recovery query
        # (which only re-fires when the latest fan_mode command_detail is 'manual'
        # or 'fanpilot') is left untouched and never loops. The APPLIED action is
        # encoded in `result` instead: 'failsafe_fixed_<speed>' vs 'failsafe_auto'.
        #
        # PITFALL 5: when the fail-safe write ITSELF was rejected by the BMC
        # (failsafe_rejected) or got no answer, do NOT record an "applied" marker — the
        # fail-safe did not take effect. The one that takes effect later has its own entry.
        if not ipmi_ok and not failsafe_rejected:
            await _record_command_log(
                ctx, server_id, "auto", "failsafe_not_applied",
                error_message="No answer from the BMC: safety mode not applied yet",
            )
        else:
            if failsafe_rejected:
                result = "failsafe_rejected"
            else:
                result = f"failsafe_fixed_{speed}" if mode == "fixed" else "failsafe_auto"
            await ctx.db.execute(
                "INSERT INTO command_log (server_id, command_type, command_detail, result) "
                "VALUES (?, ?, ?, ?)",
                (server_id, "fan_mode", "auto", result),
            )
        await ctx.db.commit()
    except Exception:
        logger.exception("FanPilot recovery: DB persist failed for server %s", server_id)
        return

    # Reflect what was ACTUALLY applied in the in-memory mode cache so /status is
    # accurate immediately. fixed -> manual @ speed; bmc_auto -> auto.
    if not ipmi_ok:
        _fail_safe_later(server_id, host, vendor, reason)
    elif mode == "fixed":
        set_last_state(server_id, "manual", speed)
    else:
        set_last_state(server_id, "auto")
    await announce_state(ctx, server_id)
    # Drop the controller; user must re-engage to recreate it with the new
    # profile settings (CONTEXT 04-W1-01: no auto-resume after recovery).
    _drop_server(_controllers, server_id)
    # C11: clear the source-gap tracker so a recovered server starts fresh on re-engage.
    _drop_server(_source_last_seen, server_id)

    logger.warning(
        "FanPilot fail-safe %s server_id=%s reason=%s mode=%s speed=%s",
        "applied" if ipmi_ok else "NOT applied", server_id, reason, mode,
        speed if mode == "fixed" else "-",
    )
    applied = {"fixed": "fixed", "bmc_auto": "auto"}[mode] if ipmi_ok else "none"
    notifier.fans_stopped(server_id, reason, applied, speed)


def _fail_safe_later(server_id: str, host: str, vendor: str, reason: str) -> None:
    """The BMC has not taken the fail-safe: it goes on doing what it was last told."""
    if not is_fan_capable(vendor):
        set_last_state(server_id, "auto")  # only monitored: there is nothing to try
        return
    set_last_state(server_id, "manual")
    _failsafe_due[server_id] = (host, reason)


async def _retry_fail_safe(ctx, server_id: str) -> None:
    async with fan_lock(server_id):
        server = await ctx.db.fetchone("SELECT * FROM servers WHERE id = ?", (server_id,))
        host, reason = _failsafe_due.get(server_id, (None, None))
        if server and server["host"] == host:
            await _recover_to_bmc_auto(
                ctx, server_id, host, server["username_enc"], server["password_enc"],
                reason=reason, vendor=server["vendor"] or "dell", again=True,
            )


async def _fail_safe(ctx, server, reason: str) -> None:
    """The fail-safe, for a server the loop is driving."""
    async with _while_driving(ctx, server):
        await _recover_to_bmc_auto(
            ctx, server["id"], server["host"], server["username_enc"], server["password_enc"],
            reason=reason, vendor=server["vendor"] or "dell",
        )


# How long whoever removes a server waits for its fans to be back, and how long they go on being
# tried after that.
_RELEASE_SECONDS = 10.0
_RELEASE_LIMIT_SECONDS = 600.0
# How long the BMCs may hold up the end of the app.
_SHUTDOWN_SECONDS = 15.0
_RETRY_SECONDS = 1.0
_ACCEPTED = FanWriteResult(True, "ok", None, "")
_releases: set[asyncio.Task] = set()


async def _set_auto(ctx, server) -> FanWriteResult:
    from backend.core.crypto import decrypt
    from backend.main import auth

    key = auth.get_encryption_key()
    user, password = (decrypt(server[k], key) for k in ("username_enc", "password_enc"))
    try:
        return await ctx.ipmi.set_fan_mode(
            server["host"], user, password, manual=False, vendor=server["vendor"] or "dell"
        ) or _ACCEPTED
    except Exception as why:
        return classify_ipmi_error(why)


async def _until_auto(ask, seconds: float, pause: float) -> str | None:
    """Ask a BMC to take its fans back until it does. Returns why it did not, or None.

    A refusal is final: only a BMC that is busy or silent is asked again.
    """
    why = "no answer"
    try:
        async with asyncio.timeout(seconds):
            while not (result := await ask()).ok:
                why = result.detail
                if result.kind != "transient":
                    return why
                await asyncio.sleep(pause)
            return None
    except TimeoutError:
        return why


async def release_fans(ctx, server) -> None:
    """Give the fans back to the BMC of a server that IPMIDeck stops controlling.

    Otherwise they would stay at their last speed with nobody watching the temperatures.
    ``server``: its row as it was before it was removed, or before its address or vendor changed.
    """
    server_id, vendor = server["id"], server["vendor"] or "dell"
    modes = {server["fan_desired_mode"] or "auto", get_last_state(server_id)["mode"]}
    # A lock that is taken: a speed is being written right now, and nobody has noted it yet.
    driven = server["fanpilot_enabled"] or modes != {"auto"} or fan_lock(server_id).locked()
    if not is_fan_capable(vendor) or not driven:
        return
    stop_detection(server_id)
    await return_fans(ctx, server)


async def return_fans(ctx, server, wait: bool = True) -> None:
    """Have the BMC of a server drive its fans again, unless something here is driving them.

    One that is busy or silent only holds up the caller for a while, or not at all without
    ``wait``: the rest is done in the background.
    """
    task = asyncio.create_task(_release(ctx, server))
    _releases.add(task)
    task.add_done_callback(_releases.discard)
    if wait:
        await asyncio.wait({task}, timeout=_RELEASE_SECONDS)


async def _release(ctx, server) -> None:
    server_id, why = server["id"], "the app was stopped"
    try:
        async with fan_lock(server_id):  # after the write that may be going on
            now = await _machine_now(ctx, server_id)
            if now and now != _machine(server):
                # The new machine starts on automatic. A profile goes on: the loop drives it.
                await ctx.db.execute(
                    "UPDATE servers SET fan_desired_mode = 'auto', fan_desired_speed = NULL "
                    "WHERE id = ? AND fanpilot_enabled = 0", (server_id,),
                )
                await ctx.db.commit()
                set_last_state(server_id, "auto")
                await announce_state(ctx, server_id)
        why = await _until_auto(
            partial(_release_once, ctx, server), _RELEASE_LIMIT_SECONDS, 5 * _RETRY_SECONDS
        )
    except Exception as error:
        why = repr(error)
    finally:
        if why:
            logger.warning("Fans of %s not given back to its BMC: %s", server_id, why)
    await _forget_if_removed(ctx, server_id)


def _machine(server) -> tuple[str, str]:
    """What a server's commands depend on: its address and its vendor."""
    return server["host"], server["vendor"] or "dell"


async def _machine_now(ctx, server_id: str) -> tuple[str, str] | None:
    now = await ctx.db.fetchone("SELECT host, vendor FROM servers WHERE id = ?", (server_id,))
    return now and _machine(now)


async def _release_once(ctx, server) -> FanWriteResult:
    # The lock is that of the machine the server is now, which must not wait for the old one.
    same = await _machine_now(ctx, server["id"]) == _machine(server)
    async with fan_lock(server["id"]) if same else nullcontext():
        rows = await ctx.db.fetchall(
            "SELECT id FROM servers WHERE host = ? AND COALESCE(vendor, 'dell') = ?",
            _machine(server),
        )
        # Not the mode in the row: a fixed speed stays there after a fail-safe has ended it.
        if any(get_last_state(row["id"])["mode"] != "auto" for row in rows):
            return _ACCEPTED  # its fans are being driven, maybe as another server
        return await _set_auto(ctx, server)


# === P0-3 read-back state ===
# Per-server pending read-back record set by an ACCEPTED write and consumed on the NEXT
# tick (D-P03-02: prefer next-tick directional compare — no latency in the write path).
# Shape: {"target": int, "baseline_rpm": float | None}. baseline_rpm is the mean fan RPM
# captured at command time so the next tick can check DIRECTIONAL movement. Cleared in
# fanpilot_shutdown(). Read-back is best-effort and NEVER trips recovery.
_pending_readback: dict[str, dict] = {}
# C12: per-server last-COMMANDED speed (survives across ticks, unlike _pending_readback which
# is popped each tick by _readback_confirm). Gives the read-back a REAL directional baseline so
# a down-command whose RPM drifts up is not mislabeled 'confirmed'. Observability only — NO
# thermal-safety change (read-back still never trips recovery). Cleared in fanpilot_shutdown().
_last_commanded_speed: dict[str, int] = {}


def _drop_server(tracker: dict, server_id: str) -> None:
    """Remove what a tracker holds for a server and for each of its fan groups (id#0, id#1...)."""
    for key in [k for k in tracker if k == server_id or k.startswith(f"{server_id}#")]:
        del tracker[key]


def forget_server(server_id: str) -> None:
    """Drop every per-server tracker a deleted server left behind.

    All of these are keyed by server id and were only ever cleared at shutdown, so a
    deleted server kept a controller, a curve state and several counters alive for the
    lifetime of the process.
    """
    for tracker in (
        _controllers, _last_state, _last_online_state, _monitoring_only_alerted,
        _garbage_counts, _source_last_seen, _pending_readback, _last_commanded_speed,
        _curve_problem_alerted, _detection_error, _failsafe_due, _fan_locks, _sent_to_all,
    ):
        _drop_server(tracker, server_id)
    stop_detection(server_id)


async def _forget_if_removed(ctx, server_id: str) -> None:
    """End a task that may have gone on after its server was removed, and forgotten, meanwhile."""
    if not await ctx.db.fetchone("SELECT 1 FROM servers WHERE id = ?", (server_id,)):
        forget_server(server_id)


# Read-back dead-band: ignore RPM changes smaller than this fraction of baseline OR this
# many absolute RPM (sensor jitter is not movement). 05-RESEARCH §"P0-3 RPM Read-Back".
_READBACK_DEADBAND_FRAC = 0.05
_READBACK_DEADBAND_RPM = 200.0
# Bounded in-tick retries for a TRANSIENT fan write (~1-2s backoff each — D-P03-04).
_WRITE_RETRY_ATTEMPTS = 3


def _mean_fan_rpm(readings: list[dict]) -> float | None:
    """Mean RPM of fan-type sensors with a numeric value, or None if none readable.

    Selects fans by type=="fan" (unit-derived) — NEVER by name regex (Supermicro fan
    names have no "RPM"; 05-RESEARCH §"Fan RPM sensor naming").
    """
    rpms = [
        float(r["value"])
        for r in readings
        if r.get("type") == "fan" and isinstance(r.get("value"), (int, float))
    ]
    if not rpms:
        return None
    return sum(rpms) / len(rpms)


async def _record_command_log(
    ctx, server_id: str, detail: str, result: str, error_message: str | None = None
) -> None:
    """Best-effort command_log INSERT (the loop's own outcome marker)."""
    try:
        await ctx.db.execute(
            "INSERT INTO command_log "
            "(server_id, command_type, command_detail, result, error_message) "
            "VALUES (?, ?, ?, ?, ?)",
            (server_id, "fan_mode", detail, result, error_message),
        )
        await ctx.db.commit()
    except Exception:
        logger.exception("FanPilot: command_log write failed for server %s", server_id)


async def _report_curve_problem(ctx, server, key: str, problem: str | None) -> None:
    """Tell the operator, once, why this server's fans are held at 100%.

    ``problem`` is a curve_problem() reason (or CURVE_NOT_JSON), None when the curve is
    usable. ``key`` is the server id, or the id of one of its fan groups. Best-effort: a failure to notify must never stop the fan write that follows.
    """
    server_id = server["id"]
    if problem is None:
        _curve_problem_alerted.pop(key, None)
        return
    profile = server["profile_name"] or "Custom"
    if _curve_problem_alerted.get(key) == (profile, problem):
        return
    _curve_problem_alerted[key] = (profile, problem)
    message = (
        f"Fan curve of profile '{profile}' {_CURVE_PROBLEM_TEXT[problem]}; "
        f"fans held at 100% until the curve is fixed"
    )
    logger.warning("FanPilot server_id=%s: %s", server_id, message)
    await _record_command_log(
        ctx, server_id, f"fan curve unusable ({problem})", "held_at_100", error_message=message
    )
    if ctx.ws is not None:
        try:
            await ctx.ws.broadcast_alert(
                server_id, "warning", "FanPilot", message, 100, profile=profile,
                code="curve_empty" if problem == CURVE_EMPTY else "curve_unreadable",
            )
        except Exception:
            logger.exception("FanPilot: curve alert broadcast failed for %s", server_id)


async def _readback_confirm(ctx, server) -> None:
    """Best-effort RPM read-back of a PRIOR accepted write — observational, never a trip.

    Runs at the TOP of a tick for any server with a pending read-back from the previous
    tick. Reads fan RPM (type=="fan"), compares DIRECTIONALLY vs the captured baseline with
    a dead-band, and records command_log result='confirmed' (moved the right way) or
    'applied_unverified' (no readable RPM / inconclusive / read error). NEVER calls
    _recover_to_bmc_auto — read-back is the confirming layer, not a fail-safe trigger
    (D-P03-02 / Success Criterion #3).
    """
    server_id = server["id"]
    pending = _pending_readback.pop(server_id, None)
    if pending is None:
        return
    from backend.core.crypto import decrypt
    from backend.main import auth

    result = "applied_unverified"
    try:
        key = auth.get_encryption_key()
        user = decrypt(server["username_enc"], key)
        pwd = decrypt(server["password_enc"], key)
        readings = await ctx.ipmi.get_sensor_readings(server["host"], user, pwd)
        now_rpm = _mean_fan_rpm(readings)
        baseline = pending.get("baseline_rpm")
        prev_target = pending.get("prev_target", pending["target"])
        # C12: skip the directional 'confirmed' when the target is UNCHANGED — no thermal
        # change occurred, so direction is undefined and an RPM move (either way) must not be
        # claimed as a directional confirmation. Leaves 'applied_unverified'.
        if now_rpm is not None and baseline is not None and pending["target"] != prev_target:
            delta = now_rpm - baseline
            dead_band = max(_READBACK_DEADBAND_RPM, baseline * _READBACK_DEADBAND_FRAC)
            commanded_up = pending["target"] > prev_target
            if abs(delta) >= dead_band and (
                (commanded_up and delta > 0) or (not commanded_up and delta < 0)
            ):
                result = "confirmed"
    except Exception:
        # Read-back is best-effort; a read error is inconclusive, NOT a trip.
        logger.debug("FanPilot read-back inconclusive for server %s", server_id, exc_info=True)
    await _record_command_log(ctx, server_id, "fanpilot", result)


async def _has_unmoved_fan(ctx, server_id: str, controls: list[dict], seconds: float) -> bool:
    """True when the server has a fan that no single command moves."""
    known = {fan for control in controls for fan in control["fans"]}
    rows = await ctx.db.fetchall(
        "SELECT DISTINCT sensor_name FROM sensor_readings WHERE server_id = ? "
        "AND sensor_type = 'fan' AND value > 0 AND timestamp >= datetime('now', ?)",
        (server_id, f"-{int(seconds)} seconds"),
    )
    return any(row["sensor_name"] not in known for row in rows)


async def _apply_fan_write(
    ctx, server, target_speed: int, speeds: dict[int, int] | None = None,
    everything_first: bool = False,
) -> bool:
    """Apply a FanPilot fan write and react to the FanWriteResult (P0-3 / D-P03-04).

    Returns True when the write was ACCEPTED and the caller may broadcast active control;
    False when it fell back to fail-safe (the caller must NOT broadcast a false 'active').

    Reaction policy:
      - transient failure -> up to _WRITE_RETRY_ATTEMPTS in-tick retries (~1-2s backoff), each
        only if the server is still driven the same way; the fans are free in between
      - hard reject / unsupported -> NO retries (deterministic; retrying can't succeed)
      - either exhaustion -> _recover_to_bmc_auto(reason='write_rejected') + critical alert
      - accepted -> arm a best-effort next-tick read-back (records applied_unverified)

    ``speeds`` ({fan control: percent}) gives each control its own speed; target_speed is then
    the highest of them, and there is no read-back: the mean RPM of fans that go separate ways
    says nothing. ``everything_first`` sends target_speed to all the fans before that, for those
    no single command moves. The others jump up for a few seconds, so only where there are any.
    """
    from backend.core.crypto import decrypt
    from backend.main import auth

    server_id = server["id"]
    host = server["host"]
    vendor = server["vendor"] or "dell"
    key = auth.get_encryption_key()
    user = decrypt(server["username_enc"], key)
    pwd = decrypt(server["password_enc"], key)

    # Capture a baseline mean fan RPM BEFORE the write so the next-tick read-back can
    # check directional movement. Best-effort — a read error just means no baseline.
    baseline_rpm: float | None = None
    if speeds is None:
        try:
            baseline_rpm = _mean_fan_rpm(
                await ctx.ipmi.get_sensor_readings(host, user, pwd)
            )
        except Exception:
            baseline_rpm = None

    async def write_speed():
        # Groups that want the same speed need one command, not one for each fan.
        together = speeds is None or set(speeds.values()) == {target_speed}
        if together or (everything_first and _sent_to_all.get(server_id) != target_speed):
            res = await ctx.ipmi.set_fan_speed(host, user, pwd, target_speed, vendor=vendor)
            _sent_to_all[server_id] = target_speed if res.ok else None
            if not res.ok:
                return res
        if together:
            # On a Supermicro that command names zones 0 and 1: any other needs its own.
            others = {
                control: target_speed for control in speeds or ()
                if vendor.lower() == "supermicro" and control > 1
            }
            if others:
                res = await ctx.ipmi.set_fan_speeds(host, user, pwd, others, vendor=vendor)
            return res
        for control, speed in speeds.items():
            _let_clicks_first(server_id)
            res = await ctx.ipmi.set_fan_speeds(host, user, pwd, {control: speed}, vendor=vendor)
            if not res.ok:
                break  # the caller decides for the whole server: not one more timeout per fan
        return res

    for attempt in range(_WRITE_RETRY_ATTEMPTS + 1):
        if attempt:
            await asyncio.sleep(_RETRY_SECONDS * attempt)
        async with _while_driving(ctx, server):
            # C2: every attempt sends BOTH writes; a transient mode failure must not be masked by
            # a successful speed write (the BMC could otherwise stay in auto while the speed
            # write reports ok).
            mode_res = await ctx.ipmi.set_fan_mode(host, user, pwd, manual=True, vendor=vendor)
            res = await write_speed()
            # A rejected mode set is as fatal as a rejected speed set.
            if mode_res is not None and not mode_res.ok:
                res = mode_res
            if res.ok:
                break
            if res.kind == "transient" and attempt < _WRITE_RETRY_ATTEMPTS:
                # Bounded in-tick retries only for transient failures (D-P03-04). A hard
                # reject / unsupported gets none — retrying can't succeed.
                continue
            # Hard reject OR retries exhausted OR unsupported -> fail-safe + alert + STOP
            # broadcasting active control (today the loop swallowed the exception and still
            # broadcast a false 'fanpilot active').
            await _recover_to_bmc_auto(
                ctx, server_id, server["host"], server["username_enc"],
                server["password_enc"], reason="write_rejected",
                vendor=server["vendor"] or "dell",
            )
            await ctx.ws.broadcast_alert(
                server_id, "critical", "FanPilot",
                f"Fan write rejected ({res.detail})", target_speed,
                code="write_rejected",
            )
            return False  # caller must NOT broadcast a false 'fanpilot active'

    if speeds is not None:
        return True

    # Accepted: arm a best-effort next-tick read-back. Never blocks the write path.
    # C12: use the REAL last-commanded speed as prev_target (the prior pending record is
    # popped each tick by _readback_confirm, so reading it here would always equal target and
    # make commanded_up always True). Default to target_speed on first command (direction
    # undefined -> the read-back skips the directional 'confirmed' for an unchanged target).
    prev_commanded = _last_commanded_speed.get(server_id, target_speed)
    _pending_readback[server_id] = {
        "target": target_speed,
        "prev_target": prev_commanded,
        "baseline_rpm": baseline_rpm,
    }
    # Record this as the last-commanded speed so the NEXT command's read-back has a real
    # directional baseline (set AFTER arming so prev_target above is the prior command).
    _last_commanded_speed[server_id] = target_speed
    return True


class _FailedSafe(Exception):
    """The fail-safe took over this server: nothing else may be written to it in this tick."""


async def _curve_target(
    ctx, server, key: str, stale_threshold: float, auto_recover_enabled: bool
) -> tuple[int, float | None, bool] | None:
    """The speed a profile asks for now: (percent, temperature followed, over the safety limit).

    ``server`` is a row of the main query: the server and the profile to evaluate. ``key`` names
    whose memory (hysteresis, missing and implausible readings) is used: the server id, or the
    id of one of its fan groups. None means there is no usable reading in this tick and the fans
    stay as they are; _FailedSafe is raised when that has lasted too long.
    """
    server_id = server["id"]
    curve_json = server["curve_points"]
    if not curve_json:
        # The profile is not there any more: the same answer as for a curve without points.
        await _report_curve_problem(ctx, server, key, CURVE_EMPTY)
        return 100, None, False

    # A stored curve that is not even JSON is the same case as an unreadable
    # one: it resolves to 100% and is reported, rather than skipping the tick
    # and leaving the fans at whatever speed they were last given.
    try:
        curve_points = json.loads(curve_json)
        curve_issue = curve_problem(curve_points)
    except (TypeError, ValueError, RecursionError):
        curve_points = []
        curve_issue = CURVE_NOT_JSON

    # Get or create controller. It is kept between ticks for its memory of the last speed; the
    # limits are read again every time, so an edited or a different profile counts at once.
    ctrl = _controllers.setdefault(key, FanPilotController(server_id=key))
    ctrl.hysteresis = server["hysteresis"] or 3.0
    ctrl.safety_threshold = min(server["safety_threshold"] or 85.0, MAX_SAFETY_THRESHOLD)

    # Latest reading of every sensor the profile follows (one query each, at
    # most MAX_SOURCE_SENSORS). 04-W1-02: also pull the timestamps for the
    # freshness gate. Every guard below applies to the whole set: one bad
    # sensor fails the tick, none is ever silently dropped.
    sensors, sensor_mode = normalize_profile_sensors(server)
    readings = []
    for sensor_name in sensors:
        row = await ctx.db.fetchone(
            "SELECT value, timestamp FROM sensor_readings "
            "WHERE server_id = ? AND sensor_name = ? "
            "ORDER BY timestamp DESC LIMIT 1",
            (server_id, sensor_name),
        )
        readings.append((sensor_name, row))

    # C11: a vanished source row (missing / NULL value) is invisible to the
    # freshness gate below (which only runs when a row exists). Track the gap
    # per server; a sustained gap (>= stale_threshold) routes through the SAME
    # fail-safe primitive + a critical alert. A single missing tick does NOT trip.
    # Any one selected sensor missing counts as a missing tick.
    missing = [name for name, row in readings if not row or row["value"] is None]
    if missing:
        missing_names = ", ".join(missing)
        if _check_source_missing(key, False, stale_threshold):
            logger.warning(
                "FanPilot source-missing guard TRIPPED server_id=%s "
                "threshold=%.1fs sensor=%s",
                server_id, stale_threshold, missing_names,
            )
            if auto_recover_enabled:
                await _fail_safe(ctx, server, reason="source_missing")
                await ctx.ws.broadcast_alert(
                    server_id, "critical", missing_names,
                    "Source sensor reading vanished; failed safe", None,
                    code="source_missing",
                )
                raise _FailedSafe
        return None
    # Usable readings: refresh the last-seen so the gap timer resets.
    _check_source_missing(key, True, stale_threshold)

    # 04-W1-02 freshness gate: if the OLDEST selected reading is older than
    # 2 x poll_interval, treat as missing and trigger the SAME recovery pathway
    # as 04-W1-01. Closes the "sensor frozen with is_online=1" gap (e.g.
    # sensor rename, DB write lag). An unparsable timestamp is skipped.
    oldest = None
    for name, row in readings:
        reading_ts = _parse_sqlite_timestamp(row["timestamp"])
        if reading_ts is not None and (oldest is None or reading_ts < oldest[1]):
            oldest = (name, reading_ts)
    if oldest is not None:
        now = datetime.utcnow()
        age_seconds = (now - oldest[1]).total_seconds()
        if age_seconds > stale_threshold:
            limit = now - timedelta(seconds=stale_threshold)
            stamps = [_parse_sqlite_timestamp(row["timestamp"]) for _name, row in readings]
            if _loop_started and _loop_started >= limit and not any(s and s >= limit for s in stamps):
                # All from before a stop: the first new one gets as long to arrive as any other.
                return None
            logger.warning(
                "FanPilot freshness-gate triggered server_id=%s "
                "age=%.1fs threshold=%.1fs sensor=%s",
                server_id, age_seconds, stale_threshold, oldest[0],
            )
            if auto_recover_enabled:
                await _fail_safe(ctx, server, reason="sensor_stale")
                raise _FailedSafe
            # Don't pass stale data to compute_fan_speed.
            return None

    values = [row["value"] for _name, row in readings]

    # === P0-2 garbage-value guard (D-P02-01..04) ===
    # Distinct from the freshness gate above (value-blind): a FRESH row
    # holding an implausible value (<= 0 C or >= 150 C) must NEVER reach
    # the curve (it would floor fans to idle). Debounce N=3 consecutive bad
    # ticks per server so a single transient bad read doesn't trip; on
    # crossing N route through the SAME fail-safe primitive + a critical
    # alert, then skip this tick. Any one selected sensor out of range makes
    # the tick bad; the sensor farthest outside the range is the one named.
    worst = None
    for name, value in zip(sensors, values):
        if GARBAGE_TEMP_FLOOR_C < value < GARBAGE_TEMP_CEILING_C:
            continue
        distance = max(GARBAGE_TEMP_FLOOR_C - value, value - GARBAGE_TEMP_CEILING_C)
        if worst is None or distance > worst[2]:
            worst = (name, value, distance)
    if _check_garbage_value(key, worst[1] if worst else max(values)):
        logger.warning(
            "FanPilot garbage-value guard TRIPPED server_id=%s value=%s "
            "threshold=%d sensor=%s",
            server_id, worst[1], GARBAGE_DEBOUNCE_TICKS, worst[0],
        )
        await _fail_safe(ctx, server, reason="sensor_garbage")
        await ctx.ws.broadcast_alert(
            server_id, "critical", worst[0],
            f"Implausible sensor value {worst[1]}C; failed safe",
            worst[1], code="sensor_garbage",
        )
        # Reset after acting; recovery set fanpilot_enabled=0 so the server
        # won't re-enter this loop until the operator re-engages.
        _garbage_counts[key] = 0
        raise _FailedSafe
    if worst is not None:
        # Bad value but below the debounce threshold — log and skip this tick
        # WITHOUT feeding the garbage to the curve (don't idle the fans on a blip).
        logger.warning(
            "FanPilot garbage-value guard server_id=%s value=%s count=%d/%d "
            "sensor=%s (below trip threshold; skipping tick)",
            server_id, worst[1], _garbage_counts.get(key, 0),
            GARBAGE_DEBOUNCE_TICKS, worst[0],
        )
        return None

    # The curve and hysteresis follow the combined value (the hottest or the
    # mean); the safety override always watches the hottest sensor.
    current_temp = combine_temps(values, sensor_mode)
    await _report_curve_problem(ctx, server, key, curve_issue)
    target_speed = ctrl.compute_fan_speed(curve_points, current_temp, safety_temp=max(values))
    notifier.fan_limit(server["id"], ctrl.over_limit, max(values), ctrl.safety_threshold)
    return target_speed, current_temp, ctrl.over_limit


def _own_settings(group: dict) -> dict:
    """What a group says for itself instead of its profile, as columns of a profile row."""
    own = {k: group[k] for k in ("hysteresis", "safety_threshold", "sensor_mode") if k in group}
    if group.get("source_sensors"):
        own["source_sensors"] = json.dumps(group["source_sensors"])
        own["source_sensor"] = group["source_sensors"][0]
    return own


async def _groups_tick(ctx, server, stale_threshold: float, auto_recover_enabled: bool) -> None:
    """Give each fan group of a server its own speed: a fixed one, or what its profile asks for.

    Safety belongs to the whole server. When a profile is over its safety limit, or the BMC
    itself reports a temperature past critical (the only guard a server with fixed speeds alone
    has), every group goes to 100%: heat does not stop at the border of a group. A sensor that
    fails one group fails the server safe, as it does with a single profile.
    """
    server_id = server["id"]
    layout = await load_layout(ctx.db, server_id, server["host"], server["vendor"] or "dell")
    if not layout["groups"]:
        # The address or the vendor changed after the groups were made: these commands may now
        # move other fans, or none.
        await _fail_safe(ctx, server, reason="fan_groups_unusable")
        await ctx.ws.broadcast_alert(
            server_id, "critical", "FanPilot",
            "The fan groups do not match this server any more; failed safe", None,
            code="fan_groups_unusable",
        )
        return
    server = {**server, "groups": layout["groups"]}

    hot = await ctx.db.fetchone(
        "SELECT sensor_name FROM sensor_readings WHERE server_id = ? "
        "AND sensor_type = 'temperature' AND timestamp >= datetime('now', ?) "
        "AND status = 'critical' LIMIT 1",
        (server_id, f"-{int(stale_threshold)} seconds"),
    ) is not None
    notifier.fan_limit(server_id, hot)

    targets: list[int | None] = []
    for index, group in enumerate(layout["groups"]):
        if group.get("speed") is not None:
            targets.append(group["speed"])
            continue
        profile = await ctx.db.fetchone(
            "SELECT curve_points, hysteresis, safety_threshold, source_sensor, source_sensors, "
            "sensor_mode, name AS profile_name FROM fan_profiles WHERE id = ?",
            (group["profile_id"],),
        )
        key = f"{server_id}#{index}"
        if not profile:
            # Not there any more. The same answer as a curve without points: 100%, said once.
            await _report_curve_problem(
                ctx, {**server, "profile_name": group["name"]}, key, CURVE_EMPTY
            )
            targets.append(100)
            continue
        result = await _curve_target(
            ctx, {**server, **profile, **_own_settings(group)}, key, stale_threshold,
            auto_recover_enabled,
        )
        targets.append(result[0] if result else None)
        hot = hot or bool(result and result[2])

    if hot:
        targets = [100] * len(targets)
    elif None in targets:
        return  # one group cannot tell its speed yet: all keep the one they have
    speeds = {
        control: target
        for group, target in zip(layout["groups"], targets)
        for control in group["controls"]
    }
    # A single group without controls is the whole server: one command for every fan.
    unmoved = bool(speeds) and await _has_unmoved_fan(
        ctx, server_id, layout["controls"], stale_threshold
    )
    if not await _apply_fan_write(ctx, server, max(targets), speeds or None, unmoved):
        return
    state = [{"name": g["name"], "speed_pct": s} for g, s in zip(layout["groups"], targets)]
    before = get_last_state(server_id)
    set_groups_state(server_id, state, hot)
    if before.get("groups") != state:
        await _record_command_log(
            ctx, server_id, "groups | " + ", ".join(f"{g['name']} {g['speed_pct']}%" for g in state),
            "success",
        )
        wake_sensor_loop()  # the pages show the new RPM without waiting for the next poll
    await announce_state(ctx, server_id)


# === Fan recognition ===
# Runs once per server, asked for by the user, in the background. The curve loop leaves the
# server alone meanwhile, and the mode cannot be changed.
_detections: dict[str, dict] = {}        # server id -> progress, while it runs
_detection_tasks: set[asyncio.Task] = set()
_detection_error: dict[str, str] = {}    # server id -> why the last one stopped


def start_detection(server) -> None:
    """Start recognising the fans of a server. ``server``: its row, with the credentials."""
    _detection_error.pop(server["id"], None)
    _detections[server["id"]] = {"phase": "start", "total": 0, "fans": []}
    task = asyncio.create_task(_run_detection(server))
    _detection_tasks.add(task)
    task.add_done_callback(_detection_tasks.discard)


def stop_detection(server_id: str) -> None:
    """Ask a running recognition to stop; it gives the fans back by itself."""
    if server_id in _detections:
        _detections[server_id]["stop"] = True


def detection_state(server_id: str) -> dict:
    """{"running": its progress or None, "error": why the last one stopped, or None}.

    See detect_controls for what the progress says; its phase is "end" while the fans are given
    back.
    """
    running = _detections.get(server_id)
    return {
        "running": running and {
            key: running.get(key) for key in ("phase", "command", "total", "fans", "step_seconds")
        },
        "error": _detection_error.get(server_id),
    }


async def _run_detection(server) -> None:
    from backend.modules import get_ctx

    server_id = server["id"]
    async with fan_lock(server_id):  # the curve loop may still be finishing its write
        error = await _detect(server)
    if error:
        _detection_error[server_id] = error
    _detections.pop(server_id, None)
    await _forget_if_removed(get_ctx(), server_id)
    # A server whose loop was driving it (a profile, its groups) gets its speeds back now.
    wake_loop()


async def _detect(server) -> str | None:
    """Recognise the fans, save them and give them back. Returns why it did not work, or None."""
    from backend.core.crypto import decrypt
    from backend.main import auth
    from backend.modules import get_ctx

    ctx = get_ctx()
    server_id, vendor = server["id"], (server["vendor"] or "dell").lower()
    # Kept here: a module that is stopped does not wait forever, and then empties _detections.
    progress = _detections.get(server_id) or {"stop": True}
    error = None
    try:
        key = auth.get_encryption_key()
        login = (
            server["host"], decrypt(server["username_enc"], key),
            decrypt(server["password_enc"], key),
        )
        await mark_probing(ctx.db, server_id, True)
        controls = await detect_controls(
            ctx.ipmi, login, vendor, progress,
            settle=1.0 if ctx.config.demo else SETTLE_SECONDS,
        )
        await save_controls(ctx.db, server_id, server["host"], vendor, controls)
    except DetectionStopped as why:
        error = why.code
    except Exception:
        logger.exception("Fan recognition failed on %s", server_id)
        error = "no_answer"
    progress["phase"] = "end"
    return error if await _give_fans_back(ctx, server) else "not_restored"


async def _give_fans_back(ctx, server) -> bool:
    """End a recognition: back to the BMC, then to the fixed speed the user has chosen, if any.

    Called with the lock of the server held.
    """
    from backend.core.crypto import decrypt
    from backend.main import auth

    server_id, vendor = server["id"], server["vendor"] or "dell"
    _sent_to_all.pop(server_id, None)
    try:
        key = auth.get_encryption_key()
        login = (
            server["host"], decrypt(server["username_enc"], key),
            decrypt(server["password_enc"], key),
        )
        for attempt in range(_WRITE_RETRY_ATTEMPTS):
            result = await ctx.ipmi.set_fan_mode(*login, manual=False, vendor=vendor)
            if result.ok:
                break
            await asyncio.sleep(1.0 * (attempt + 1))
        # Read now: meanwhile the server may have been removed, or have become another machine.
        now = await ctx.db.fetchone(
            "SELECT host, vendor, fan_desired_mode, fan_desired_speed FROM servers WHERE id = ?",
            (server_id,),
        )
        same = now and (now["host"], now["vendor"]) == (server["host"], server["vendor"])
        if result.ok and same and now["fan_desired_mode"] == "manual":
            result = await ctx.ipmi.set_fan_mode(*login, manual=True, vendor=vendor)
            if result.ok:
                speed = now["fan_desired_speed"]
                result = await ctx.ipmi.set_fan_speed(
                    *login, 100 if speed is None else int(speed), vendor=vendor
                )
        if result.ok:
            if now:
                await mark_probing(ctx.db, server_id, False)
            return True
        logger.warning("Fans of %s not given back: %s", server_id, result.detail)
    except Exception:
        logger.exception("Fans of %s not given back", server_id)
    notifier.fans_not_returned(server_id)
    if ctx.ws is not None:
        await ctx.ws.broadcast_alert(
            server_id, "critical", "FanPilot",
            "The fans could not be given back to the BMC after the recognition; "
            "set the fan mode again", None, code="fans_not_returned",
        )
    return False


async def _end_recognition(ctx, row) -> None:
    """Give back the fans a recognition was holding when the app went down."""
    logger.warning("Fan recognition was interrupted on %s: restoring auto", row["id"])
    try:
        async with fan_lock(row["id"]):
            await _give_fans_back(ctx, row)
    except Exception:
        logger.exception("Could not finish the interrupted fan recognition of %s", row["id"])


async def _resume_server(ctx, row, gap: float, threshold: int) -> None:
    """Resume one server, or fail it safe: see _startup_state_resume, which reads its row."""
    from backend.core.crypto import decrypt
    from backend.main import auth

    server_id = row["id"]
    desired_mode = row["fan_desired_mode"] or ""
    try:
        key = auth.get_encryption_key()
        async with fan_lock(server_id):
            now = await ctx.db.fetchone(
                "SELECT fan_desired_mode, fan_desired_speed FROM servers WHERE id = ?", (server_id,)
            )
            if not now or any(now[k] != row[k] for k in ("fan_desired_mode", "fan_desired_speed")):
                return  # changed by hand while the app was starting
            if desired_mode in ("fanpilot", "groups") and not row["fanpilot_enabled"]:
                # Its BMC had not taken the fail-safe yet when the app went down.
                _fail_safe_later(server_id, row["host"], row["vendor"] or "dell", "startup_stale")
                return
            if gap < threshold:
                # RESUME persisted intent — a manual 100% pin survives a quick restart.
                if desired_mode == "manual" and row["fan_desired_speed"] is not None:
                    speed = int(row["fan_desired_speed"])
                    host = row["host"]
                    user = decrypt(row["username_enc"], key)
                    pwd = decrypt(row["password_enc"], key)
                    vendor = row["vendor"] or "dell"
                    # 05-01 structured-write path; honor .ok (a rejected resume must not
                    # be claimed as success).
                    mode_r = await ctx.ipmi.set_fan_mode(
                        host, user, pwd, manual=True, vendor=vendor
                    )
                    speed_r = await ctx.ipmi.set_fan_speed(
                        host, user, pwd, speed, vendor=vendor
                    )
                    resume_ok = (mode_r is None or mode_r.ok) and (
                        speed_r is None or speed_r.ok
                    )
                    if resume_ok:
                        set_last_state(server_id, "manual", speed)
                        await announce_state(ctx, server_id)
                        logger.info(
                            "FanPilot startup resume: re-applied manual @ %d%% "
                            "server_id=%s gap=%.0fs", speed, server_id, gap,
                        )
                    else:
                        # C9: a rejected resume is NOT a success — FAIL SAFE (operator
                        # failsafe) + critical alert, mirroring the runtime _apply_fan_write
                        # rejection path. Log-only would leave an unknown fan state (the
                        # GPU-cook condition on the resume path).
                        failed = (
                            speed_r if (speed_r is not None and not speed_r.ok) else mode_r
                        )
                        logger.warning(
                            "FanPilot startup resume: manual re-apply REJECTED -> fail-safe "
                            "server_id=%s detail=%s",
                            server_id,
                            failed.detail if failed is not None else "",
                        )
                        await _recover_to_bmc_auto(
                            ctx, server_id, row["host"], row["username_enc"],
                            row["password_enc"], reason="startup_resume_rejected",
                            vendor=row["vendor"] or "dell",
                        )
                        # ctx.ws may be None in some call paths — guard the alert.
                        if ctx.ws is not None:
                            await ctx.ws.broadcast_alert(
                                server_id, "critical", "FanPilot",
                                f"Startup resume rejected "
                                f"({failed.detail if failed is not None else ''})",
                                speed, code="resume_rejected",
                            )
                elif desired_mode in ("fanpilot", "groups") or row["fanpilot_enabled"]:
                    # Keep fanpilot_enabled=1; the main loop drives the write. Reflect
                    # the resumed mode in the cache so /status is honest immediately.
                    if desired_mode == "groups":
                        set_groups_state(server_id)
                    else:
                        set_last_state(server_id, "fanpilot")
                    logger.info(
                        "FanPilot startup resume: keeping fanpilot enabled "
                        "server_id=%s gap=%.0fs", server_id, gap,
                    )
            else:
                # STALE: gap >= threshold -> operator fail-safe (NEVER silent BMC auto).
                # Don't blindly re-apply a possibly-stale low value across a long outage.
                logger.warning(
                    "FanPilot startup resume: STALE gap=%.0fs >= threshold=%ds -> "
                    "fail-safe server_id=%s", gap, threshold, server_id,
                )
                await _recover_to_bmc_auto(
                    ctx, server_id, row["host"], row["username_enc"],
                    row["password_enc"], reason="startup_stale",
                    vendor=row["vendor"] or "dell",
                )
    except Exception:
        # Per-server isolation: one bad BMC must not block resume for the others.
        logger.exception(
            "FanPilot startup resume failed for server %s", server_id
        )


async def _startup_state_resume(ctx) -> None:
    """SR: explicit-state startup resume (replaces the FIX-03 layer-3 command_log inference).

    Runs ONCE before the main loop. Computes the downtime gap from the global heartbeat
    (fanpilot.last_alive_at, naive UTC) and, for every server carrying a non-auto DESIRED
    intent, either RESUMES that intent (short gap) or applies the operator FAIL-SAFE (long
    gap) — NEVER a silent BMC auto, NEVER an auto-revert of a deliberate manual pin.

    Decision matrix (D-SR-02..05):
      * no heartbeat (first boot / fresh DB) -> gap is None -> NO-OP for every server
        (nothing to resume; do NOT reset or fail-safe — there was no prior run to recover from).
      * gap < fanpilot.resume_threshold_seconds (default 3600) -> RESUME persisted intent:
          - manual @ fan_desired_speed -> re-issue set_fan_mode(manual=True)+set_fan_speed via
            the 05-01 structured-write path; honor .ok (a rejected resume is logged, never a
            claimed success); reflect manual @ speed in the in-memory cache.
          - fanpilot -> leave fanpilot_enabled=1; the main loop drives it. Reflect 'fanpilot'.
      * gap >= threshold (stale) -> _recover_to_bmc_auto(reason="startup_stale") — the operator
        fail-safe (default fixed @ 100), NEVER a silent BMC auto.

    Idempotency: because the decision reads EXPLICIT columns + the heartbeat (not command_log),
    a manual server with gap < threshold STAYS manual across repeated restarts — intended, not a
    loop. No 'recovered' command_log marker is needed for startup logic anymore (that marker only
    existed to stop the old command_log query from re-firing).
    """
    # First the fans a recognition was holding when the app went down: back to the BMC. What the
    # server was doing before (a fixed speed, a profile, its groups) is then resumed below.
    interrupted, intent_rows, gap, threshold = [], [], None, 0
    try:
        interrupted = await ctx.db.fetchall(
            "SELECT s.id, s.host, s.username_enc, s.password_enc, s.vendor "
            "FROM fan_layouts l JOIN servers s ON s.id = l.server_id WHERE l.probing = 1"
        )
    except Exception:
        logger.exception("Could not look for an interrupted fan recognition")

    try:
        last_alive_raw = await ctx.db.get_config("fanpilot.last_alive_at", None)
        threshold = _whole_number(
            await ctx.db.get_config("fanpilot.resume_threshold_seconds", "3600"), 3600
        )
        last_alive = _parse_sqlite_timestamp(last_alive_raw)
        # NAIVE UTC on both sides (FanPilot module convention) — mixing naive/aware raises.
        gap = (datetime.utcnow() - last_alive).total_seconds() if last_alive else None

        # Servers with a non-auto desired intent (or a still-enabled fanpilot) need a
        # resume/fail-safe decision. fan_desired_mode is the 05-03 durable intent column.
        intent_rows = await ctx.db.fetchall(
            "SELECT id, host, username_enc, password_enc, vendor, "
            "fan_desired_mode, fan_desired_speed, fanpilot_enabled "
            "FROM servers "
            "WHERE fan_desired_mode IN ('manual', 'fanpilot', 'groups') OR fanpilot_enabled = 1"
        )
        if not intent_rows:
            logger.info("FanPilot startup resume: no servers with non-auto intent")
        elif gap is None:
            # First boot / no heartbeat — nothing to resume; do NOT reset or fail-safe.
            logger.info(
                "FanPilot startup resume: no heartbeat (first boot); leaving "
                "%d server(s) as-is", len(intent_rows),
            )
            intent_rows = []
    except Exception:
        # Best-effort: a query/config failure must not stop the loop from starting.
        logger.exception("FanPilot startup state-resume failed; continuing")

    # All at once: one BMC that does not answer must not hold up the others. A server in both
    # lists gets its fans back first: that is first in line for its lock.
    await asyncio.gather(
        *(_end_recognition(ctx, row) for row in interrupted),
        *(_resume_server(ctx, row, gap, threshold) for row in intent_rows),
    )


# Every server the loop drives, with the profile it follows. All of them regardless of is_online,
# so that one going offline is seen.
_DRIVEN_SERVERS = (
    "SELECT s.id, s.host, s.username_enc, s.password_enc, s.vendor, s.fanpilot_profile_id, "
    "s.fanpilot_enabled, s.fan_desired_mode, s.is_online, s.last_seen, fp.curve_points, "
    "fp.hysteresis, fp.safety_threshold, fp.source_sensor, fp.source_sensors, fp.sensor_mode, "
    "fp.name as profile_name "
    "FROM servers s "
    "LEFT JOIN fan_profiles fp ON s.fanpilot_profile_id = fp.id "
    "WHERE s.fanpilot_enabled = 1"
)


async def _drive_server(ctx, server_id: str, stale_threshold: float, auto_recover: bool) -> None:
    """One tick of one server. It has its own task: a slow BMC only delays itself."""
    if server_id in _detections:
        return
    try:
        if server_id in _failsafe_due:
            await _retry_fail_safe(ctx, server_id)
        elif server := await ctx.db.fetchone(f"{_DRIVEN_SERVERS} AND s.id = ?", (server_id,)):
            await _tick(ctx, server, stale_threshold, auto_recover)
    except (_FailedSafe, _Overtaken):
        pass
    except Exception:
        logger.exception("FanPilot error setting speed on %s", server_id)
    await _forget_if_removed(ctx, server_id)


async def _tick(ctx, server, stale_threshold: float, auto_recover_enabled: bool) -> None:
    server_id = server["id"]
    current_online = bool(server["is_online"])
    if not current_online and server["last_seen"] is None:
        return  # Just added: its first read has not come yet, so it is not a server that went away.
    # First time we see a server, assume it WAS online: one that is offline by then
    # still has its fans where the last run of the app left them.
    last_online = _last_online_state.get(server_id, True)

    # 04-W1-01: Detect online→offline transition. Fire recovery at
    # most ONCE per transition. Manual mode is NEVER touched — only
    # fanpilot_enabled=1 servers reach this code path.
    if last_online and not current_online:
        if auto_recover_enabled:
            await _fail_safe(ctx, server, reason="offline_transition")
        else:
            logger.warning(
                "FanPilot offline transition for server %s but "
                "auto-recover is disabled; fans may remain pinned "
                "at last commanded speed.", server_id,
            )
        _last_online_state[server_id] = False
        _sent_to_all.pop(server_id, None)  # its BMC may start again at a speed of its own
        # Either path (recovery fired or toggle is off): don't try
        # to compute fan speed for an offline server.
        return

    _last_online_state[server_id] = current_online

    # Skip curve compute for offline servers. (Reached when the
    # server has been continuously offline across multiple ticks.)
    if not current_online:
        return

    # 08-03 (D-14): monitoring-only vendor (hpe/lenovo/generic — is_fan_capable
    # is False). SKIP the fan write entirely; do NOT call _apply_fan_write and do
    # NOT mutate fanpilot_enabled (so switching the vendor to a supported one
    # auto-resumes control on a later tick). Alert ONCE per (server, vendor) — never
    # once per tick — and re-arm on vendor change. This is a DIFFERENT path from the
    # write_rejected fail-safe (which sets enabled=0); the write path below is simply
    # never reached for these vendors, so the enabled=0 mutation no longer fires for
    # a monitoring-only server. The unsupported-vendor guard INSIDE _apply_fan_write
    # stays as defense-in-depth.
    vendor = server["vendor"] or "dell"
    if not is_fan_capable(vendor):
        if _monitoring_only_alerted.get(server_id) != vendor:
            _monitoring_only_alerted[server_id] = vendor
            if ctx.ws is not None:
                await ctx.ws.broadcast_alert(
                    server_id, "warning", "FanPilot",
                    f"FanPilot skipped: '{vendor}' is monitoring-only "
                    f"(no IPMI fan control). Switch to a supported vendor to "
                    f"enable control.",
                    None, code="monitoring_only",
                )
        # Honest /status: not actively controlling (no false 'fanpilot active').
        was_auto = get_last_state(server_id)["mode"] == "auto"
        set_last_state(server_id, "auto")
        if not was_auto:
            await announce_state(ctx, server_id)
        return
    # Fan-capable vendor: re-arm the one-shot flag so a later monitoring-only
    # switch alerts again.
    _monitoring_only_alerted.pop(server_id, None)

    # P0-3 best-effort read-back: confirm the PRIOR tick's accepted write
    # actually moved the fans (records 'confirmed' / 'applied_unverified').
    # Observational only — never trips recovery (D-P03-02).
    await _readback_confirm(ctx, server)
    async with _while_driving(ctx, server):
        pass  # that took seconds: a tick that was overtaken meanwhile has nothing more to say

    if server.get("fan_desired_mode") == "groups":
        await _groups_tick(ctx, server, stale_threshold, auto_recover_enabled)
        return
    result = await _curve_target(ctx, server, server_id, stale_threshold, auto_recover_enabled)
    if result is None:
        return
    target_speed, current_temp, _over_limit = result

    # P0-3: _apply_fan_write consumes the FanWriteResult (transient retries /
    # hard-reject immediate fall-back / recovery+alert) and returns whether the
    # write was ACCEPTED. A rejected write returns False after firing the
    # fail-safe — we must NOT then broadcast a false 'fanpilot active'.
    if not await _apply_fan_write(ctx, server, target_speed):
        return

    # Cache for /status — UI reads mode + current_speed_pct from here. Before anything that lets
    # another task run: a mode chosen meanwhile must stay the last one written.
    if get_last_state(server_id)["speed_pct"] != target_speed:
        wake_sensor_loop()
    set_last_state(server_id, "fanpilot", target_speed)
    await ctx.ws.broadcast_fanpilot_status(
        server_id=server_id,
        mode="fanpilot",
        profile=server["profile_name"] or "Custom",
        speed_pct=target_speed,
        source_temp=current_temp,
    )


# How long the first ticks wait for the servers to be resumed. A BMC that does not answer is tried
# for a minute or more: the others go on without it, and its own tick finds its lock taken.
_RESUME_SECONDS = 5.0
_loop_started: datetime | None = None


async def fanpilot_loop():
    """Background task that applies fan curves to all servers with FanPilot enabled."""
    from backend.modules import get_ctx

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)

    global _running, _loop_started
    _running = True
    _loop_started = datetime.utcnow()
    logger.info("FanPilot loop started")

    # === SR: explicit-state startup resume (replaces FIX-03 layer-3 command_log inference) ===
    # Resume the operator's DESIRED fan state when the downtime gap is short (a manual 100%
    # pin survives a 3s restart — the GPU-cook fix), apply the operator fail-safe when the gap
    # is long, and NEVER silently revert a manual pin to BMC auto. See _startup_state_resume.
    resume = asyncio.create_task(_startup_state_resume(ctx))

    # Init the wake signal inside the loop's event loop (lazy, so wake_loop() before
    # the loop starts is a no-op).
    global _wake_event
    _wake_event = asyncio.Event()

    ticks = ServerPolls()
    woken = False
    try:
        await asyncio.wait({resume}, timeout=_RESUME_SECONDS)
        while _running:
            try:
                await _start_ticks(ticks, woken)
            except Exception:
                logger.exception("Error in FanPilot loop")

            # Sleep up to 30s, but wake immediately if a route called wake_loop()
            # (e.g. after a profile edit or activation), so changes go live within ~1s.
            try:
                await asyncio.wait_for(_wake_event.wait(), timeout=30)
                woken = True
            except asyncio.TimeoutError:
                woken = False
            _wake_event.clear()
    finally:
        _running = False
        resume.cancel()
        await asyncio.gather(resume, return_exceptions=True)
        await ticks.stop()
        logger.info("FanPilot loop stopped")


async def _start_ticks(ticks: ServerPolls, woken: bool) -> None:
    """Start a tick for every server that is driven, except those whose last one is still going."""
    from backend.modules import get_ctx

    ctx = get_ctx()  # Look up fresh inside the loop body (Decision J)
    # SR heartbeat (D-SR-02): write the global last_alive_at at the TOP of each tick
    # (naive UTC, FanPilot module convention) so a tick that then crashes still recorded
    # "alive a moment ago". One global write per tick — never per-server. Best-effort:
    # a heartbeat failure must never crash the loop. fanpilot.last_alive_at is INTERNAL
    # (NOT in _ALLOWED_APP_CONFIG_KEYS — never web-settable).
    try:
        await ctx.db.set_config(
            "fanpilot.last_alive_at", datetime.utcnow().isoformat()
        )
    except Exception:
        logger.debug("FanPilot heartbeat write failed (non-fatal)", exc_info=True)
    # 04-W1-01: read the runtime toggle once per cycle (default ON when
    # row is missing — safety-first per CONTEXT). OFF→ON flips take
    # effect at the next tick without restart.
    auto_recover_raw = await ctx.db.get_config("fanpilot.auto_recover_on_offline", "true")
    auto_recover_enabled = (auto_recover_raw or "true").lower() == "true"

    # 04-W1-02: freshness threshold = 2 × ipmi.poll_interval (seconds).
    # Derived from existing config — no new config knob per CONTEXT.
    stale_threshold = 2.0 * float(ctx.config.ipmi.poll_interval)

    driven = [server["id"] for server in await ctx.db.fetchall(_DRIVEN_SERVERS)]
    for server_id in {*driven, *_failsafe_due}:
        ticks.start(
            server_id,
            partial(_drive_server, ctx, server_id, stale_threshold, auto_recover_enabled),
            again=woken,
        )


async def fanpilot_shutdown():
    """Restore auto fan mode on all servers — CRITICAL for safety."""
    from backend.modules import get_ctx

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)

    global _running
    _running = False

    logger.info("FanPilot shutdown: restoring auto mode on all servers")

    # A recognition gives the fans back by itself; one cut short is repaired at the next start.
    for server_id in _detections:
        stop_detection(server_id)

    async def recognitions_end() -> None:
        if _detection_tasks:
            await asyncio.wait(_detection_tasks, timeout=15)

    async def releases_end() -> None:
        if _releases:
            _, late = await asyncio.wait(_releases, timeout=_SHUTDOWN_SECONDS)
            for task in late:
                task.cancel()
            await asyncio.gather(*late, return_exceptions=True)

    # Also those that wait for the fail-safe: they are still at the last speed of a profile.
    servers = await ctx.db.fetchall(
        "SELECT id, host, username_enc, password_enc, vendor "
        "FROM servers WHERE fanpilot_enabled = 1 OR fan_desired_mode IN ('fanpilot', 'groups')"
    )

    async def restore(server) -> None:
        if not is_fan_capable(server["vendor"] or "dell"):
            return
        if server["id"] in _detections:
            await recognitions_end()
        try:
            why = await _until_auto(
                partial(_set_auto, ctx, server), _SHUTDOWN_SECONDS, _RETRY_SECONDS
            )
        except Exception as error:
            why = repr(error)
        if why:
            logger.error("Auto fan mode NOT restored on %s: %s", server["id"], why)
        else:
            set_last_state(server["id"], "auto")
            logger.info("Restored auto fan mode on %s (%s)", server["id"], server["host"])

    # All at once: whoever stops the app may not wait long, and a BMC that does not answer must
    # not leave the others without their fans back.
    await asyncio.gather(
        recognitions_end(), releases_end(), *(restore(server) for server in servers)
    )

    _controllers.clear()
    _last_state.clear()
    _last_online_state.clear()
    _monitoring_only_alerted.clear()
    _curve_problem_alerted.clear()
    _garbage_counts.clear()
    _pending_readback.clear()
    _source_last_seen.clear()
    _last_commanded_speed.clear()
    _detections.clear()
    _detection_error.clear()
    _failsafe_due.clear()
    _sent_to_all.clear()
    _fan_locks.clear()
    global _wake_event, _loop_started
    _wake_event = _loop_started = None
