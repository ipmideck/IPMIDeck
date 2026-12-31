"""Power control routes."""

from __future__ import annotations

import math
import time

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.core.i18n import get_lang, t
from backend.core.ipmitool import ipmi_failure
from backend.core.notifications import notifier
from backend.modules import get_ctx

router = APIRouter()

# Rate limiting: when the last power command of each server ended, math.inf while it goes on
_last_command: dict[str, float] = {}
RATE_LIMIT_SECONDS = 5
# Entries older than the interval are meaningless — they can only permit a command, never
# block one — so they are swept once the table grows past this.
_MAX_TRACKED_COMMANDS = 512


def _begin_command(server_id: str) -> bool:
    """Take the turn of a server that is known to exist. False when it is too soon for another.

    Never await in here: commands that arrive together would all find the turn free.
    """
    now = time.time()
    if now - _last_command.get(server_id, 0) < RATE_LIMIT_SECONDS:
        return False
    if server_id not in _last_command and len(_last_command) >= _MAX_TRACKED_COMMANDS:
        for stale in [s for s, at in _last_command.items() if now - at >= RATE_LIMIT_SECONDS]:
            del _last_command[stale]
    _last_command[server_id] = math.inf
    return True


def _end_command(server_id: str) -> None:
    """Start the pause now: with a slow BMC, one counted from the request would be over already."""
    if server_id in _last_command:  # not when the server was deleted meanwhile
        _last_command[server_id] = time.time()


def forget_server(server_id: str) -> None:
    """Drop a deleted server's rate-limit entry."""
    _last_command.pop(server_id, None)


class PowerAction(BaseModel):
    action: str  # on, soft, off, reset, cycle


@router.get("/{server_id}/status")
async def get_power_status(server_id: str, lang: str = Depends(get_lang)):
    from backend.core.crypto import decrypt
    from backend.main import auth  # AuthManager not in ModuleContext — kept (Decision J)

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    server = await ctx.db.fetchone(
        "SELECT host, username_enc, password_enc FROM servers WHERE id = ?", (server_id,)
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}

    key = auth.get_encryption_key()
    try:
        status = await ctx.ipmi.get_power_status(
            server["host"], decrypt(server["username_enc"], key), decrypt(server["password_enc"], key)
        )
        return {"server_id": server_id, "status": status}
    except Exception as e:
        return {"server_id": server_id, "status": "unknown", **ipmi_failure(e, lang)}


@router.post("/{server_id}/command")
async def power_command(server_id: str, body: PowerAction, lang: str = Depends(get_lang)):
    from backend.main import auth  # AuthManager not in ModuleContext — kept (Decision J)

    ctx = get_ctx()  # Fresh lookup — live ctx (Decision J)
    valid_actions = {"on", "soft", "off", "reset", "cycle"}
    if body.action not in valid_actions:
        return {"success": False, "error": f"Invalid action. Must be one of: {valid_actions}"}

    server = await ctx.db.fetchone(
        "SELECT host, username_enc, password_enc FROM servers WHERE id = ?", (server_id,)
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}

    # Rate limit. The key is a raw path segment, so recording it before confirming the
    # server exists let a caller leave a permanent entry per made-up id; the check above
    # runs first now, and expired entries are swept because a stale one can only ever let
    # a command through, never block one.
    if not _begin_command(server_id):
        return {"success": False, "error": t("power_too_soon", lang)}
    try:
        return await _run_command(ctx, server_id, server, auth.get_encryption_key(), body, lang)
    finally:
        _end_command(server_id)


async def _run_command(
    ctx, server_id: str, server: dict, key: bytes, body: PowerAction, lang: str
) -> dict:
    from backend.core.crypto import decrypt

    host = server["host"]
    try:
        user = decrypt(server["username_enc"], key)
        pwd = decrypt(server["password_enc"], key)
    except Exception:
        # Same answer shape as a BMC failure, with the localized message rather than the
        # cryptography library's exception text.
        await ctx.db.execute(
            "INSERT INTO command_log (server_id, command_type, command_detail, result, error_message) VALUES (?, ?, ?, ?, ?)",
            (server_id, "power", body.action, "error", "credentials unreadable"),
        )
        await ctx.db.commit()
        return {"success": False, "error": t("credentials_unreadable", lang)}

    notifier.power_requested(server_id, body.action)
    try:
        result = await ctx.ipmi.power_command(host, user, pwd, body.action)

        # Log command
        await ctx.db.execute(
            "INSERT INTO command_log (server_id, command_type, command_detail, result) VALUES (?, ?, ?, ?)",
            (server_id, "power", body.action, "success"),
        )
        await ctx.db.commit()

        # 04-W6-01: EventBus removed. The former `power_state_changed` emit had no
        # subscriber — the command is already logged to command_log inline above and
        # the new state is broadcast via broadcast_power_status below. Deleted.

        # Broadcast status update. After a clean shutdown the server stays on for a while, or
        # for good: the next read of its state says when it is off.
        if body.action != "soft":
            new_status = "on" if body.action in ("on", "reset", "cycle") else "off"
            await ctx.ws.broadcast_power_status(server_id, new_status)

        return {"success": True, "result": result}
    except Exception as e:
        await ctx.db.execute(
            "INSERT INTO command_log (server_id, command_type, command_detail, result, error_message) VALUES (?, ?, ?, ?, ?)",
            (server_id, "power", body.action, "error", str(e)),
        )
        await ctx.db.commit()
        return {"success": False, **ipmi_failure(e, lang)}
