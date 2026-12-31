"""`ipmideck reset-password`: the only account is proposed, and nothing is changed by a wrong name."""

from __future__ import annotations

import asyncio
import types
from pathlib import Path

import pytest

import backend.main as bm
from backend.core.auth import AuthManager
from backend.core.database import Database


def _with_accounts(path: Path, job):
    async def go():
        db = Database(str(path))
        await db.connect()
        try:
            accounts = AuthManager(db)
            await accounts.initialize()
            return await job(accounts)
        finally:
            await db.close()

    return asyncio.run(go())


@pytest.fixture
def reset(tmp_path, monkeypatch):
    """Runs the command on a new database; returns what it asked for the name."""
    path = tmp_path / "ipmideck.db"
    monkeypatch.setattr(
        bm, "load_config", lambda: types.SimpleNamespace(data=types.SimpleNamespace(db_path=str(path)))
    )

    def run(name: str, password: str) -> str:
        asked = []
        monkeypatch.setattr("builtins.input", lambda prompt="": asked.append(prompt) or name)
        monkeypatch.setattr(bm.getpass, "getpass", lambda prompt="": password)
        bm._reset_password()
        return asked[0]

    return types.SimpleNamespace(path=path, run=run)


def test_enter_keeps_the_name_of_the_only_account(reset, capsys):
    _with_accounts(reset.path, lambda a: a.create_user("Luca", "old-password"))
    assert reset.run("", "new-password") == "Username [Luca]: "
    out = capsys.readouterr().out
    assert "Password updated for Luca" in out
    assert str(reset.path.resolve()) in out
    assert _with_accounts(reset.path, lambda a: a.verify_password("Luca", "new-password"))


def test_another_name_changes_nothing(reset, capsys):
    _with_accounts(reset.path, lambda a: a.create_user("Luca", "old-password"))
    reset.run("luca", "new-password")
    assert "No user named luca exists. Nothing was updated." in capsys.readouterr().out
    assert _with_accounts(reset.path, lambda a: a.verify_password("Luca", "old-password"))


def test_without_an_account_it_creates_one(reset, capsys):
    assert reset.run("admin", "first-password") == "Username: "
    assert "User admin created" in capsys.readouterr().out
    assert _with_accounts(reset.path, lambda a: a.verify_password("admin", "first-password"))


def test_without_an_account_enter_is_not_a_name(reset, capsys):
    reset.run("", "first-password")
    assert "Nothing was updated" in capsys.readouterr().out
    assert not _with_accounts(reset.path, lambda a: a.has_user())
