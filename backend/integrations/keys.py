"""The keys that let other systems in, and the log of what they did."""

from __future__ import annotations

import hashlib
import json
import secrets
import time
import uuid
from dataclasses import dataclass

from fastapi import HTTPException, Request

ENABLED = "integrations.enabled"
# What a key may do besides reading.
PERMISSIONS = ("power_on", "power_off", "fans")

_PREFIX = "ipmideck_"
_REQUESTS_PER_MINUTE = 240
_LOG_LINES = 200  # for each key, of the refused commands and as many of the others

# Requests of each key in the current minute: key id -> [minute, how many].
_recent: dict[str, list[int]] = {}


@dataclass(frozen=True)
class Key:
    id: str
    name: str
    allow: tuple[str, ...]
    servers: tuple[str, ...] | None  # None is every server, those added later included

    def sees(self, server_id: str) -> bool:
        return self.servers is None or server_id in self.servers


def _hash(secret: str) -> str:
    # Random and 256 bits long: a slow hash, made for passwords, would add nothing.
    return hashlib.sha256(secret.encode()).hexdigest()


def _key(row: dict) -> Key:
    servers = json.loads(row["servers"]) if row["servers"] is not None else None
    return Key(
        row["id"], row["name"], tuple(json.loads(row["allow"])),
        None if servers is None else tuple(servers),
    )


async def is_enabled(db) -> bool:
    return await db.get_config(ENABLED) == "true"


async def list_keys(db) -> list[dict]:
    rows = await db.fetchall("SELECT * FROM api_keys ORDER BY created_at, name")
    return [
        {
            "id": key.id, "name": key.name, "allow": key.allow, "servers": key.servers,
            "created_at": row["created_at"], "last_used_at": row["last_used_at"],
        }
        for row in rows
        for key in (_key(row),)
    ]


async def create_key(db, name: str, allow: list[str], servers: list[str] | None) -> tuple[str, str]:
    """Store a new key. Returns its id and its secret, which is not kept anywhere."""
    key_id, secret = str(uuid.uuid4()), _PREFIX + secrets.token_urlsafe(32)
    await db.execute(
        "INSERT INTO api_keys (id, name, secret_hash, allow, servers) VALUES (?, ?, ?, ?, ?)",
        (key_id, name, _hash(secret), json.dumps(allow), _servers_text(servers)),
    )
    await db.commit()
    return key_id, secret


async def update_key(
    db, key_id: str, name: str, allow: list[str], servers: list[str] | None
) -> bool:
    cursor = await db.execute(
        "UPDATE api_keys SET name = ?, allow = ?, servers = ? WHERE id = ?",
        (name, json.dumps(allow), _servers_text(servers), key_id),
    )
    await db.commit()
    return cursor.rowcount > 0


async def delete_key(db, key_id: str) -> None:
    await db.execute("DELETE FROM api_keys WHERE id = ?", (key_id,))
    await db.commit()
    _recent.pop(key_id, None)


def _servers_text(servers: list[str] | None) -> str | None:
    return None if servers is None else json.dumps(servers)


def _too_many(key_id: str) -> bool:
    minute = int(time.time() // 60)
    window = _recent.setdefault(key_id, [minute, 0])
    if window[0] != minute:
        window[:] = [minute, 0]
    window[1] += 1
    return window[1] > _REQUESTS_PER_MINUTE


async def require_key(request: Request) -> Key:
    """FastAPI dependency: the key a request was sent with. The login does not count here."""
    from backend.main import db

    if not await is_enabled(db):
        raise HTTPException(403, "Integrations are turned off in the settings of IPMIDeck")
    scheme, _, secret = request.headers.get("authorization", "").partition(" ")
    row = None
    if scheme.lower() == "bearer":
        row = await db.fetchone(
            "SELECT * FROM api_keys WHERE secret_hash = ?", (_hash(secret.strip()),)
        )
    if row is None:
        raise HTTPException(
            401, "Send a key made in Settings > Integrations, as Authorization: Bearer <key>",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if _too_many(row["id"]):
        raise HTTPException(429, "Too many requests with this key", headers={"Retry-After": "60"})
    # Once a minute is enough to tell a key in use from a forgotten one.
    cursor = await db.execute(
        "UPDATE api_keys SET last_used_at = CURRENT_TIMESTAMP WHERE id = ? AND "
        "(last_used_at IS NULL OR last_used_at < datetime('now', '-1 minute'))",
        (row["id"],),
    )
    if cursor.rowcount:
        await db.commit()
    return _key(row)


async def log_action(db, key: Key, server_name: str, action: str, outcome: str) -> None:
    """Remember what a key asked a server to do. Names, not ids: both may be deleted later."""
    await db.execute(
        "INSERT INTO api_key_log (key_name, server_name, action, outcome) VALUES (?, ?, ?, ?)",
        (key.name, server_name, action, outcome),
    )
    # Only among its own: a key that asks for what it may not do, again and again, would push out
    # what was really done.
    await db.execute(
        "DELETE FROM api_key_log WHERE id IN (SELECT id FROM api_key_log WHERE key_name = ? "
        "AND (outcome = 'denied') = ? ORDER BY id DESC LIMIT -1 OFFSET ?)",
        (key.name, outcome == "denied", _LOG_LINES),
    )
    await db.commit()


async def recent_actions(db, limit: int = 20) -> list[dict]:
    """The last refused commands and as many of the others, newest first."""
    return await db.fetchall(
        "SELECT * FROM api_key_log WHERE id IN "
        "(SELECT id FROM api_key_log WHERE outcome = 'denied' ORDER BY id DESC LIMIT ?) OR id IN "
        "(SELECT id FROM api_key_log WHERE outcome != 'denied' ORDER BY id DESC LIMIT ?) "
        "ORDER BY id DESC",
        (limit, limit),
    )
