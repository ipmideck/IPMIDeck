"""System routes — health, config, command log, app-config key/value."""

from __future__ import annotations

import asyncio
import csv
import errno
import io
import json
import logging
import re
import shutil
import sqlite3
import stat
import zipfile
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

import yaml
from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from backend.core.auth import require_auth
from backend.core.crypto import _set_secure_permissions
from backend.core.csv_export import csv_safe, safe_filename_part
from backend.integrations.keys import ENABLED as INTEGRATIONS_ENABLED

router = APIRouter()
logger = logging.getLogger("ipmideck.system")


# 04-W1-01 (Plan 04-01, Task 2): generic app_config K/V endpoints.
# Mounted at prefix="/api" (see backend/main.py:159), so the route paths
# below resolve to /api/system/app-config/{key} (Decision B).
# Uses current globals pattern (Decision A1): `from backend.main import db`
# inside the handler body — no app.state.bm container exists in this repo.

class AppConfigValueBody(BaseModel):
    """PUT body for app-config endpoint. Bool / str / float / null accepted."""
    value: bool | str | float | None


# Allow-list of writable app_config keys. Prevents the endpoint from being
# abused to write arbitrary config rows. Extend in later plans as new
# Settings cards land (Plan 04 alerting toggle, Plan 05 retention days,
# Plan 02 currency).
# quick-260626-4px FanPilot safety settings:
#   - fanpilot.resume_threshold_seconds: integer seconds, default 3600 (1h).
#     Read by the startup resume.
#   - fanpilot.failsafe_mode: "bmc_auto" | "fixed", default "fixed" (safety-first:
#     fail to full fan speed because BMC auto under-cools third-party GPUs the
#     BMC's own fan curve does not model). Wired LIVE into offline/stale recovery.
#   - fanpilot.failsafe_speed: integer 0-100, default 100. Used only when
#     failsafe_mode == "fixed". Frontend slider/inputs constrain the range; the
#     recovery function (fanpilot/tasks.py) clamps/defaults defensively.
_ALLOWED_APP_CONFIG_KEYS = {
    "fanpilot.auto_recover_on_offline",
    "fanpilot.resume_threshold_seconds",
    "fanpilot.failsafe_mode",
    "fanpilot.failsafe_speed",
    "currency",
    "alerting.notifications_enabled",
    "data.retention_days",
    # How dates and times are shown in the interface: a JSON object string with exactly
    # timeZone ("browser" or an IANA name), timeFormat ("auto" | "24h" | "12h"),
    # seconds ("auto" | "show" | "hide") and dateFormat ("language" | "iso").
    # Validated and re-serialized by _validate_display_datetime before it is stored.
    "display.datetime",
    # The 3D drawing chosen by hand for a server: a JSON object string, model id by server id.
    "rack.models",
}

_DISPLAY_DATETIME_ENUMS = {
    "timeFormat": {"auto", "24h", "12h"},
    "seconds": {"auto", "show", "hide"},
    "dateFormat": {"language", "iso"},
}
_DISPLAY_DATETIME_FIELDS = {"timeZone", *_DISPLAY_DATETIME_ENUMS}
_DISPLAY_DATETIME_MAX_RAW = 512
# Shape check only: the zone itself is resolved by the browser, which falls back to its own
# zone when the name is unknown. Checking it against a zone database here would need tzdata.
_TIME_ZONE_RE = re.compile(r"[A-Za-z0-9_+\-/]{1,64}")


def _validate_display_datetime(value: object) -> str | None:
    """Return the canonical JSON for a valid display.datetime value, or None if invalid."""
    if not isinstance(value, str) or len(value) > _DISPLAY_DATETIME_MAX_RAW:
        return None
    try:
        parsed = json.loads(value)
    except ValueError:
        return None
    if not isinstance(parsed, dict) or set(parsed) != _DISPLAY_DATETIME_FIELDS:
        return None
    for field, allowed in _DISPLAY_DATETIME_ENUMS.items():
        if not isinstance(parsed[field], str) or parsed[field] not in allowed:
            return None
    zone = parsed["timeZone"]
    if not isinstance(zone, str) or not _TIME_ZONE_RE.fullmatch(zone):
        return None
    return json.dumps(parsed, sort_keys=True, separators=(",", ":"))


_RACK_MODELS_MAX_RAW = 65536
_RACK_ID_RE = re.compile(r"[A-Za-z0-9_.\-]{1,64}")
_RACK_NAME_RE = re.compile(r"[^\x00-\x1f\x7f]{0,64}")


def _is_model_pick(pick: object) -> bool:
    """The id of a drawing, or the name and height of a server that has none."""
    if isinstance(pick, str):
        return bool(_RACK_ID_RE.fullmatch(pick))
    return (
        isinstance(pick, dict) and set(pick) == {"name", "units"}
        and isinstance(pick["name"], str) and bool(_RACK_NAME_RE.fullmatch(pick["name"]))
        and type(pick["units"]) is int and 1 <= pick["units"] <= 5
    )


def _validate_rack_models(value: object) -> str | None:
    """Return the canonical JSON for a valid rack.models value, or None if invalid.

    Whether a drawing exists is up to the browser, which has them: an unknown one is ignored.
    """
    if not isinstance(value, str) or len(value) > _RACK_MODELS_MAX_RAW:
        return None
    try:
        parsed = json.loads(value)
    except (ValueError, RecursionError):
        return None
    if not isinstance(parsed, dict) or not all(
        _RACK_ID_RE.fullmatch(server_id) and _is_model_pick(pick)
        for server_id, pick in parsed.items()
    ):
        return None
    return json.dumps(parsed, sort_keys=True, separators=(",", ":"))


_JSON_APP_CONFIG = {
    "display.datetime": _validate_display_datetime,
    "rack.models": _validate_rack_models,
}


def _whole_number(low: int, high: int):
    def validate(value: object) -> str | None:
        """The number as its digits: the body holds 7200 as 7200.0, which is no whole number to
        whoever reads it back."""
        try:
            number = float(value)
        except (TypeError, ValueError):
            return None
        return str(round(number)) if type(value) is not bool and low <= number <= high else None
    return validate


def _one_of(*choices: str):
    def validate(value: object) -> str | None:
        text = str(value).lower() if isinstance(value, bool) else value
        return text if text in choices else None
    return validate


def _validate_currency(value: object) -> str | None:
    return value if isinstance(value, str) and re.fullmatch(r"[A-Z]{3}", value) else None


# What each key accepts. Everything that reads them back can then rely on it.
_VALIDATE_APP_CONFIG = {
    **_JSON_APP_CONFIG,
    "fanpilot.auto_recover_on_offline": _one_of("true", "false"),
    "fanpilot.resume_threshold_seconds": _whole_number(0, 365 * 86400),
    "fanpilot.failsafe_mode": _one_of("fixed", "bmc_auto"),
    "fanpilot.failsafe_speed": _whole_number(0, 100),
    "alerting.notifications_enabled": _one_of("true", "false"),
    "data.retention_days": _whole_number(7, 365),
    "currency": _validate_currency,
}


# Readable here but NOT writable. Whether IPMIDeck may check for a newer version on its own is an
# ordinary app_config row, so it can be read by name like the others; the interface itself takes
# the answer from GET /api/updates/state. A write here would store the answer without starting or
# stopping the check, so "off" would not hold until a restart. The write goes through
# PUT /api/updates/consent, which does both.
_READ_ONLY_APP_CONFIG_KEYS = {
    "updates.check_enabled",
}


@router.get("/system/app-config/{key}", dependencies=[Depends(require_auth)])
async def get_app_config_value(key: str):
    """Read a single app_config value. Returns {success, key, value}.

    The key must be allow-listed: the PUT path's list plus the read-only keys above.
    Without it the endpoint served any app_config row by name — `session_secret`
    included — to any caller holding a session (real, stolen, or forged).

    Bool-shaped storage convention: values stored as 'true'/'false' strings are
    coerced back to JSON booleans in the response so the frontend can use
    them directly. Missing rows return value=None (not an error).
    """
    if key not in _ALLOWED_APP_CONFIG_KEYS and key not in _READ_ONLY_APP_CONFIG_KEYS:
        return {"success": False, "error": "key_not_allowed"}
    from backend.main import db
    raw = await db.get_config(key, default=None)
    if raw is None:
        return {"success": True, "key": key, "value": None}
    # Bool-shaped values stored as 'true'/'false'
    if isinstance(raw, str) and raw.lower() in ("true", "false"):
        return {"success": True, "key": key, "value": raw.lower() == "true"}
    return {"success": True, "key": key, "value": raw}


@router.put("/system/app-config/{key}", dependencies=[Depends(require_auth)])
async def put_app_config_value(key: str, body: AppConfigValueBody):
    """Write a single app_config value. Key must be in the allow-list.

    Everything is stored as text: booleans as 'true'/'false' (as auth_enabled is), None as an
    empty string, which means the default. The JSON settings have no such default.
    """
    if key not in _ALLOWED_APP_CONFIG_KEYS:
        return {"success": False, "error": "key_not_allowed"}
    from backend.main import db

    is_json = key in _JSON_APP_CONFIG
    stored = "" if body.value is None and not is_json else _VALIDATE_APP_CONFIG[key](body.value)
    if stored is None:
        return {"success": False, "error": "invalid_value"}
    await db.set_config(key, stored)
    return {"success": True, "key": key, "value": stored if is_json else body.value}


# 04-W2-07 (Plan 04-04, Task 2): energy-counter reset endpoints.
# Mounted at prefix="/api" so paths resolve to /api/system/energy-reset[s]
# (Decision B). Current-globals pattern (Decision A1). Server IDs are strings
# (Decision C). The reset timestamp per server is persisted in app_config under
# the key energy_reset:{server_id}; the frontend integrator (usePowerStats) zeros
# itself when that timestamp changes.


class EnergyResetBody(BaseModel):
    """POST body. server_id=None means "all servers" (Decision C — str not int)."""
    server_id: str | None = None


@router.post("/system/energy-reset", dependencies=[Depends(require_auth)])
async def energy_reset(body: EnergyResetBody):
    """Reset energy counters for one server or all servers.

    Returns the list of affected server_id strings so the frontend resetAll()
    can merge against the AUTHORITATIVE affected set, not just keys already in its
    local map (Decision P — Codex MEDIUM fix).
    """
    from backend.main import db

    now_iso = datetime.now(timezone.utc).isoformat()
    if body.server_id is None:
        rows = await db.fetchall("SELECT id FROM servers")
        affected_ids = [r["id"] for r in rows]  # list[str] — Decision C
        for sid in affected_ids:
            await db.set_config(f"energy_reset:{sid}", now_iso)
        return {
            "success": True,
            "count": len(affected_ids),
            "affected_ids": affected_ids,
            "timestamp": now_iso,
        }
    await db.set_config(f"energy_reset:{body.server_id}", now_iso)
    return {
        "success": True,
        "server_id": body.server_id,
        "affected_ids": [body.server_id],
        "timestamp": now_iso,
    }


@router.get("/system/energy-resets", dependencies=[Depends(require_auth)])
async def energy_resets():
    """Return {server_id: iso_timestamp_or_null} for all servers."""
    from backend.main import db

    rows = await db.fetchall("SELECT id FROM servers")
    out: dict[str, str | None] = {}
    for r in rows:
        out[r["id"]] = await db.get_config(f"energy_reset:{r['id']}", default=None)
    return {"success": True, "resets": out}


# 04-W5-01 (Plan 04-08, Task 1): data-retention UI endpoints.
# Mounted at prefix="/api" so paths resolve to /api/system/db-stats,
# /api/system/retention-days, /api/system/retention-cleanup-now (Decision B).
# Current-globals pattern (Decision A1: `from backend.main import db, config`).
# Retention preference is persisted in app_config under "data.retention_days"
# (RESEARCH Pitfall 8 — avoid YAML comment stomping); the cleanup loop reads from
# app_config first, falling back to config.data.retention_days. All require auth.


class RetentionBody(BaseModel):
    """PUT body for /system/retention-days. Range-checked 7..365 in the handler."""
    days: int


@router.get("/system/db-stats", dependencies=[Depends(require_auth)])
async def db_stats():
    """Return DB file size + sensor_readings row count + oldest reading timestamp."""
    from pathlib import Path

    from backend.main import config, db

    db_path = Path(config.data.db_path)
    # The latest changes wait in a file of their own, which can be the larger one.
    files = (db_path, db_path.with_name(f"{db_path.name}-wal"))
    db_size_bytes = sum(f.stat().st_size for f in files if f.exists())
    rows_result = await db.fetchone("SELECT COUNT(*) AS n FROM sensor_readings")
    rows = rows_result["n"] if rows_result else 0
    oldest_result = await db.fetchone("SELECT MIN(timestamp) AS ts FROM sensor_readings")
    oldest = oldest_result["ts"] if oldest_result and oldest_result["ts"] else None
    return {
        "success": True,
        "db_size_bytes": db_size_bytes,
        "sensor_readings_rows": rows,
        "oldest_reading_timestamp": oldest,
    }


@router.get("/system/retention-days", dependencies=[Depends(require_auth)])
async def get_retention_days():
    """Read the effective retention window — app_config override or config default."""
    from backend.main import config, db
    from backend.modules.sensors.tasks import _resolved_retention_days

    return {"success": True, "days": await _resolved_retention_days(db, config)}


@router.put("/system/retention-days", dependencies=[Depends(require_auth)])
async def put_retention_days(body: RetentionBody):
    """Persist the retention window to app_config (preferred over YAML — Pitfall 8)."""
    if body.days < 7 or body.days > 365:
        return {"success": False, "error": "out_of_range"}
    from backend.main import db

    await db.set_config("data.retention_days", str(body.days))
    return {"success": True, "days": body.days}


@router.post("/system/retention-cleanup-now", dependencies=[Depends(require_auth)])
async def retention_cleanup_now():
    """Trigger the shared retention cleanup pass immediately. Returns rows deleted."""
    from backend.main import config, db
    from backend.modules.sensors.tasks import retention_cleanup_once

    deleted = await retention_cleanup_once(db, config)
    return {"success": True, "deleted_rows": deleted}


# 04-W4-03 (Plan 04-07): HTTPS/cert management. Routes use the /system/ prefix
# (Decision B → /api/system/...) and current globals (Decision A1: `from backend.main
# import config`). YAML writeback via config.update_server_yaml (full read-mutate-dump;
# comment-stripping tradeoff accepted per RESEARCH Pitfall 8). Both require auth.


class HttpsBody(BaseModel):
    """PUT body for /system/https — flips the persisted HTTPS toggle."""
    https: bool


@router.post("/system/gen-cert", dependencies=[Depends(require_auth)])
async def gen_cert():
    """Generate a self-signed cert+key under data/certs/, persist the paths to config.yaml.

    Returns {success, cert_path, key_path}. HTTPS still requires server.https=true + a
    restart to take effect (the cookie secure flag and uvicorn TLS bind both read it).
    """
    from pathlib import Path

    from backend.core.certs import generate_self_signed
    from backend.core.config import update_server_yaml
    from backend.main import config

    try:
        cert_dir = Path(config.data.db_path).parent / "certs"
        cert_path, key_path = await asyncio.to_thread(generate_self_signed, cert_dir)
        update_server_yaml({"cert_file": str(cert_path), "key_file": str(key_path)})
        # Reflect in the in-memory config so a later https toggle persists the paths too.
        config.server.cert_file = str(cert_path)
        config.server.key_file = str(key_path)
        return {"success": True, "cert_path": str(cert_path), "key_path": str(key_path)}
    except Exception:
        logger.exception("Could not make a certificate")
        return {"success": False, "error": "not_saved"}


@router.get("/system/https", dependencies=[Depends(require_auth)])
async def get_https():
    """The stored HTTPS setting and certificate paths, so the settings page shows them."""
    from backend.main import config

    return {
        "success": True,
        "https": config.server.https,
        "cert_path": config.server.cert_file or "",
        "key_path": config.server.key_file or "",
    }


@router.put("/system/https", dependencies=[Depends(require_auth)])
async def toggle_https(body: HttpsBody):
    """Persist the HTTPS on/off toggle to config.yaml. Requires a restart to take effect."""
    from backend.core.config import update_server_yaml
    from backend.main import config

    try:
        update_server_yaml({"https": body.https})
        config.server.https = body.https  # in-memory mirror; bind/cookie read it at boot
        return {"success": True, "https": body.https, "restart_required": True}
    except Exception:
        logger.exception("Could not save the HTTPS setting")
        return {"success": False, "error": "not_saved"}


# 04-W6-03 (Plan 04-09): Backup / Restore / CSV export.
# Mounted at prefix="/api" so paths resolve to /api/system/backup, /api/system/restore,
# /api/system/history-csv (Decision B). Current-globals pattern (Decision A1:
# `from backend.main import config, db`). Server IDs are strings (Decision C).
#
# Backup zip MUST include data/encryption.key — Plan 04-07 moved the at-rest
# credential key OUT of the DB into that file. A backup without it makes the
# restored BMC credentials undecryptable (04-07-SUMMARY warning). The data dir is
# derived the same way AuthManager derives it: Path(config.data.db_path).parent.

# Backups WRITE and RESTORE the "ipmideck.db" arcname. The DB is required, and so is the key
# that opens the credentials in it; config.yaml is optional.
_DB_BACKUP_ARCNAMES = {"ipmideck.db"}
ALLOWED_BACKUP_FILES = {"ipmideck.db", "config.yaml", "encryption.key"}


@router.post("/system/backup", dependencies=[Depends(require_auth)])
async def backup():
    """Stream a .zip of ipmideck.db + config.yaml + encryption.key for download.

    encryption.key is REQUIRED (04-W4-04): without it the restored credentials
    cannot be decrypted. The data dir is the parent of config.data.db_path.
    """
    from backend.main import config, db

    data_dir = Path(config.data.db_path).parent
    db_path = Path(config.data.db_path)
    config_path = data_dir / "config.yaml"
    key_path = data_dir / "encryption.key"

    # The DB runs in WAL mode (PRAGMA journal_mode=WAL) — recent committed writes
    # may still live in ipmideck.db-wal, NOT the main ipmideck.db file. Checkpoint
    # (TRUNCATE) first so the zipped ipmideck.db is a COMPLETE, consistent snapshot;
    # otherwise a restored backup silently loses any not-yet-checkpointed rows.
    try:
        await db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
        await db.commit()
    except Exception:
        pass  # best-effort — a backup of the main file alone is still better than failing

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        if db_path.exists():
            z.write(db_path, arcname="ipmideck.db")
        if config_path.exists():
            z.write(config_path, arcname="config.yaml")
        if key_path.exists():
            z.write(key_path, arcname="encryption.key")
    buf.seek(0)
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="ipmideck-backup-{ts}.zip"'},
    )


def _stage_backup(content: bytes, db_path: Path) -> dict | None:
    """Unpack a backup into data/staging/ for the next start, or say what is wrong with it."""
    data_dir = db_path.parent
    staging, unpacked = data_dir / "staging", data_dir / "staging.new"
    # An earlier upload is over in any case: whoever sends another one no longer wants it.
    for folder in (staging, unpacked):
        shutil.rmtree(folder, ignore_errors=True)
    unpacked.mkdir(parents=True)
    _set_secure_permissions(unpacked)
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as z:
            names = z.namelist()
            # Zip-slip guard: only our exact filenames, which have no path in them. A link would
            # unpack to a file that holds the path of the real one.
            for info in z.infolist():
                if info.filename not in ALLOWED_BACKUP_FILES or stat.S_ISLNK(
                    info.external_attr >> 16
                ):
                    return {"error": "unexpected_file_in_zip", "name": info.filename}
            # A valid backup must at least contain the DB; missing_database when it is absent.
            if not _DB_BACKUP_ARCNAMES.intersection(names):
                return {"error": "missing_database"}
            # A few kilobytes can unpack to more than the disk holds.
            if sum(i.file_size for i in z.infolist()) > shutil.disk_usage(data_dir).free:
                return {"error": "not_enough_space"}
            for name in names:
                z.extract(name, unpacked)
        if problem := _why_not_usable(unpacked):
            return {"error": problem}
        _keep_database_path(unpacked / "config.yaml", db_path)
        unpacked.rename(staging)
        return None
    except OSError as e:
        if e.errno == errno.ENOSPC:
            return {"error": "not_enough_space"}
        if e.errno is not None:
            raise
        return {"error": "invalid_zip"}  # what damaged bzip2 data raises
    except Exception:
        # Each kind of damage raises something else; so do a password and an unknown compression.
        return {"error": "invalid_zip"}
    finally:
        shutil.rmtree(unpacked, ignore_errors=True)


def _why_not_usable(folder: Path) -> str | None:
    """Why the app would not start from the files of a backup, or None when it would."""
    from backend.core.config import load_config

    try:
        db = sqlite3.connect(
            f"{(folder / 'ipmideck.db').resolve().as_uri()}?mode=ro&immutable=1", uri=True
        )
        try:
            tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master")}
            healthy = db.execute("PRAGMA quick_check(1)").fetchone()[0] == "ok"
            if not healthy or not {"servers", "users", "app_config"} <= tables:
                return "invalid_database"
            # Before it had a file of its own, the key was made from this row.
            holds_key = db.execute("SELECT 1 FROM app_config WHERE key = 'app_secret'").fetchone()
        finally:
            db.close()
    except sqlite3.Error:
        return "invalid_database"
    key = folder / "encryption.key"
    if not key.exists():
        if not holds_key:
            return "missing_key"
    elif key.stat().st_size != 32:
        return "invalid_key"
    settings = folder / "config.yaml"
    if settings.exists():
        try:
            load_config(settings)
        except Exception:
            return "invalid_config"
    return None


def _keep_database_path(settings: Path, db_path: Path) -> None:
    """Make restored settings point at the database of this machine.

    The restored database goes there. With the path of the machine the backup comes from, the app
    would open another one, and look empty.
    """
    from backend.core.config import load_config

    if not settings.exists() or Path(load_config(settings).data.db_path) == db_path:
        return
    raw = yaml.safe_load(settings.read_text(encoding="utf-8")) or {}
    raw["data"] = {**(raw.get("data") or {}), "db_path": str(db_path)}
    settings.write_text(yaml.dump(raw, sort_keys=False, allow_unicode=True), encoding="utf-8")


@router.post("/system/restore", dependencies=[Depends(require_auth)])
async def restore(request: Request):
    """Validate an uploaded backup zip and stage it for an atomic swap on next startup.

    The zip arrives as the RAW request body (Content-Type: application/zip) — NOT a
    multipart form — so we don't pull in the python-multipart dependency (the repo
    ships only the deps in pyproject.toml; "no new dependencies" is a phase constraint).
    The zip is extracted aside and becomes data/staging/ only once the app could start from it —
    the live files are never touched here. lifespan() applies the swap on the next boot via
    _apply_staging_if_present.
    """
    from backend.main import config

    # The archive arrives as the raw request body, so the content type is the only
    # declaration of intent available. Requiring it stops a cross-origin form POST —
    # which can only ever carry a form or text content type — from reaching the
    # extractor at all.
    content_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if content_type != "application/zip":
        return {"success": False, "error": "Expected a zip archive (Content-Type: application/zip)"}

    db_path = Path(config.data.db_path)
    problem = await asyncio.to_thread(_stage_backup, await request.body(), db_path)
    if problem:
        return {"success": False, **problem}

    return {
        "success": True,
        "restart_required": True,
        "message": "Backup uploaded. Restart the app to apply.",
    }


def _remove_keys(database: Path) -> None:
    """Take the keys of other systems out of a backup and turn the integrations off in it: a key
    deleted since the backup was made would work again."""
    with closing(sqlite3.connect(database)) as db:
        try:
            # The changes go in the file itself: only that is moved, not a log beside it.
            db.execute("PRAGMA journal_mode = DELETE")
            db.execute("DELETE FROM app_config WHERE key = ?", (INTEGRATIONS_ENABLED,))
            # Backups of older versions have no such table.
            if db.execute("SELECT 1 FROM sqlite_master WHERE name = 'api_keys'").fetchone():
                db.execute("DELETE FROM api_keys")
            db.commit()
        except sqlite3.DatabaseError as e:
            # What is not a database holds no keys. Opening it for use will say so.
            if e.sqlite_errorcode != sqlite3.SQLITE_NOTADB:
                raise


async def _apply_staging_if_present(config) -> bool:
    """Apply a pending restore by atomic file swap. Called from lifespan() on startup.

    Moves each staged file into the data dir, replacing the live copy, then removes
    the staging dir. Returns True if a swap was applied. Runs BEFORE Database.connect()
    so the new ipmideck.db is the one that gets opened.

    The staged DB carries the "ipmideck.db" arcname and lands at the CONFIGURED db
    filename (db_name) so a non-default db_path still restores correctly.

    CRITICAL (WAL): the DB runs in WAL mode, so the data dir may hold an orphaned
    <db>-wal / <db>-shm from the pre-restore process. If we drop in the restored DB
    but leave those stale sidecars, SQLite's WAL recovery on next open mixes the OLD
    wal frames with the NEW db file → the restore silently shows the wrong (or empty)
    data. The sidecars must go whenever the DB is replaced.

    Nothing is deleted: the files that were in use move to data/before-restore/, until the next
    restore. Moving them back undoes this one.
    """
    data_dir = Path(config.data.db_path).parent
    staging = data_dir / "staging"
    if not staging.exists():
        return False
    # Before anything moves, so that a stop halfway never leaves a database with its keys in use.
    if (staged := staging / "ipmideck.db").exists():
        _remove_keys(staged)
    db_name = Path(config.data.db_path).name
    replaced, started = data_dir / "before-restore", staging / "started"
    if not started.exists():  # it does when the app stopped halfway: keep what was put aside then
        if not staged.exists():
            shutil.rmtree(staging, ignore_errors=True)  # what is left of one already applied
            return False
        shutil.rmtree(replaced, ignore_errors=True)
        replaced.mkdir(exist_ok=True)  # on Windows an open file cannot be deleted
        _set_secure_permissions(replaced)
        started.touch()
    for name in ALLOWED_BACKUP_FILES:
        src = staging / name
        if src.exists():
            # The DB arcname is "ipmideck.db"; land it at the CONFIGURED db filename so
            # a non-default db_path restores correctly.
            is_db = name in _DB_BACKUP_ARCNAMES
            dest = (data_dir / db_name) if is_db else (data_dir / name)
            # The DB takes any orphaned WAL/SHM sidecars of its own along, so the restored one
            # opens clean (the backup zip only carries the checkpointed main file — its own
            # sidecars don't exist).
            # The settings are copied: a start that found none would write new ones.
            put_aside = shutil.copy2 if name == "config.yaml" else shutil.move
            for old in (dest.name, *((f"{db_name}-wal", f"{db_name}-shm") if is_db else ())):
                if (data_dir / old).exists():
                    put_aside(str(data_dir / old), str(replaced / old))
            # Restored files arrive with the mode zipfile gave them on extraction, which
            # is world-readable, and moving them preserves it. Every file a backup carries
            # is sensitive — the database and the encryption key hold BMC credentials — so
            # restoring one would otherwise quietly widen its permissions.
            _set_secure_permissions(src)
            src.replace(dest)
    shutil.rmtree(staging, ignore_errors=True)
    return True


# CSV history export. The `range` values MATCH the frontend useRangeStore enum
# ("live" | "1h" | "24h" | "7d") — NOT the day/week names in the plan snippet.
# The actual store (frontend/src/stores/range-store.ts) uses 1h/24h/7d, so this
# mapping is the correct one (Codex MEDIUM concern: match useRangeStore enum).
# Values are SQLite datetime() offsets, mirroring sensors/routes.py get_sensor_history
# so the cutoff is in the SAME 'YYYY-MM-DD HH:MM:SS' format as the stored timestamps
# (a Python isoformat() cutoff with a 'T' separator would never match — space < 'T').
_RANGE_OFFSETS = {
    "live": "-5 minutes",
    "1h": "-1 hour",
    "24h": "-24 hours",
    "7d": "-7 days",
}


@router.get("/system/history-csv", dependencies=[Depends(require_auth)])
async def history_csv(
    server_id: str,
    sensor_name: str,
    range: Literal["live", "1h", "24h", "7d"] = "24h",
):
    """Export sensor history as CSV.

    `range` is a closed set: an unrecognised value used to fall back to 24 hours while
    still being reflected verbatim into the response filename, so the caller was handed a
    file whose name disagreed with its contents.
    """
    from backend.main import db

    offset = _RANGE_OFFSETS[range]
    rows = await db.fetchall(
        "SELECT timestamp, sensor_name, value FROM sensor_readings "
        "WHERE server_id = ? AND sensor_name = ? AND timestamp > datetime('now', ?) "
        "ORDER BY timestamp ASC",
        (server_id, sensor_name, offset),
    )
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["timestamp", "sensor_name", "value"])
    for r in rows:
        writer.writerow(
            [csv_safe(r["timestamp"]), csv_safe(r["sensor_name"]), csv_safe(r["value"])]
        )
    safe = safe_filename_part(sensor_name)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="ipmideck-{safe}-{range}.csv"'},
    )


@router.get("/health")
async def health():
    """Liveness only.

    This endpoint is unauthenticated so a container orchestrator can reach it, which
    means everything it returns is public. The build version, module count and live
    connection count told an anonymous scanner which release to look up exploits for and
    whether anyone was watching; the authenticated config endpoint carries that same
    detail for the UI.
    """
    return {"status": "ok"}


@router.get("/config", dependencies=[Depends(require_auth)])
async def get_config():
    from backend.core.branding import VERSION
    from backend.core.ipmitool import status as ipmitool_status
    from backend.main import config
    return {
        "server": {"host": config.server.host, "port": config.server.port},
        "ipmi": {"poll_interval": config.ipmi.poll_interval},
        "data": {"retention_days": config.data.retention_days},
        "demo": config.demo,
        "version": VERSION,
        # Working out the install notice may start sudo, so it runs off the event loop and fan
        # control and the live telemetry keep running.
        "ipmitool": await asyncio.to_thread(
            ipmitool_status, config.demo, config.ipmi.auto_install_ipmitool
        ),
    }


@router.post("/system/ipmitool/install")
async def install_ipmitool(user: str = Depends(require_auth)):
    """Install ipmitool with the host's package manager, when the configuration allows it.

    On Windows, the pinned Dell package is downloaded, checked and unpacked into the data folder
    instead.

    Refused with authentication switched off: this runs a package manager as root, and without a
    login anyone who can reach the port would be the one asking. Windows is the exception: what
    happens there is fixed and checked, and nothing gains any rights: one known file is unpacked
    into IPMIDeck's own data folder. Takes no input at all; what runs is decided by the host alone.
    """
    from backend.core import ipmitool
    from backend.main import auth, config

    if config.demo:
        return {"success": False, "error_code": "ipmitool_install_demo"}
    if ipmitool.host_platform() != "windows" and not await auth.is_auth_enabled():
        return {"success": False, "error_code": "ipmitool_install_needs_login"}
    logger.warning("ipmitool install requested from the web UI by %s", user)
    return await ipmitool.install(config.ipmi.auto_install_ipmitool)


@router.get("/logs", dependencies=[Depends(require_auth)])
async def get_command_log(
    limit: int = Query(50, ge=1, le=1000), server_id: str | None = None):
    from backend.main import db
    if server_id:
        rows = await db.fetchall(
            "SELECT * FROM command_log WHERE server_id = ? ORDER BY timestamp DESC LIMIT ?",
            (server_id, limit),
        )
    else:
        rows = await db.fetchall(
            "SELECT * FROM command_log ORDER BY timestamp DESC LIMIT ?", (limit,)
        )
    return {"logs": rows}


@router.get("/search", dependencies=[Depends(require_auth)])
async def search(q: str):
    """Global search for command palette — searches servers, sensors, actions."""
    from backend.main import db, module_loader

    results = []

    # Search servers
    servers = await db.fetchall(
        "SELECT id, name, host, vendor FROM servers WHERE name LIKE ? OR host LIKE ? LIMIT 5",
        (f"%{q}%", f"%{q}%"),
    )
    for s in servers:
        results.append({"type": "server", "label": s["name"], "sublabel": s["host"], "id": s["id"]})

    # Search pages
    pages = [
        {"label": "Dashboard", "path": "/"},
        {"label": "FanPilot", "path": "/fanpilot"},
        {"label": "Event Log", "path": "/sel"},
        {"label": "Hardware", "path": "/fru"},
        {"label": "Modules", "path": "/modules"},
        {"label": "Settings", "path": "/settings"},
    ]
    for p in pages:
        if q.lower() in p["label"].lower():
            results.append({"type": "page", "label": p["label"], "path": p["path"]})

    # Search modules
    for mod in module_loader.get_all_modules():
        if q.lower() in mod.name.lower():
            results.append({"type": "module", "label": mod.name, "id": mod.id})

    return {"results": results}
