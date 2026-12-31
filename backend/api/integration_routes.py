"""The settings page of the integrations: the switch, the keys, and where to connect."""

from __future__ import annotations

import socket
from ipaddress import ip_address, ip_network
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, StringConstraints

from backend.core.updates import _in_container as in_container
from backend.integrations import keys

router = APIRouter()

# The addresses Tailscale gives to its devices, and the one its own DNS answers at.
_TAILSCALE = ip_network("100.64.0.0/10")
_TAILSCALE_DNS = "100.100.100.100"
_ANYWHERE = "192.0.2.1"


class KeyBody(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=64)]
    allow: Annotated[list[Literal[keys.PERMISSIONS]], Field(max_length=len(keys.PERMISSIONS))] = []
    # None is every server, those added later included.
    servers: Annotated[list[Annotated[str, Field(max_length=64)]], Field(max_length=500)] | None = None


class Switch(BaseModel):
    enabled: bool


def _address_towards(target: str) -> str | None:
    """This computer's address on the network that leads to ``target``. Nothing is sent."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect((target, 53))
            return s.getsockname()[0]
    except OSError:
        return None


def _addresses() -> dict:
    """Where other devices find IPMIDeck, as far as it can tell from here."""
    from backend.main import app, config

    server = config.server
    # --host and --port win over the settings file.
    host = getattr(app.state, "effective_host", None) or server.host
    port = getattr(app.state, "effective_port", None) or server.port
    known = {"port": port, "https": server.https, "lan": None, "tailscale": None}
    # A container only knows its own network, where nobody else is.
    if in_container():
        return known
    if host in ("0.0.0.0", "::"):
        found = [_address_towards(_TAILSCALE_DNS), _address_towards(_ANYWHERE)]
    else:
        found = [host]
    for one in found:
        try:
            address = ip_address(one)
        except ValueError:  # none, or a name
            continue
        if not address.is_loopback:
            known["tailscale" if address in _TAILSCALE else "lan"] = one
    return known


async def _state() -> dict:
    from backend.main import db

    return {
        "success": True,
        "enabled": await keys.is_enabled(db),
        "keys": await keys.list_keys(db),
        "log": await keys.recent_actions(db),
        "addresses": _addresses(),
    }


@router.get("")
async def get_integrations():
    return await _state()


@router.put("")
async def switch_integrations(body: Switch):
    from backend.main import db

    await db.set_config(keys.ENABLED, "true" if body.enabled else "false")
    return await _state()


async def _need_login() -> None:
    """Without the login any page the browser opens could get here, by giving its own name the
    address of IPMIDeck, and leave with a key that goes on working."""
    from backend.main import auth

    if not await auth.is_auth_enabled():
        raise HTTPException(409, "Turn on the login first: without it anybody could make a key")


@router.post("/keys")
async def create_key(body: KeyBody):
    """Make a key. This is the only answer that ever holds its secret."""
    from backend.main import db

    await _need_login()
    key_id, secret = await keys.create_key(db, body.name, body.allow, body.servers)
    return {**await _state(), "id": key_id, "secret": secret}


@router.put("/keys/{key_id}")
async def update_key(key_id: str, body: KeyBody):
    from backend.main import db

    before = next((k for k in await keys.list_keys(db) if k["id"] == key_id), None)
    if before and (
        not set(body.allow) <= set(before["allow"])
        or before["servers"] is not None
        and (body.servers is None or not set(body.servers) <= set(before["servers"]))
    ):
        await _need_login()
    if not await keys.update_key(db, key_id, body.name, body.allow, body.servers):
        raise HTTPException(status_code=404, detail="Not found")
    return await _state()


@router.delete("/keys/{key_id}")
async def delete_key(key_id: str):
    from backend.main import db

    await keys.delete_key(db, key_id)
    return await _state()
