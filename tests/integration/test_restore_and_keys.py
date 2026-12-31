"""A restored backup must not bring back the keys that were deleted since it was made."""

from __future__ import annotations

import os
import shutil
import sqlite3
from contextlib import closing
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

import backend.main as bm
from backend.api import system_routes

URL = "/api/integrations"


def test_a_restore_turns_the_integrations_off_and_removes_the_keys(tmp_path, monkeypatch):
    monkeypatch.setenv("IPMIDECK_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("IPMIDECK_DEMO", "true")
    monkeypatch.setenv("IPMIDECK_DATA_DB_PATH", str(tmp_path / "ipmideck.db"))
    with TestClient(bm.app) as client:
        client.post("/api/auth/setup", json={"username": "admin", "password": "correct horse battery"})
        client.put(URL, json={"enabled": True})
        made = client.post(f"{URL}/keys", json={"name": "Lost", "allow": ["power_off"]}).json()
        headers = {"Authorization": f"Bearer {made['secret']}"}
        assert client.get("/api/v1/servers", headers=headers).status_code == 200
        backup = client.post("/api/system/backup").content
        client.delete(f"{URL}/keys/{made['id']}")
        answer = client.post(
            "/api/system/restore", content=backup, headers={"Content-Type": "application/zip"})
        assert answer.json()["success"] is True
        cookies = client.cookies
    with TestClient(bm.app, cookies=cookies) as client:
        state = client.get(URL).json()
        assert (state["enabled"], state["keys"]) == (False, [])
        client.put(URL, json={"enabled": True})
        assert client.get("/api/v1/servers", headers=headers).status_code == 401


class _PowerCut(Exception):
    pass


def _database(path, currency, with_keys=True):
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path)) as db:
        db.execute("PRAGMA journal_mode = WAL")  # as the app leaves its own
        db.execute("CREATE TABLE app_config (key TEXT PRIMARY KEY, value TEXT)")
        db.executemany("INSERT INTO app_config VALUES (?, ?)",
                       [("currency", currency), ("integrations.enabled", "true")])
        if with_keys:
            db.execute("CREATE TABLE api_keys (id TEXT)")
            db.execute("INSERT INTO api_keys VALUES ('deleted since')")
        db.commit()


async def _start(data, cut_at=None) -> bool:
    """Apply what is staged, with the power gone before one of the changes to the disk."""
    done = 0

    def limited(change):
        def run(*args, **kwargs):
            nonlocal done
            if done == cut_at:
                raise _PowerCut
            done += 1
            return change(*args, **kwargs)
        return run

    class Connection(sqlite3.Connection):
        execute = limited(sqlite3.Connection.execute)
        commit = limited(sqlite3.Connection.commit)

    connect = sqlite3.connect
    with pytest.MonkeyPatch.context() as patch:
        for name in ("rename", "replace", "unlink", "remove", "mkdir", "rmdir"):
            patch.setattr(os, name, limited(getattr(os, name)))
        patch.setattr(shutil, "copy2", limited(shutil.copy2))
        patch.setattr(system_routes.sqlite3, "connect", lambda path: connect(path, factory=Connection))
        try:
            await system_routes._apply_staging_if_present(
                SimpleNamespace(data=SimpleNamespace(db_path=str(data / "custom.db"))))
        except _PowerCut:
            return False
    return True


@pytest.mark.parametrize("with_keys", [True, False])
async def test_no_key_survives_a_restore_cut_short(tmp_path, with_keys):
    """Cut before each single change in turn, then start again. An older backup has no keys."""
    cuts, finished = 0, False
    while not finished:
        data = tmp_path / str(cuts)
        _database(data / "custom.db", "GBP")
        _database(data / "staging" / "ipmideck.db", "EUR", with_keys)
        (data / "staging" / "encryption.key").write_bytes(b"k" * 32)
        finished = await _start(data, cut_at=cuts)
        assert await _start(data), cuts

        assert not (data / "staging").exists(), cuts
        assert {p.name for p in data.iterdir() if p.is_file()} == {"custom.db", "encryption.key"}
        with closing(sqlite3.connect(data / "custom.db")) as db:
            assert db.execute("SELECT * FROM app_config").fetchall() == [("currency", "EUR")], cuts
            if with_keys:
                assert db.execute("SELECT * FROM api_keys").fetchall() == [], cuts
        with closing(sqlite3.connect(data / "before-restore" / "custom.db")) as db:
            assert ("currency", "GBP") in db.execute("SELECT * FROM app_config").fetchall()
        cuts += 1
    assert cuts > 8, "the cuts did not reach the files"
