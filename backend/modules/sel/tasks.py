"""SEL polling loop — broadcasts critical/warning events as alerts (04-W3-01)."""

from __future__ import annotations

import asyncio
import logging

from backend.core.crypto import decrypt
from backend.core.ipmitool import IpmitoolMissingError
from backend.core.notifications import notifier
from backend.core.polling import still_at
from backend.modules import get_ctx
from backend.modules.sel import cache

logger = logging.getLogger("ipmideck.modules.sel")

# Number of the newest event already looked at, by server id.
_last_seen_sel_id: dict[str, int] = {}


def bookmark_key(server_id: str) -> str:
    # Not the "sel:last_seen_id:" of earlier versions: that one read the hexadecimal numbers as
    # decimal, so it can sit far behind the log and would replay months of old events.
    return f"sel:last_event:{server_id}"


def forget_server(server_id: str) -> None:
    """Drop a deleted server's event-log bookmark."""
    _last_seen_sel_id.pop(server_id, None)
    cache.forget_server(server_id)


# Severity classification — map raw SEL severity text to a broadcast severity.
CRITICAL = {"critical", "non-recoverable", "upper non-recoverable", "lower non-recoverable"}
WARNING = {"warning", "non-critical", "upper non-critical", "lower non-critical"}


def _classify(sev_text: str) -> str:
    """Map a raw SEL severity string to one of: critical | warning | info."""
    s = (sev_text or "").lower().strip()
    if s in CRITICAL:
        return "critical"
    if s in WARNING:
        return "warning"
    return "info"


def _event_number(event: dict) -> int | None:
    """ipmitool prints the number of an event in hexadecimal."""
    try:
        return int(event.get("event_id") or "", 16)
    except ValueError:
        return None


async def _load_bookmark(server_id: str) -> int | None:
    """The newest event already looked at, or None for a server whose log was never read."""
    if server_id not in _last_seen_sel_id:
        stored = await get_ctx().db.get_config(bookmark_key(server_id), default=None)
        if stored is None or not stored.isdigit():
            return None
        _last_seen_sel_id[server_id] = int(stored)
    return _last_seen_sel_id[server_id]


async def set_bookmark(server_id: str, number: int) -> None:
    """Kept in the database, so a restart does not announce old events again."""
    _last_seen_sel_id[server_id] = number
    await get_ctx().db.set_config(bookmark_key(server_id), str(number))


async def _announce_new_events(ctx, server_id: str, entries: list[dict]) -> None:
    """Send the critical and warning events added since the last read to the open browsers."""
    numbered = [(n, ev) for ev in entries if (n := _event_number(ev)) is not None]
    newest = max((n for n, _ in numbered), default=0)
    last = await _load_bookmark(server_id)
    if last is None:
        # First read of this server: what is in its log already happened, and may be years old.
        await set_bookmark(server_id, newest)
        return
    if not numbered:
        return
    if newest < last:
        last = 0  # The log was cleared and its numbers started again.
    for number, ev in numbered:
        severity = _classify(ev.get("severity", ""))
        if number <= last or severity == "info":
            continue
        await ctx.ws.broadcast_alert(
            server_id=server_id,
            severity=severity,
            sensor=ev.get("sensor_name") or "",
            message=" · ".join(p for p in (ev.get("event_type"), ev.get("description")) if p),
            value=0,
        )
        notifier.log_event(server_id, severity, ev)
    if newest != _last_seen_sel_id[server_id]:
        await set_bookmark(server_id, newest)


async def _load_online_servers() -> list[dict]:
    """Read online servers' creds (mirror sensors/tasks.py). Server IDs are str (Decision C)."""
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    rows = await ctx.db.fetchall(
        "SELECT id, host, username_enc, password_enc FROM servers WHERE is_online = 1"
    )
    if not rows:
        return []
    from backend.main import auth  # AuthManager not in ModuleContext — kept (Decision J)

    key = auth.get_encryption_key()
    out: list[dict] = []
    for r in rows:
        try:
            out.append({
                "id": r["id"],  # str
                "host": r["host"],
                "username": decrypt(r["username_enc"], key),
                "password": decrypt(r["password_enc"], key),
            })
        except Exception:
            logger.exception("failed to decrypt server creds id=%s", r["id"])
    return out


async def _poll_one_server(server: dict) -> None:
    sid: str = server["id"]
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    try:
        # No limit of its own: the wait for the server's other commands would count against it,
        # and the command itself already has one.
        entries = await ctx.ipmi.get_sel(server["host"], server["username"], server["password"])
    except Exception as e:
        # The type is named because some of these carry no text. A missing ipmitool was already
        # reported once by the service.
        if not isinstance(e, IpmitoolMissingError):
            logger.warning("sel poll failed server_id=%s: %s", sid, repr(e))
        return

    if not await still_at(ctx, server):
        return
    await _announce_new_events(ctx, sid, entries)
    try:
        await cache.store_events(ctx.db, sid, entries)
    except Exception:
        logger.exception("could not store the event log server_id=%s", sid)


async def sel_polling_loop():
    """Background poll cycle — fetches SEL from each online server and broadcasts new criticals.

    Poll interval reuses a `sel_poll_interval` attr if one is ever added to the IPMI config,
    otherwise falls back to 60s. No new config knob is introduced (CONTEXT 04-W3-01).
    """
    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    poll_interval = getattr(ctx.config.ipmi, "sel_poll_interval", 60)
    logger.info("SEL polling loop started (interval=%ss)", poll_interval)
    while True:
        try:
            servers = await _load_online_servers()
            if servers:
                await asyncio.gather(
                    *(_poll_one_server(s) for s in servers),
                    return_exceptions=True,
                )
            await asyncio.sleep(poll_interval)
        except asyncio.CancelledError:
            logger.info("SEL polling loop cancelled")
            raise
        except Exception:
            logger.exception("sel_polling_loop iteration failed")
            await asyncio.sleep(poll_interval)
