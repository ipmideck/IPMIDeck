"""Stored copy of each server's event log, kept equal to what its BMC last returned."""

from __future__ import annotations

from datetime import datetime, timezone

EVENT_FIELDS = ("event_id", "timestamp", "sensor_name", "event_type", "description", "severity")
_COLUMNS = ", ".join(EVENT_FIELDS)

# When each server's log was last read, since this process started. An empty stored log means
# either "nothing happened" or "not read yet", and only this tells the two apart.
_read_at: dict[str, str] = {}


def last_read(server_id: str) -> str | None:
    return _read_at.get(server_id)


def forget_server(server_id: str) -> None:
    _read_at.pop(server_id, None)


async def store_events(db, server_id: str, events: list[dict]) -> None:
    """Replace the stored log when it differs from ``events``.

    The log is read every minute and rarely changes, so an unchanged one is not rewritten.
    Rows keep the BMC's own order, oldest first: its dates are month-first text, which does not
    sort by time across a year.
    """
    rows = [tuple(ev.get(f) for f in EVENT_FIELDS) for ev in events]
    stored = await db.fetchall(
        f"SELECT {_COLUMNS} FROM sel_cache WHERE server_id = ? ORDER BY id", (server_id,)
    )
    if [tuple(r[f] for f in EVENT_FIELDS) for r in stored] != rows:
        await db.execute("DELETE FROM sel_cache WHERE server_id = ?", (server_id,))
        if rows:
            await db.executemany(
                f"INSERT INTO sel_cache (server_id, {_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [(server_id, *row) for row in rows],
            )
        await db.commit()
    _read_at[server_id] = datetime.now(timezone.utc).isoformat()
