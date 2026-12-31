"""Sensor polling background task — reads all BMC sensors and broadcasts via WebSocket."""

from __future__ import annotations

import asyncio
import logging
import time
from datetime import datetime, timezone
from functools import partial

from backend.core.ipmitool import IpmitoolMissingError
from backend.core.notifications import notifier
from backend.core.polling import ServerPolls, still_at

logger = logging.getLogger("ipmideck.modules.sensors")

_running = True

# Non-blocking per-server cooldown: server_id -> monotonic ts before which we skip polling.
# A server that times out / errors is placed on this cooldown so we do not re-hit a known-offline
# BMC on every poll cycle. This is a SKIP GATE consulted by sensor_polling_loop — NEVER a sleep,
# so it never blocks polling of the other servers (PERF-01 head-of-line-blocking fix).
_next_retry: dict[str, float] = {}
_COOLDOWN_SECONDS = 60.0  # non-blocking cooldown for a failing server

_ALERT_AT = 80.0
_ALERT_OVER_BELOW = 77.0
# The temperatures already announced as too high, as (server_id, sensor): one alert each time
# a temperature gets there, not one at every poll while it stays.
_announced: set[tuple[str, str]] = set()


def forget_server(server_id: str) -> None:
    """Drop a deleted server's poll state."""
    _next_retry.pop(server_id, None)
    _cancel_reads(server_id)
    for key in [k for k in _announced if k[0] == server_id]:
        _announced.discard(key)


async def _announce_heat(ctx, server_id: str, readings: list[dict]) -> None:
    """Tell the open browsers about the temperatures that just got too high."""
    for r in readings:
        if r["type"] != "temperature" or r["value"] is None:
            continue
        key = (server_id, r["name"])
        if r["value"] < _ALERT_OVER_BELOW:
            _announced.discard(key)
        # With no browser open nobody would hear it: it is said to the first one that opens.
        elif r["value"] >= _ALERT_AT and key not in _announced and ctx.ws.connection_count:
            _announced.add(key)
            await ctx.ws.broadcast_alert(
                server_id=server_id,
                severity="critical",
                sensor=r["name"],
                message=f"{r['name']} at {r['value']}{r.get('unit') or ''} (>= {_ALERT_AT:.0f})",
                value=float(r["value"]),
                code="too_hot",
                limit=int(_ALERT_AT),
            )


# Wake signal: wake_loop() makes the sensor loop run its next poll immediately instead of
# waiting up to poll_interval seconds. Initialized lazily inside the loop's event loop.
_wake_event: asyncio.Event | None = None
# The servers it was woken for. Empty when it was for all of them.
_woken_for: set[str] = set()
_wake_all = False

# When the sensors are read again after the speed of the fans was changed: they take some seconds
# to get there, and the BMC to say so. A read right after the change would still give the old RPM.
_AFTER_CHANGE_SECONDS = (3.0, 8.0)
_reads_to_come: dict[str, list[asyncio.TimerHandle]] = {}


def wake_loop(server_id: str | None = None) -> None:
    """Have the sensors of a server read now, or of all of them."""
    global _wake_all
    if _wake_event is None:
        return
    if server_id is None:
        _wake_all = True
    else:
        _woken_for.add(server_id)
    _wake_event.set()


def read_after_change(server_id: str) -> None:
    """Have the open pages see the new RPM without waiting for the next poll."""
    _cancel_reads(server_id)
    loop = asyncio.get_running_loop()
    _reads_to_come[server_id] = [
        loop.call_later(seconds, wake_loop, server_id) for seconds in _AFTER_CHANGE_SECONDS
    ]


def _cancel_reads(server_id: str) -> None:
    for read in _reads_to_come.pop(server_id, []):
        read.cancel()


async def mark_reachable(ctx, server_id: str, online: bool) -> None:
    """Record whether a server's BMC answers and tell the open browsers."""
    if online:
        await ctx.db.execute(
            "UPDATE servers SET is_online = 1, last_seen = CURRENT_TIMESTAMP WHERE id = ?",
            (server_id,),
        )
    else:
        await ctx.db.execute("UPDATE servers SET is_online = 0 WHERE id = ?", (server_id,))
    await ctx.db.commit()
    if await ctx.db.fetchone("SELECT 1 FROM servers WHERE id = ?", (server_id,)):
        await ctx.ws.broadcast_server_status(server_id, online)


async def _poll_one_server(server: dict, key) -> None:
    """Poll a single server's sensors with isolated error handling (PERF-01).

    Each server has its own task, that the loop does not wait for: one server's timeout or error
    never blocks or delays polling of the others. On failure the server is marked offline and
    placed on a NON-BLOCKING cooldown (no sleep); on success any cooldown is cleared.
    """
    from backend.core.crypto import decrypt
    from backend.modules import get_ctx

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    server_id = server["id"]

    try:
        host = server["host"]
        user = decrypt(server["username_enc"], key)
        pwd = decrypt(server["password_enc"], key)

        # Read sensors
        readings = await ctx.ipmi.get_sensor_readings(host, user, pwd)
        if not await still_at(ctx, server):
            return
        now = datetime.now(timezone.utc).isoformat()

        # Store in database
        rows = [
            (server_id, r["name"], r["type"], r["value"], r["unit"], r["status"])
            for r in readings
            if r["value"] is not None
        ]
        if rows:
            await ctx.db.executemany(
                "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, status) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                rows,
            )
            await ctx.db.commit()

        await mark_reachable(ctx, server_id, True)

        # Broadcast via WebSocket. Include the unit-derived `type` so the frontend can
        # drive widgets/charts by type + real name (vendor-agnostic) instead of hardcoded
        # demo names. Names are already disambiguated by the parser, so duplicates (e.g. two
        # CPU "Temp" sensors) survive as distinct keys here.
        sensors_dict = {
            r["name"]: {
                "value": r["value"],
                "unit": r["unit"],
                "status": r["status"],
                "type": r["type"],
            }
            for r in readings
        }
        # Success — clear any cooldown so a recovered server resumes polling immediately.
        _next_retry.pop(server_id, None)
        if not await still_at(ctx, server):  # it can be removed during the writes above
            return
        notifier.readings(server_id, readings, _ALERT_AT, _ALERT_OVER_BELOW)
        await ctx.ws.broadcast_sensor_update(server_id, sensors_dict, now)
        await _announce_heat(ctx, server_id, readings)

    except TimeoutError:
        if not await still_at(ctx, server):
            return
        logger.warning("Sensor poll timeout for server %s", server_id)
        # Non-blocking cooldown — skip this server on subsequent cycles until it expires.
        _next_retry[server_id] = time.monotonic() + _COOLDOWN_SECONDS
        notifier.unreachable(server_id)
        await mark_reachable(ctx, server_id, False)
    except Exception as e:
        if not await still_at(ctx, server):
            return
        # Non-blocking cooldown — skip this server on subsequent cycles until it expires.
        _next_retry[server_id] = time.monotonic() + _COOLDOWN_SECONDS
        # A missing ipmitool was already reported once by the service; a traceback per poll
        # per server would bury that one useful line.
        if not isinstance(e, IpmitoolMissingError):
            logger.exception("Error polling server %s", server_id)
            notifier.unreachable(server_id)
        await mark_reachable(ctx, server_id, False)


async def sensor_polling_loop():
    """Main polling loop — runs until cancelled."""
    from backend.modules import get_ctx

    global _running, _wake_event, _wake_all
    _running = True
    # Init the wake signal inside this loop's event loop. A wake_loop() call before
    # this point is a no-op (best-effort, not load-bearing).
    _wake_event = asyncio.Event()
    polls = ServerPolls()
    woken = False
    next_round = 0.0
    logger.info("Sensor polling loop started")

    while _running:
        # Being woken for one server neither reads the others nor puts off their next round.
        everyone = _wake_all or time.monotonic() >= next_round
        asked, _wake_all = set(_woken_for), False
        _woken_for.clear()
        if everyone:
            next_round = time.monotonic() + get_ctx().config.ipmi.poll_interval
        try:
            ctx = get_ctx()  # Look up fresh inside the loop body (Decision J)
            servers = await ctx.db.fetchall(
                "SELECT id, host, username_enc, password_enc, poll_interval FROM servers"
            )

            # Non-blocking cooldown filter — skip servers still on cooldown (LOW #11). No sleep.
            now_mono = time.monotonic()
            due = [
                s for s in servers
                if (everyone or s["id"] in asked) and _next_retry.get(s["id"], 0.0) <= now_mono
            ]

            # Load the encryption key ONCE per cycle and reuse across all due servers.
            key = None
            if due:
                from backend.main import auth
                key = auth.get_encryption_key()

            # Not waited for: a server that does not answer never delays the others, nor does its
            # old address delay the new one.
            for s in due:
                polls.start(
                    f"{s['id']} ({s['host']})", partial(_poll_one_server, s, key), again=woken
                )

        except asyncio.CancelledError:
            logger.info("Sensor polling loop cancelled")
            _running = False
            _wake_event = None
            await polls.stop()
            return
        except Exception:
            logger.exception("Error in sensor polling loop")

        # Sleep until the next round OR until a user action calls wake_loop().
        try:
            await asyncio.wait_for(
                _wake_event.wait(), timeout=max(0.0, next_round - time.monotonic())
            )
        except asyncio.TimeoutError:
            pass
        except asyncio.CancelledError:
            await polls.stop()
            raise
        woken = _wake_event.is_set()
        _wake_event.clear()


async def _resolved_retention_days(db, config) -> int:
    """Effective retention window — app_config override first, config default fallback.

    04-W5-01 (Plan 04-08): the Data Settings card persists `data.retention_days` to
    app_config (RESEARCH Pitfall 8 — avoids YAML comment stomping), so an OFF→ON change
    takes effect at the next cleanup pass without a restart or YAML rewrite.
    """
    override = await db.get_config("data.retention_days", default=None)
    try:
        days = int(float(override))
    except (TypeError, ValueError, OverflowError):
        days = 0
    # Only what Settings can store: with 0 days the next cleanup would delete every reading.
    return days if 7 <= days <= 365 else int(config.data.retention_days)


async def retention_cleanup_once(db, config) -> int:
    """Single retention cleanup pass. Returns the number of rows deleted.

    Extracted so POST /api/system/retention-cleanup-now can trigger an immediate pass
    (04-W5-01) and the daily loop can reuse the exact same logic. Reads the retention
    window from app_config first (see _resolved_retention_days).
    """
    days = await _resolved_retention_days(db, config)
    cursor = await db.execute(
        "DELETE FROM sensor_readings WHERE timestamp < datetime('now', ?)",
        (f"-{days} days",),
    )
    deleted = cursor.rowcount if cursor.rowcount is not None and cursor.rowcount >= 0 else 0
    await db.commit()
    return deleted


async def retention_cleanup_loop():
    """Daily cleanup of old sensor data beyond retention period."""
    from backend.modules import get_ctx

    while True:
        try:
            await asyncio.sleep(3600)  # Check every hour
            ctx = get_ctx()  # Look up fresh inside the loop body (Decision J)
            deleted = await retention_cleanup_once(ctx.db, ctx.config)
            logger.info("Retention cleanup: removed %d old sensor reading(s)", deleted)
        except asyncio.CancelledError:
            return
        except Exception:
            logger.exception("Error in retention cleanup")
