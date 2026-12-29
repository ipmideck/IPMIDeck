"""Saves of different servers never spoil each other."""

from __future__ import annotations

import aiosqlite

from backend.core.database import Database


async def test_a_save_of_many_rows_leaves_no_open_cursor(tmp_path, monkeypatch):
    closed = []
    close = aiosqlite.Cursor.close

    async def count(self):
        closed.append(self)
        await close(self)

    db = Database(str(tmp_path / "test.db"))
    await db.connect()
    try:
        monkeypatch.setattr(aiosqlite.Cursor, "close", count)
        await db.executemany(
            "INSERT INTO app_config (key, value) VALUES (?, ?)", [("a", "1"), ("b", "2")]
        )
        assert len(closed) == 1
        assert await db.get_config("b") == "2"
    finally:
        await db.close()
