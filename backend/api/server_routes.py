"""Server (BMC) management routes — CRUD for configured servers."""

from __future__ import annotations

import importlib
import ipaddress
import logging
import re
import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from backend.core.i18n import get_lang, t
from backend.core.ipmitool import ipmi_failure
from backend.core.notifications import notifier

logger = logging.getLogger("ipmideck.servers")

router = APIRouter()


# 08-01 D-01/D-12: the canonical six-value vendor vocabulary. As a Pydantic Literal on the
# request models, ANY other string is rejected at the PARSE layer with an automatic HTTP 422
# (before the handler body runs), closing the "garbage vendor string reaches dispatch" class
# and retiring the legacy 'hp' value (normalized to 'hpe' by the database.py D-02 migration).
Vendor = Literal["dell", "supermicro", "hpe", "lenovo", "ibm", "generic"]


SERVER_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#6366f1"]

# The only IPMI port the backend actually talks to. The port column exists and the UI shows
# it, but nothing ever passes it to ipmitool, so a stored value other than 623 is a silent
# lie: the connection goes to 623 anyway. Refusing it with an explanation is honest; quietly
# accepting it is not.
IPMI_PORT = 623

# Maximum total length of a DNS name. A host longer than this cannot resolve, and an
# unbounded string here ends up in a subprocess argument list.
MAX_HOST_LENGTH = 253

# One DNS label: alphanumeric, inner hyphens allowed, 1-63 characters. The full host is a
# dot-separated series of these, with an optional trailing dot.
_HOSTNAME_LABEL = r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
_HOSTNAME_RE = re.compile(rf"^{_HOSTNAME_LABEL}(?:\.{_HOSTNAME_LABEL})*\.?$")


def _validate_host(host: str) -> bool:
    """Return True if `host` is an IP literal or DNS hostname usable as ipmitool's -H arg.

    This is an ALLOW-LIST, deliberately: the value is placed directly in the argument
    vector of an ipmitool subprocess, and a denylist of known-bad shapes cannot enumerate
    what a subprocess argument may mean. A leading-dash value such as "-C0" is not a host
    at all — ipmitool reads it as the cipher-suite flag, and suite 0 disables authentication
    entirely. Only what matches an address or a name is allowed through; everything else,
    including empty strings, whitespace, URLs, paths, NUL bytes, shell metacharacters and
    over-long values, is refused.

    IPv6 must be written in the BRACKETED form `[..::..]`, the standard notation where a
    port could follow. A bare unbracketed IPv6 is rejected: its internal colons are
    indistinguishable from an embedded `host:port`, which belongs in the separate field.
    """
    h = host.strip()
    if not h or len(h) > MAX_HOST_LENGTH:
        return False
    # Bracketed IPv6 literal — validate the address inside the brackets.
    if h.startswith("[") and h.endswith("]"):
        try:
            ipaddress.IPv6Address(h[1:-1])
        except ValueError:
            return False
        return True
    # Bare IP literal (v4, or a v6 the user forgot to bracket — the latter is refused above
    # by the bracket rule only if bracketed, so check v4 explicitly here).
    try:
        ipaddress.IPv4Address(h)
        return True
    except ValueError:
        pass
    return bool(_HOSTNAME_RE.match(h))


# json.loads accepts NaN and Infinity, but no answer can carry them: one such price stored
# would take down the whole list of servers.
Price = Annotated[float, Field(allow_inf_nan=False)]


class ServerCreate(BaseModel):
    name: str
    description: str = ""
    host: str
    port: int = 623
    username: str
    password: str
    vendor: Vendor = "dell"
    color: str = ""
    # 04-W2-02: per-server energy tariff (€/kWh, USD/kWh, etc.). NULL = not configured.
    cost_per_kwh: Price | None = None


class ServerUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    host: str | None = None
    port: int | None = None
    username: str | None = None
    password: str | None = None
    # 08-01 Pitfall 8: keep vendor OPTIONAL so a PUT that omits it leaves the column
    # unchanged (exclude_unset). Only a NON-null INVALID value trips the Literal -> 422.
    vendor: Vendor | None = None
    color: str | None = None
    # 04-W2-02: per-server energy tariff. Explicit null clears; omitted leaves unchanged
    # (handled via model_dump(exclude_unset=True) in update_server).
    cost_per_kwh: Price | None = None


@router.get("")
async def list_servers():
    from backend.main import db
    servers = await db.fetchall(
        "SELECT id, name, description, host, port, vendor, color, poll_interval, "
        "fanpilot_enabled, is_online, last_seen, cost_per_kwh, created_at "
        "FROM servers ORDER BY created_at"
    )
    return {"servers": servers}


@router.post("")
async def create_server(body: ServerCreate, lang: str = Depends(get_lang)):
    from backend.main import db, auth
    from backend.core.crypto import encrypt

    # Reject a host that is not an address or a name BEFORE the INSERT, so it never reaches
    # ipmitool's -H flag in the background poll loops.
    if not _validate_host(body.host):
        return {"success": False, "error": t("invalid_host", lang)}

    if body.port != IPMI_PORT:
        return {"success": False, "error": t("unsupported_port", lang)}

    # 04-W2-02: light validation on the tariff field. Negative values are nonsense;
    # 0.0 is allowed (hypothetical free electricity); null = not configured.
    if body.cost_per_kwh is not None and body.cost_per_kwh < 0:
        return {"success": False, "error": "cost_per_kwh_negative"}

    server_id = str(uuid.uuid4())
    key = auth.get_encryption_key()
    username_enc = encrypt(body.username, key)
    password_enc = encrypt(body.password, key)

    # Auto-assign color if not provided
    color = body.color
    if not color:
        count = await db.fetchone("SELECT COUNT(*) as c FROM servers")
        idx = (count["c"] if count else 0) % len(SERVER_COLORS)
        color = SERVER_COLORS[idx]

    await db.execute(
        "INSERT INTO servers (id, name, description, host, port, username_enc, password_enc, "
        "vendor, color, cost_per_kwh) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (
            server_id, body.name, body.description, body.host, body.port,
            username_enc, password_enc, body.vendor, color, body.cost_per_kwh,
        ),
    )
    await db.commit()
    from backend.modules.sensors.tasks import wake_loop
    wake_loop()  # its first read now, not at the next round
    return {"success": True, "server_id": server_id}


@router.get("/{server_id}")
async def get_server(server_id: str, lang: str = Depends(get_lang)):
    from backend.main import db
    server = await db.fetchone(
        "SELECT id, name, description, host, port, vendor, color, poll_interval, "
        "fanpilot_enabled, is_online, last_seen, cost_per_kwh, created_at "
        "FROM servers WHERE id = ?",
        (server_id,),
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}
    return {"server": server}


@router.put("/{server_id}")
async def update_server(server_id: str, body: ServerUpdate, lang: str = Depends(get_lang)):
    from backend.main import db, auth
    from backend.core.crypto import encrypt

    # 04-W2-02: payload tracking. model_dump(exclude_unset=True) preserves the
    # explicit-vs-omitted distinction so the frontend can set cost_per_kwh = null
    # (clear tariff) OR set it to 0.0 OR omit it entirely (leave unchanged).
    payload = body.model_dump(exclude_unset=True)
    if payload.get("host") is None:
        payload.pop("host", None)  # null is no address: the same as not sending it

    # 04-W2-02: light validation on the tariff field.
    if "cost_per_kwh" in payload and payload["cost_per_kwh"] is not None and payload["cost_per_kwh"] < 0:
        return {"success": False, "error": "cost_per_kwh_negative"}

    # Validate host ONLY when explicitly provided (exclude_unset semantics): a PUT that
    # omits `host` leaves the column untouched and is never blocked by this guard.
    if "host" in payload and not _validate_host(payload["host"]):
        return {"success": False, "error": t("invalid_host", lang)}

    if "port" in payload and payload["port"] is not None and payload["port"] != IPMI_PORT:
        return {"success": False, "error": t("unsupported_port", lang)}

    # Re-point stored credentials only when the caller can supply them again.
    #
    # The stored BMC username and password are root-equivalent on the hardware and are never
    # returned by the API. Changing only the host therefore aimed credentials the caller
    # could not read at a machine of their choosing, and the next poll delivered them there.
    # Requiring both to be re-sent in the same request makes the ability to redirect them
    # depend on already knowing them, which a stolen session alone does not provide.
    #
    # The comparison is against the STORED host, not against whether the field was sent: the
    # edit form submits the host on every save, so testing for its presence would reject
    # ordinary renames.
    existing = await db.fetchone(_BEFORE_LEAVING, (server_id,))
    if existing and "host" in payload and payload["host"] != existing["host"]:
        if not body.username or not body.password:
            return {
                "success": False,
                "error": t("credentials_required_for_host_change", lang),
            }

    updates = []
    params = []
    for field in ["name", "description", "host", "port", "vendor", "color"]:
        val = getattr(body, field, None)
        if val is not None:
            updates.append(f"{field} = ?")
            params.append(val)

    if body.username is not None:
        key = auth.get_encryption_key()
        updates.append("username_enc = ?")
        params.append(encrypt(body.username, key))

    if body.password is not None:
        key = auth.get_encryption_key()
        updates.append("password_enc = ?")
        params.append(encrypt(body.password, key))

    # 04-W2-02 (Decision E + omitted-vs-null): only touch cost_per_kwh if the key
    # was EXPLICITLY in the request body. Frontend always sends it (including null)
    # from the Edit Server save handler; legacy callers that omit the field leave
    # the column unchanged.
    if "cost_per_kwh" in payload:
        updates.append("cost_per_kwh = ?")
        params.append(payload["cost_per_kwh"])  # may be None — clears the tariff

    if not updates:
        return {"success": False, "error": t("no_fields_to_update", lang)}

    updates.append("updated_at = CURRENT_TIMESTAMP")
    params.append(server_id)
    await db.execute(f"UPDATE servers SET {', '.join(updates)} WHERE id = ?", tuple(params))
    await db.commit()
    # No vendor stored means Dell, so saying it now changes nothing.
    changed = existing and [
        k for k in ("host", "vendor") if payload.get(k) and payload[k] != (existing[k] or "dell")
    ]
    if changed and "host" in changed:
        # What was known of the old address (it did not answer) does not hold back the new one.
        from backend.modules.sensors import tasks as sensor_tasks
        sensor_tasks.forget_server(server_id)
        sensor_tasks.wake_loop()
    if changed:
        await _leave_fans(existing)
    if changed and "host" in changed:
        # The per-BMC command lock is keyed by address: moving a server to a different BMC would
        # otherwise strand the old one's semaphore for the process lifetime.
        try:
            from backend.main import ipmi_service
            ipmi_service.forget_host(existing["host"])
        except Exception:
            logger.debug("Could not release the lock for %s", existing["host"], exc_info=True)
    return {"success": True}


# What release_fans needs to know, read before the change.
_BEFORE_LEAVING = (
    "SELECT id, host, username_enc, password_enc, vendor, fanpilot_enabled, fan_desired_mode "
    "FROM servers WHERE id = ?"
)


async def _leave_fans(server: dict) -> None:
    """Hand the fans back to a BMC that IPMIDeck will not control any more.

    After the change is saved, so that the curve loop has already let go of them.
    """
    from backend.modules import get_ctx
    from backend.modules.fanpilot.tasks import release_fans, wake_loop

    try:
        await release_fans(get_ctx(), server)
        wake_loop()
    except Exception:
        logger.exception("Could not give the fans of %s back", server["id"])


def _purge_server_state(server_id: str, host: str | None) -> None:
    """Forget everything a deleted server left in memory.

    The database rows go with the delete, but a dozen module-level trackers keyed by
    server id did not: a deleted server kept a fan controller, poll timers and counters
    alive for the process lifetime. The cached telemetry mattered most — it was still
    replayed to every newly connected client, so a server the operator removed kept
    appearing on their dashboard.

    Each module is cleared independently: a disabled or failed module must never be the
    reason a delete fails.
    """
    from backend.main import ipmi_service, ws_manager

    def _try(action) -> None:
        try:
            action()
        except Exception:
            logger.debug("Could not clear state for %s", server_id, exc_info=True)

    _try(lambda: ws_manager.clear_server(server_id))
    _try(lambda: notifier.forget_server(server_id))
    for module in ("sensors", "power", "sel", "fanpilot"):
        def _clear(module=module):
            mod = importlib.import_module(f"backend.modules.{module}.tasks")
            mod.forget_server(server_id)
        _try(_clear)

    def _clear_power_routes():
        from backend.modules.power.routes import forget_server
        forget_server(server_id)
    _try(_clear_power_routes)

    if host:
        _try(lambda: ipmi_service.forget_host(host))


@router.delete("/{server_id}")
async def delete_server(server_id: str):
    from backend.modules.sel.tasks import bookmark_key
    from backend.main import db
    row = await db.fetchone(_BEFORE_LEAVING, (server_id,))
    await db.execute("DELETE FROM servers WHERE id = ?", (server_id,))
    # The event-log bookmark has no foreign key, so the cascade does not reach it. The second key
    # is the one earlier versions used.
    await db.execute(
        "DELETE FROM app_config WHERE key IN (?, ?)",
        (bookmark_key(server_id), f"sel:last_seen_id:{server_id}"),
    )
    await db.commit()
    if row:
        await _leave_fans(row)
    _purge_server_state(server_id, row["host"] if row else None)
    return {"success": True}


class TestCredentials(BaseModel):
    host: str
    port: int = 623
    username: str
    password: str


@router.post("/test")
async def test_raw_connection(body: TestCredentials, lang: str = Depends(get_lang)):
    """Test IPMI connection with raw credentials (no saved server needed).

    The host is validated here too: this endpoint hands its argument straight to
    ipmitool without ever touching the database, so it is the shortest path from an
    unvalidated request field to a subprocess argument vector.
    """
    from backend.main import ipmi_service

    if not _validate_host(body.host):
        return {"success": False, "error": t("invalid_host", lang)}

    if body.port != IPMI_PORT:
        return {"success": False, "error": t("unsupported_port", lang)}

    try:
        status = await ipmi_service.get_power_status(body.host, body.username, body.password)
        return {"success": True, "power_status": status}
    except Exception as e:
        return {"success": False, **ipmi_failure(e, lang)}


@router.post("/{server_id}/test")
async def test_connection(server_id: str, lang: str = Depends(get_lang)):
    from backend.main import db, auth, ipmi_service
    from backend.core.crypto import decrypt
    from backend.modules import get_ctx
    from backend.modules.sensors.tasks import mark_reachable

    server = await db.fetchone(
        "SELECT host, username_enc, password_enc FROM servers WHERE id = ?", (server_id,)
    )
    if not server:
        return {"success": False, "error": t("server_not_found", lang)}

    key = auth.get_encryption_key()
    host = server["host"]

    try:
        # Decrypting inside a guard matters: a credential that cannot be decrypted
        # used to escape as an unhandled error and a 500, while a working credential
        # against an unreachable BMC returned 200. That difference told an observer
        # which of the two had happened. The same 200 shape is kept, with the localized
        # message rather than the cryptography library's exception text.
        user = decrypt(server["username_enc"], key)
        pwd = decrypt(server["password_enc"], key)
    except Exception:
        await mark_reachable(get_ctx(), server_id, False)
        return {"success": False, "error": t("credentials_unreadable", lang)}

    try:
        status = await ipmi_service.get_power_status(host, user, pwd)
        await mark_reachable(get_ctx(), server_id, True)
        return {"success": True, "power_status": status}
    except Exception as e:
        await mark_reachable(get_ctx(), server_id, False)
        return {"success": False, **ipmi_failure(e, lang)}
