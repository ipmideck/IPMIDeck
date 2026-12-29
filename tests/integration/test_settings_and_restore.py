"""Settings, retention, restore of a backup and the first account.

What each of them accepts, what it refuses, and that a refusal changes nothing.
"""

from __future__ import annotations

import io
import json
import os
import re
import shutil
import sqlite3
import zipfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import backend.main as bm
from backend.api import system_routes
from backend.core.auth import AuthManager
from backend.core.config import DataConfig
from backend.core.crypto import decrypt, encrypt

FRONTEND = Path(__file__).parents[2] / "frontend" / "src"


def _sql(db_path, statement, params=()):
    con = sqlite3.connect(db_path, timeout=10)
    try:
        rows = con.execute(statement, params).fetchall()
        con.commit()
        return rows
    finally:
        con.close()


def _config_row(data_dir, key):
    rows = _sql(data_dir / "ipmideck.db", "SELECT value FROM app_config WHERE key = ?", (key,))
    return rows[0][0] if rows else None


# --- Settings ---

_CURRENCIES = re.findall(
    r'"([A-Z]{3})"',
    re.search(
        r"SUPPORTED_CURRENCIES[^=]*=\s*\[(.*?)\]",
        (FRONTEND / "lib" / "currency.ts").read_text(encoding="utf-8"),
    )[1],
)
_DATETIME = {
    "timeZone": "Europe/Rome", "timeFormat": "auto", "seconds": "auto", "dateFormat": "language",
}
_MODELS = {"0b0c": "poweredge-r510", "1d2e": {"name": "x" * 64, "units": 5}}

# What the settings pages send, and the text their readers then find in the database.
_ACCEPTED = {
    "fanpilot.auto_recover_on_offline": [(True, "true"), (False, "false")],
    # The page has a number of hours and sends the seconds.
    "fanpilot.resume_threshold_seconds": [
        (0, "0"), (1800, "1800"), (7200, "7200"), (7200.0, "7200"), (8760 * 3600, "31536000"),
    ],
    "fanpilot.failsafe_mode": [("bmc_auto", "bmc_auto"), ("fixed", "fixed")],
    "fanpilot.failsafe_speed": [(0, "0"), (55, "55"), (100, "100")],
    "alerting.notifications_enabled": [(True, "true"), (False, "false")],
    "data.retention_days": [(7, "7"), (30, "30"), (365, "365")],
    "currency": [(code, code) for code in _CURRENCIES],
    "display.datetime": [
        (json.dumps(_DATETIME), json.dumps(_DATETIME, sort_keys=True, separators=(",", ":"))),
    ],
    "rack.models": [
        (json.dumps(_MODELS), json.dumps(_MODELS, sort_keys=True, separators=(",", ":"))),
        ("{}", "{}"),
    ],
}

# As written in the body: NaN and Infinity are not JSON, but the parser lets them through.
_NEVER = [
    "NaN", "Infinity", "-Infinity", "1e400", "1" + "0" * 400, "1" + "0" * 5000, "[]", "{}", '""',
    '"nonsense"', '"' + "x" * 200_000 + '"', '"' + "9" * 5000 + '"',
]
_NOT_A_NUMBER = ["true", "false", '"true"', '"nan"', '"inf"', "-1"]
_REFUSED = {
    "fanpilot.auto_recover_on_offline": ["0", "1", '"yes"', '"TRUE"'],
    "fanpilot.resume_threshold_seconds": [*_NOT_A_NUMBER, "31536001"],
    "fanpilot.failsafe_mode": ["true", "1", '"manual"', '"FIXED"'],
    "fanpilot.failsafe_speed": [*_NOT_A_NUMBER, "101"],
    "alerting.notifications_enabled": ["0", "1", '"on"'],
    "data.retention_days": [*_NOT_A_NUMBER, "0", "6", "366"],
    "currency": ["true", "978", '"eur"', '"EURO"', '"EU1"', '"EUR\\n"'],
    "display.datetime": ["null", "true", "5"],
    "rack.models": ["null", "true", "5"],
}


def test_the_tables_above_cover_every_setting():
    assert set(_ACCEPTED) == set(_REFUSED) == system_routes._ALLOWED_APP_CONFIG_KEYS
    assert set(system_routes._VALIDATE_APP_CONFIG) == system_routes._ALLOWED_APP_CONFIG_KEYS


def test_every_setting_keeps_the_good_values_and_refuses_the_others(client, tmp_path):
    for key, accepted in _ACCEPTED.items():
        url = f"/api/system/app-config/{key}"
        for sent, stored in accepted:
            assert client.put(url, json={"value": sent}).json()["success"] is True, (key, sent)
            assert _config_row(tmp_path, key) == stored
            shown = client.get(url).json()["value"]
            assert shown == {"true": True, "false": False}.get(stored, stored)
        for raw in _NEVER + _REFUSED[key]:
            answer = client.put(
                url, content=f'{{"value": {raw}}}', headers={"Content-Type": "application/json"}
            )
            assert answer.json().get("success", False) is False, (key, raw[:40])
            assert _config_row(tmp_path, key) == stored, (key, raw[:40])


def test_no_value_at_all_means_the_default(client, tmp_path):
    client.put("/api/system/app-config/data.retention_days", json={"value": 30})
    client.put("/api/system/app-config/data.retention_days", json={"value": None})
    assert _config_row(tmp_path, "data.retention_days") == ""
    assert client.get("/api/system/retention-days").json()["days"] == DataConfig().retention_days


# --- Retention ---


def test_only_7_to_365_days_can_be_chosen(client):
    url = "/api/system/retention-days"
    for days in (7, 365, 30):
        assert client.put(url, json={"days": days}).json() == {"success": True, "days": days}
    for days in (0, -30, 6, 366, True, 10**400, 30.5, "soon", None):
        assert client.put(url, json={"days": days}).json().get("success", False) is False, days
        assert client.get(url).json()["days"] == 30


def test_a_bad_number_already_stored_never_deletes_the_history(client, tmp_path):
    db_path = tmp_path / "ipmideck.db"
    server = _sql(db_path, "SELECT id FROM servers LIMIT 1")[0][0]
    _sql(
        db_path,
        "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, timestamp) "
        "VALUES (?, 'old', 'temperature', 20, datetime('now', '-100 days'))", (server,),
    )

    def after_a_cleanup_with(stored):
        _sql(
            db_path,
            "INSERT OR REPLACE INTO app_config (key, value) VALUES ('data.retention_days', ?)",
            (stored,),
        )
        days = client.get("/api/system/retention-days").json()["days"]
        assert client.post("/api/system/retention-cleanup-now").json()["success"] is True
        old = "SELECT COUNT(*) FROM sensor_readings WHERE sensor_name = 'old'"
        return days, _sql(db_path, old)[0][0]

    for stored in ("0", "-5", "6", "6.9", "366", "1e9", "1e999", "nan", "", "soon", "9" * 5000):
        assert after_a_cleanup_with(stored) == (DataConfig().retention_days, 1), stored[:20]
    # Earlier versions stored a good number like this.
    assert after_a_cleanup_with("120.0") == (120, 1)
    assert after_a_cleanup_with("30.0") == (30, 0)


# --- Restore: what is refused ---

_EVERYTHING = {"ipmideck.db", "encryption.key", "config.yaml"}


def _use_folder(monkeypatch, folder):
    monkeypatch.setenv("IPMIDECK_DATA_DIR", str(folder))
    monkeypatch.setenv("IPMIDECK_DEMO", "true")
    monkeypatch.setenv("IPMIDECK_DATA_DB_PATH", str(folder / "ipmideck.db"))


def _currency(client, code=None):
    url = "/api/system/app-config/currency"
    if code:
        assert client.put(url, json={"value": code}).json()["success"] is True
    return client.get(url).json()["value"]


@pytest.fixture(scope="module")
def backup(tmp_path_factory) -> bytes:
    """A backup downloaded from another installation, whose currency is EUR."""
    with pytest.MonkeyPatch.context() as patch:
        _use_folder(patch, tmp_path_factory.mktemp("other"))
        with TestClient(bm.app) as client:
            client.post("/api/auth/toggle", json={"enabled": False})
            _currency(client, "EUR")
            return client.post("/api/system/backup").content


def _members(archive: bytes) -> dict[str, bytes]:
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        return {name: z.read(name) for name in z.namelist()}


def _zip(members: dict, method=zipfile.ZIP_DEFLATED) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", method) as z:
        for name, content in members.items():
            z.writestr(name, content)
    return out.getvalue()


def _in_headers(archive: bytes, at: int, value: bytes) -> bytes:
    """Overwrite a field of every member; ``at`` counts from the flags, in both its headers."""
    out = bytearray(archive)
    for signature, flags in ((b"PK\x03\x04", 6), (b"PK\x01\x02", 8)):
        for found in re.finditer(re.escape(signature), archive):
            start = found.start() + flags + at
            out[start:start + len(value)] = value
    return bytes(out)


def _damage(archive: bytes) -> bytes:
    middle = archive.index(b"PK\x03\x04") + 2000
    broken = bytes(byte ^ 0xFF for byte in archive[middle:middle + 64])
    return archive[:middle] + broken + archive[middle + 64:]


def _symlink(name: str) -> zipfile.ZipInfo:
    link = zipfile.ZipInfo(name)
    link.create_system = 3
    link.external_attr = 0o120777 << 16
    return link


def _database(change: str | None = None, content: bytes | None = None) -> bytes:
    """A database, new or with this content, after a statement."""
    con = sqlite3.connect(":memory:")
    if content:
        # Out of WAL mode, which a database in memory cannot have.
        con.deserialize(content[:18] + b"\x01\x01" + content[20:])
    con.executescript(change or "")
    return con.serialize()


_FLAGS, _METHOD, _SIZE = 0, 2, 16
_BAD_ARCHIVES = {
    "empty": ("invalid_zip", lambda good: b""),
    "not a zip": ("invalid_zip", lambda good: b"Not a zip at all. " * 50),
    "cut short": ("invalid_zip", lambda good: good[: len(good) // 2]),
    "damaged": ("invalid_zip", _damage),
    "damaged, stored": ("invalid_zip", lambda good: _damage(_zip(_members(good), 0))),
    "damaged, bzip2": (
        "invalid_zip", lambda good: _damage(_zip(_members(good), zipfile.ZIP_BZIP2))),
    "damaged, lzma": (
        "invalid_zip", lambda good: _damage(_zip(_members(good), zipfile.ZIP_LZMA))),
    # The offset of the index, one byte too far.
    "damaged index": ("invalid_zip", lambda good: good[:-6] + bytes([good[-6] ^ 1]) + good[-5:]),
    "with a password": ("invalid_zip", lambda good: _in_headers(good, _FLAGS, b"\x01\x00")),
    "unknown compression": ("invalid_zip", lambda good: _in_headers(good, _METHOD, b"\x63\x00")),
    # Says it holds 100 bytes and unpacks to 50 MB.
    "zip bomb that lies": (
        "invalid_zip",
        lambda good: _in_headers(
            _zip({"ipmideck.db": bytes(50_000_000)}), _SIZE, (100).to_bytes(4, "little"))),
}
_BAD_CONTENT = {
    "no database": ("missing_database", {"ipmideck.db": None}),
    "no database, no key": ("missing_database", {"ipmideck.db": None, "encryption.key": None}),
    "empty database": ("invalid_database", {"ipmideck.db": b""}),
    "text as database": ("invalid_database", {"ipmideck.db": b"SELECT 1;\n" * 500}),
    "damaged database": (
        "invalid_database",
        {"ipmideck.db": lambda db: db[:8192] + b"\xa5" * (len(db) // 2) + db[8192 + len(db) // 2:]},
    ),
    "one damaged page": (
        "invalid_database", {"ipmideck.db": lambda db: db[:-4096] + b"\xa5" * 4096}),
    "database cut short": ("invalid_database", {"ipmideck.db": lambda db: db[: len(db) // 2]}),
    "somebody else's database": (
        "invalid_database", {"ipmideck.db": _database("CREATE TABLE notes (id)")}),
    "one table missing": (
        "invalid_database", {"ipmideck.db": lambda db: _database("DROP TABLE users", db)}),
    "short key": ("invalid_key", {"encryption.key": bytes(31)}),
    "long key": ("invalid_key", {"encryption.key": bytes(33)}),
    "empty key": ("invalid_key", {"encryption.key": b""}),
    "no key": ("missing_key", {"encryption.key": None}),
    "broken settings": ("invalid_config", {"config.yaml": b"server: [1, 2"}),
    "settings of the wrong kind": ("invalid_config", {"config.yaml": b"server: 5"}),
    "binary settings": ("invalid_config", {"config.yaml": bytes(range(256))}),
}
_BAD_NAMES = {
    "parent folder": "../outside.db",
    "parent folder, Windows": "..\\outside.db",
    "absolute": "/outside.db",
    "absolute, Windows": "C:/outside.db",
    "in a folder": "data/ipmideck.db",
    "one more file": "notes.txt",
    "linked settings": _symlink("config.yaml"),
}


def _changed(good: bytes, changes: dict) -> bytes:
    members = _members(good)
    for name, content in changes.items():
        if content is None:
            del members[name]
        else:
            members[name] = content(members[name]) if callable(content) else content
    return _zip(members)


def _with_name(good: bytes, name) -> bytes:
    members = _members(good)
    if isinstance(name, zipfile.ZipInfo):
        del members[name.filename]
    return _zip({**members, name: b"/etc/hostname"})


_BAD_UPLOADS = {
    **_BAD_ARCHIVES,
    **{case: (code, lambda good, c=changes: _changed(good, c))
       for case, (code, changes) in _BAD_CONTENT.items()},
    **{case: ("unexpected_file_in_zip", lambda good, n=name: _with_name(good, n))
       for case, name in _BAD_NAMES.items()},
}


def _upload(client, archive: bytes) -> dict:
    return client.post(
        "/api/system/restore", content=archive, headers={"Content-Type": "application/zip"}
    ).json()


def _live(data_dir: Path):
    """What is in the data folder, and the content of the files nobody writes by themselves."""
    # SQLite makes and removes these two whenever it likes.
    names = {p.name for p in data_dir.iterdir()} - {"ipmideck.db-wal", "ipmideck.db-shm"}
    return names, [(data_dir / n).read_bytes() for n in ("encryption.key", "config.yaml")]


def test_a_bad_backup_is_refused_and_nothing_changes(client, tmp_path, backup):
    _currency(client, "GBP")
    before = _live(tmp_path)
    wrong = {}
    for case, (code, build) in _BAD_UPLOADS.items():
        # A refusal also drops the good one uploaded earlier.
        assert _upload(client, backup)["success"] is True
        try:
            answer = _upload(client, build(backup))
        except Exception as error:
            answer = {"success": "crashed", "error": repr(error)}
        if (answer["success"], answer.get("error")) != (False, code) or _live(tmp_path) != before:
            wrong[case] = answer, _live(tmp_path)[0] - before[0]
    assert not wrong
    assert _currency(client) == "GBP"
    assert not list(tmp_path.parent.glob("**/outside.db"))


def test_a_backup_larger_than_the_disk_is_not_even_unpacked(client, tmp_path, backup, monkeypatch):
    before = _live(tmp_path)
    free = shutil.disk_usage(tmp_path)._replace(free=10_000_000)
    monkeypatch.setattr(shutil, "disk_usage", lambda path: free)
    monkeypatch.setattr(zipfile.ZipFile, "extract", lambda *args: pytest.fail("unpacked"))
    bomb = _zip({**_members(backup), "ipmideck.db": bytes(50_000_000)})
    assert len(bomb) < 200_000
    assert _upload(client, bomb) == {"success": False, "error": "not_enough_space"}
    assert _live(tmp_path) == before


def test_a_disk_that_fills_up_meanwhile_is_reported(client, tmp_path, backup, monkeypatch):
    before = _live(tmp_path)

    def full(*args):
        raise OSError(28, "No space left on device")

    monkeypatch.setattr(zipfile.ZipFile, "extract", full)
    assert _upload(client, backup) == {"success": False, "error": "not_enough_space"}
    assert _live(tmp_path) == before


# --- Restore: what the next start does with a good one ---


@pytest.fixture
def start(tmp_path, monkeypatch):
    """Starts the app on the same data folder as many times as a test needs."""
    _use_folder(monkeypatch, tmp_path)
    return lambda: TestClient(bm.app)


def _credentials_open(data_dir: Path, key: bytes) -> bool:
    rows = _sql(data_dir / "ipmideck.db", "SELECT username_enc, password_enc FROM servers")
    return bool(rows) and all(decrypt(value, key) for row in rows for value in row)


def _restore(start, archive: bytes) -> None:
    with start() as client:
        client.post("/api/auth/toggle", json={"enabled": False})
        _currency(client, "GBP")
        assert _upload(client, archive)["success"] is True
        assert _currency(client) == "GBP", "the restore waits for the next start"


def test_the_apps_own_backup_is_applied_at_the_next_start(start, tmp_path, backup):
    settings = b"server:\n  port: 3123\n"
    _restore(start, _changed(backup, {"config.yaml": settings}))
    replaced = {n: (tmp_path / n).read_bytes() for n in ("encryption.key", "config.yaml")}

    with start() as client:
        assert _currency(client) == "EUR"
        key = (tmp_path / "encryption.key").read_bytes()
        assert key == _members(backup)["encryption.key"] != replaced["encryption.key"]
        assert (tmp_path / "config.yaml").read_bytes() == settings
        assert _credentials_open(tmp_path, bm.auth.get_encryption_key())
        assert not (tmp_path / "staging").exists()

    kept = tmp_path / "before-restore"
    assert _config_row(kept, "currency") == "GBP"
    assert replaced == {n: (kept / n).read_bytes() for n in replaced}
    assert _credentials_open(kept, replaced["encryption.key"])

    with start() as client:  # nothing is applied twice
        assert _currency(client) == "EUR"
    assert _config_row(kept, "currency") == "GBP"


def test_restored_settings_keep_the_database_of_this_machine(start, tmp_path, backup):
    elsewhere = b"data:\n  db_path: /somewhere/else/other.db\n  retention_days: 90\n"
    _restore(start, _changed(backup, {"config.yaml": elsewhere}))
    with start() as client:
        assert _currency(client) == "EUR"
        assert Path(bm.config.data.db_path) == tmp_path / "ipmideck.db"
    assert b"retention_days: 90" in (tmp_path / "config.yaml").read_bytes()


def test_what_the_last_restore_put_aside_may_be_in_use(start, tmp_path, backup, monkeypatch):
    kept = tmp_path / "before-restore"
    _restore(start, backup)
    with start() as client:
        assert _upload(client, backup)["success"] is True
    remove = shutil.rmtree
    monkeypatch.setattr(
        system_routes.shutil, "rmtree",
        lambda path, **kw: None if Path(path) == kept else remove(path, **kw),
    )
    with start() as client:
        assert _currency(client) == "EUR"
    assert _config_row(kept, "currency") == "EUR"


def test_a_backup_of_an_older_version_is_brought_up_to_date(start, tmp_path, backup):
    old = _database(
        "DROP TABLE fan_layouts;"
        "ALTER TABLE fan_profiles DROP COLUMN source_sensors;"
        "ALTER TABLE fan_profiles DROP COLUMN sensor_mode;"
        "DELETE FROM applied_migrations WHERE module = 'fanpilot' AND version > '002';"
        "ALTER TABLE servers DROP COLUMN cost_per_kwh;"
        "ALTER TABLE servers DROP COLUMN fan_desired_mode;"
        "ALTER TABLE servers DROP COLUMN fan_desired_speed;",
        _members(backup)["ipmideck.db"],
    )
    _restore(start, _changed(backup, {"ipmideck.db": old}))
    with start() as client:
        assert _currency(client) == "EUR"
        assert client.get("/api/servers").status_code == 200
    db_path = tmp_path / "ipmideck.db"
    _sql(db_path, "SELECT cost_per_kwh, fan_desired_mode, fan_desired_speed FROM servers")
    _sql(db_path, "SELECT source_sensors, sensor_mode FROM fan_profiles")
    _sql(db_path, "SELECT fan_groups FROM fan_layouts")


def test_a_backup_from_when_the_database_held_the_key_needs_no_key_file(start, tmp_path, backup):
    secret = "a" * 64
    old_key = AuthManager._derive_old_key(secret)
    user, password = encrypt("root", old_key), encrypt("calvin", old_key)
    old = _database(
        f"INSERT INTO app_config (key, value) VALUES ('app_secret', '{secret}');"
        f"UPDATE servers SET username_enc = '{user}', password_enc = '{password}';",
        _members(backup)["ipmideck.db"],
    )
    _restore(start, _changed(backup, {"ipmideck.db": old, "encryption.key": None}))
    with start() as client:
        assert _currency(client) == "EUR"
        assert _credentials_open(tmp_path, bm.auth.get_encryption_key())


class _PowerCut(Exception):
    pass


class _Opened(Exception):
    """Raised where the app opens its database: by then a pending restore is applied."""


@pytest.mark.parametrize("db_name", ["ipmideck.db", "custom.db"])
def test_a_restore_cut_short_is_finished_by_the_next_start(tmp_path, monkeypatch, db_name):
    """Cut before each single change to the disk, in turn, then start again."""
    secured = set()
    monkeypatch.setenv("IPMIDECK_DEMO", "true")
    monkeypatch.delenv("IPMIDECK_DATA_DB_PATH", raising=False)
    monkeypatch.setattr(
        system_routes, "_set_secure_permissions", lambda path: secured.add(Path(path).name))

    def opened(path):
        raise _Opened(path)

    monkeypatch.setattr(bm, "Database", opened)
    apply = system_routes._apply_staging_if_present

    async def cut(config, before_change):
        done = 0

        def limited(change):
            def run(*args, **kwargs):
                nonlocal done
                if done == before_change:
                    raise _PowerCut
                done += 1
                return change(*args, **kwargs)
            return run

        with pytest.MonkeyPatch.context() as patch:
            for name in ("rename", "replace", "unlink", "remove", "mkdir", "rmdir"):
                patch.setattr(os, name, limited(getattr(os, name)))
            patch.setattr(shutil, "copy2", limited(shutil.copy2))
            secure = system_routes._set_secure_permissions
            patch.setattr(system_routes, "_set_secure_permissions", limited(secure))
            return await apply(config)

    def start(before_change=None):
        """The database this start opens, or None if the power went first."""
        monkeypatch.setattr(
            system_routes, "_apply_staging_if_present",
            apply if before_change is None else lambda config: cut(config, before_change),
        )
        with pytest.raises((_Opened, _PowerCut)) as stopped, TestClient(bm.app):
            pass
        return Path(stopped.value.args[0]) if stopped.type is _Opened else None

    cuts = 0
    while True:
        data = tmp_path / str(cuts)
        monkeypatch.setenv("IPMIDECK_DATA_DIR", str(data))
        settings = f"data:\n  db_path: {(data / db_name).as_posix()}\nipmi:\n  poll_interval: "
        live = {
            db_name: "old", f"{db_name}-wal": "old", f"{db_name}-shm": "old",
            "encryption.key": "old", "config.yaml": f"{settings}11\n",
        }
        restored = {
            "ipmideck.db": "new", "encryption.key": "new", "config.yaml": f"{settings}22\n"}
        # What an earlier restore put aside is of no use any more.
        earlier = {db_name: "oldest", "encryption.key": "oldest"}
        for folder, files in (("", live), ("staging", restored), ("before-restore", earlier)):
            (data / folder).mkdir(parents=True, exist_ok=True)
            for name, text in files.items():
                (data / folder / name).write_text(text)

        secured.clear()
        finished = start(before_change=cuts) is not None
        assert start() == data / db_name, cuts

        found = {p.name: p.read_text() for p in data.iterdir() if p.is_file()}
        assert found == {
            db_name: "new", "encryption.key": "new", "config.yaml": restored["config.yaml"]}, cuts
        kept = {p.name: p.read_text() for p in (data / "before-restore").iterdir()}
        assert kept == live, cuts
        assert not (data / "staging").exists(), cuts
        assert {"encryption.key", "config.yaml"} < secured, cuts
        if finished:
            break
        cuts += 1
    assert cuts > 8, "the cuts did not reach the files"


# --- First account ---


def _configure(client, username, password):
    return client.post(
        "/api/auth/configure", json={"username": username, "password": password}
    ).json()


def _setup(client, username, password):
    return client.post(
        "/api/auth/setup", json={"username": username, "password": password}
    ).json()


def _login(client, username, password):
    client.cookies.clear()
    answer = client.post("/api/auth/login", json={"username": username, "password": password})
    # Not only accepted: the session it gives has to open something.
    return answer.json()["success"] and client.get("/api/servers").status_code == 200


_BLANK = [("", "pw"), ("  ", "pw"), ("\t\n", "pw"), ("\u00a0", "pw"), ("\x1f", "pw"),
          ("admin", ""), ("admin", "   "), ("admin", "\u3000\t"), ("", "")]


@pytest.mark.parametrize("create", [_setup, _configure])
def test_an_empty_name_or_password_makes_no_account(client_auth, tmp_path, create):
    for username, password in _BLANK:
        assert create(client_auth, username, password)["success"] is False, (username, password)
        assert "session" not in client_auth.cookies
    assert client_auth.get("/api/auth/status").json() == {"auth_enabled": True, "has_user": False}


def test_an_empty_name_or_password_never_replaces_the_account(client_auth, tmp_path):
    assert _setup(client_auth, "admin", "secret")["success"] is True
    for username, password in _BLANK:
        answer = client_auth.post("/api/auth/configure", json={
            "username": username, "password": password, "current_password": "secret"})
        assert answer.json()["success"] is False, (username, password)
        # This test tries more often than a person would.
        bm.auth._attempt_window.clear()
    assert _sql(tmp_path / "ipmideck.db", "SELECT username FROM users") == [("admin",)]
    assert _login(client_auth, "admin", "secret")


async def test_a_password_is_never_reset_to_nothing(auth_manager):
    accounts, _ = auth_manager
    await accounts.create_user("admin", "secret")
    for password in ("", "  "):
        with pytest.raises(ValueError):
            await accounts.update_password("admin", password)
    assert await accounts.verify_password("admin", "secret")


@pytest.mark.parametrize("create", [_setup, _configure])
@pytest.mark.parametrize("typed", ["  admin ", "\u00a0admin\t", "\x1fadmin"])
def test_spaces_around_the_name_lock_nobody_out(client_auth, tmp_path, create, typed):
    assert create(client_auth, typed, " pass word ")["username"] == "admin"
    assert client_auth.get("/api/servers").status_code == 200, "the new session has to work"
    assert _sql(tmp_path / "ipmideck.db", "SELECT username FROM users") == [("admin",)]
    assert _login(client_auth, typed, " pass word ")
    assert _login(client_auth, "admin", " pass word ")
    assert client_auth.get("/api/auth/me").json()["username"] == "admin"
    # The spaces of a password are part of it.
    assert not _login(client_auth, "admin", "pass word")


def test_an_old_name_with_spaces_gets_its_login_back(client_auth, tmp_path):
    assert _setup(client_auth, "admin", "secret")["success"] is True
    assert _login(client_auth, "admin", "secret")
    off = {"enabled": False, "current_password": "secret"}
    assert client_auth.post("/api/auth/toggle", json=off).json()["success"] is True
    _sql(tmp_path / "ipmideck.db", "UPDATE users SET username = ' bob '")
    answer = client_auth.post("/api/auth/configure", json={"current_password": "secret"}).json()
    assert answer == {"success": True, "username": "bob"}
    assert client_auth.get("/api/servers").status_code == 200, "the new session has to work"
    assert _login(client_auth, " bob ", "secret")


@pytest.mark.parametrize("name", [" bob ", "bob\x1f", "  ", "Zo\u00eb \u540d", "b" * 300])
def test_an_account_with_an_unusual_name_still_logs_in(client_auth, tmp_path, name):
    """Earlier versions stored the name as it was typed."""
    assert _setup(client_auth, "admin", "secret")["success"] is True
    _sql(tmp_path / "ipmideck.db", "UPDATE users SET username = ?", (name,))
    assert _login(client_auth, name, "secret")
    assert client_auth.get("/api/auth/me").json()["username"] == name
    assert not _login(client_auth, name, "wrong")
