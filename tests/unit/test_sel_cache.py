"""The stored event log follows the BMC's log, in the BMC's own order."""

from __future__ import annotations

import pytest

from backend.core.database import Database
from backend.modules import ModuleContext, get_ctx, set_ctx
from backend.modules.sel import cache
from backend.modules.sel import tasks as sel_tasks
from backend.modules.sel.manifest import module as sel_module
from backend.modules.sel.routes import get_sel

SERVER = "srv-1"


def _event(eid: str, when: str = "01/02/2026 08:00:00", severity: str = "info") -> dict:
    return {
        "event_id": eid,
        "timestamp": when,
        "sensor_name": "Fan 1",
        "event_type": "Lower Critical going low",
        "description": "Reading 240 < Threshold 360 RPM",
        "severity": severity,
    }


class _BMC:
    def __init__(self, events):
        self.events = events

    async def get_sel(self, host, user, password):
        return self.events


class _Browsers:
    def __init__(self):
        self.alerts = []

    async def broadcast_alert(self, **kwargs):
        self.alerts.append(kwargs)


@pytest.fixture
async def bmc(tmp_path):
    db = Database(tmp_path / "sel.db")
    await db.connect()
    await db.run_module_migrations("sel", sel_module.migrations_dir)
    await db.execute(
        "INSERT INTO servers (id, name, host, username_enc, password_enc) "
        "VALUES (?, 'Rack A', '192.0.2.10', 'u', 'p')",
        (SERVER,),
    )
    await db.commit()
    try:
        previous = get_ctx()
    except Exception:
        previous = None
    fake = _BMC([])
    set_ctx(ModuleContext(db=db, ipmi=fake, ws=_Browsers(), config=None))
    cache.forget_server(SERVER)
    sel_tasks.forget_server(SERVER)
    yield fake
    if previous is not None:
        set_ctx(previous)
    await db.close()


async def _poll():
    await sel_tasks._poll_one_server(
        {"id": SERVER, "host": "192.0.2.10", "username": "u", "password": "p"}
    )


async def _log(**kwargs):
    return await get_sel(SERVER, severity=None, search=None, **{"limit": 100, **kwargs})


async def test_background_read_fills_the_log(bmc):
    """Events show up without anybody pressing Refresh."""
    before = await _log()
    assert before["events"] == [] and before["read_at"] is None

    bmc.events = [_event("1", "12/31/2025 23:59:00", "critical"), _event("2", "01/02/2026 08:00:00")]
    await _poll()

    after = await _log()
    # Newest first, even though "12/31/2025" sorts after "01/02/2026" as text.
    assert [e["event_id"] for e in after["events"]] == ["2", "1"]
    assert after["counts"] == {"critical": 1, "info": 1}
    assert after["read_at"]


async def test_an_empty_log_is_told_apart_from_an_unread_one(bmc):
    await _poll()
    log = await _log()
    assert log["events"] == [] and log["counts"] == {} and log["read_at"]


async def test_counts_cover_the_whole_log_not_just_the_rows_returned(bmc):
    bmc.events = [_event(str(n), "01/02/2026 08:00:00", "warning") for n in range(1, 6)]
    await _poll()
    log = await _log(limit=2)
    assert [e["event_id"] for e in log["events"]] == ["5", "4"]
    assert log["counts"] == {"warning": 5}


async def test_an_unchanged_log_is_not_rewritten_and_a_cleared_one_empties(bmc):
    bmc.events = [_event("1", "01/02/2026 08:00:00")]
    await _poll()
    first = (await _log())["events"][0]["id"]
    await _poll()
    assert (await _log())["events"][0]["id"] == first

    bmc.events = []
    await _poll()
    assert (await _log())["events"] == []


# --- alerts for new events ---


async def _new_alerts(bmc, events) -> list[str]:
    """Read the log once and return the severity of each alert it raised."""
    alerts = get_ctx().ws.alerts
    alerts.clear()
    bmc.events = events
    await _poll()
    return [a["severity"] for a in alerts]


async def test_the_first_read_of_a_server_raises_no_alerts(bmc):
    """Its log may hold years of events that nobody needs to hear about now."""
    old = [_event("1", severity="critical"), _event("2", severity="warning")]
    assert await _new_alerts(bmc, old) == []
    assert await _new_alerts(bmc, [*old, _event("3", severity="critical")]) == ["critical"]


async def test_the_first_event_of_an_empty_log_raises_an_alert(bmc):
    assert await _new_alerts(bmc, []) == []
    assert await _new_alerts(bmc, [_event("1", severity="critical")]) == ["critical"]


async def test_event_numbers_are_hexadecimal(bmc):
    """After 9 comes a, and 10 is sixteen."""
    log = [_event("9", severity="critical")]
    await _new_alerts(bmc, log)
    for number in ("a", "f", "10", "1a"):
        log.append(_event(number, severity="critical"))
        assert await _new_alerts(bmc, log) == ["critical"], number
    assert await _new_alerts(bmc, log) == []


async def test_a_restart_does_not_repeat_or_lose_alerts(bmc):
    log = [_event("1"), _event("2", severity="critical")]
    await _new_alerts(bmc, log)
    sel_tasks.forget_server(SERVER)  # What a restart leaves: only what is in the database.
    assert await _new_alerts(bmc, log) == []
    sel_tasks.forget_server(SERVER)
    assert await _new_alerts(bmc, [*log, _event("3", severity="warning")]) == ["warning"]


async def test_a_cleared_log_starts_again(bmc):
    await _new_alerts(bmc, [_event("1f", severity="critical")])
    assert await _new_alerts(bmc, []) == []
    assert await _new_alerts(bmc, [_event("1", severity="critical")]) == ["critical"]
    assert await _new_alerts(bmc, [_event("1", severity="critical")]) == []


async def test_clearing_from_the_app_announces_the_next_event(bmc):
    """Even when the log held a single event, so the next one has the same number."""
    await _new_alerts(bmc, [_event("1", severity="critical")])
    await sel_tasks.set_bookmark(SERVER, 0)
    assert await _new_alerts(bmc, [_event("1", severity="critical")]) == ["critical"]


async def test_the_alert_says_what_happened(bmc):
    await _new_alerts(bmc, [])
    await _new_alerts(bmc, [_event("1", severity="critical")])
    alert = get_ctx().ws.alerts[0]
    assert alert["sensor"] == "Fan 1"
    assert alert["message"] == "Lower Critical going low · Reading 240 < Threshold 360 RPM"
