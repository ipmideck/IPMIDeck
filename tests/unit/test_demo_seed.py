"""Demo-seed idempotency + public-repo hygiene unit tests (08-04, D-16 / SC-6).

`backend.main._seed_demo_servers(db, auth)` seeds a synthetic server per canonical vendor
(dell, supermicro, hpe, lenovo, ibm, generic) and more with a 3D drawing, so the
per-vendor journeys (tier badges, monitoring-only warnings, loop-skip, argv routing) are
visible + Playwright-testable WITHOUT hardware. It is idempotent: re-seeding on every restart
(INSERT OR IGNORE on deterministic `demo-<name>` ids) adds NO duplicate rows.

Uses the conftest `auth_manager` fixture (Strategy C — yields an initialized (am, db) on a
tmp_path on-disk DB) so encrypt() has a real key. Only RFC5737 documentation hosts
(192.0.2.x / 198.51.100.x / 203.0.113.x) and synthetic throwaway credentials appear here —
never a real host, serial, or credential (CLAUDE.md public-repo rule). The project's
`asyncio_mode = "auto"` means async test functions need no decorator.
"""

from __future__ import annotations

import ipaddress
import json
import re
from pathlib import Path

from backend.core.ipmi_demo import DemoIPMIService
from backend.main import _DEMO_MODELS, _DEMO_SERVERS, _seed_demo_servers

# The canonical six-value vendor enum (server_routes.Vendor) — at least one demo server each.
_EXPECTED_VENDORS = {"dell", "supermicro", "hpe", "lenovo", "ibm", "generic"}

# RFC5737 documentation ranges — the ONLY host space allowed in a public repo (CLAUDE.md).
_RFC5737_NETS = [
    ipaddress.ip_network("192.0.2.0/24"),
    ipaddress.ip_network("198.51.100.0/24"),
    ipaddress.ip_network("203.0.113.0/24"),
]

_DRAWINGS = Path(__file__).parents[2] / "frontend/src/modules/rack/models"

# Real LAN ranges — a seeded host landing here would mean a real-host leak (must NOT happen).
_LAN_NETS = [
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
]


def _is_rfc5737(host: str) -> bool:
    try:
        addr = ipaddress.ip_address(host)
    except ValueError:
        return False
    return any(addr in net for net in _RFC5737_NETS)


async def _servers(db) -> list[dict]:
    return await db.fetchall("SELECT id, host, vendor FROM servers")


async def test_seed_creates_every_vendor_and_each_server_once(auth_manager):
    """A fresh DB seeded once holds every demo server, on its own RFC5737 host."""
    am, db = auth_manager

    await _seed_demo_servers(db, am)

    rows = await _servers(db)
    assert len(rows) == len(_DEMO_SERVERS) == len({r["host"] for r in rows})
    assert {r["vendor"] for r in rows} == _EXPECTED_VENDORS
    for r in rows:
        assert _is_rfc5737(r["host"]), r["host"]


async def test_seed_is_idempotent(auth_manager):
    """Seeding a SECOND time adds no rows, and leaves the 3D drawings as the user set them."""
    am, db = auth_manager

    await _seed_demo_servers(db, am)
    await db.set_config("rack.models", "{}")
    await _seed_demo_servers(db, am)

    rows = await _servers(db)
    assert sorted(r["id"] for r in rows) == sorted(sid for sid, *_ in _DEMO_SERVERS)
    assert await db.get_config("rack.models") == "{}"


async def test_seed_chooses_drawings_that_exist_for_servers_that_exist(auth_manager):
    am, db = auth_manager

    await _seed_demo_servers(db, am)

    assert json.loads(await db.get_config("rack.models")) == _DEMO_MODELS
    assert set(_DEMO_MODELS) <= {sid for sid, *_ in _DEMO_SERVERS}
    for model in _DEMO_MODELS.values():
        assert (_DRAWINGS / f"{model}.json").is_file(), model


async def test_demo_servers_report_the_parts_of_their_drawing():
    """Every fan, processor and power supply one sees in the 3D drawing has its reading."""
    drawings = [json.loads(f.read_text(encoding="utf-8")) for f in _DRAWINGS.glob("*.json")]
    demo = DemoIPMIService()
    drawn = set()
    for sid, _name, host, _vendor in _DEMO_SERVERS:
        fru = await demo.get_fru(host, "demo", "demo")
        product = next(f["value"] for f in fru if f["field"] == "Board Product")
        drawing = next((d for d in drawings if re.search(d["match"], product, re.I)), None)
        if drawing is None:
            continue
        drawn.add(drawing["name"])
        names = [r["name"] for r in await demo.get_sensor_readings(host, "demo", "demo")]
        kinds = [p.get("kind") for p in drawing["parts"]]
        assert sum(n.startswith("Fan ") for n in names) == kinds.count("fan"), sid
        assert sum(bool(re.match(r"CPU( \d)? Temp", n)) for n in names) == kinds.count("cpu"), sid
        assert sum(bool(re.match(r"PSU\d", n)) for n in names) == kinds.count("psu"), sid
    assert len(drawn) >= 7


async def test_seed_hosts_are_not_real_lan_addresses(auth_manager):
    """Public-repo hygiene: no seeded host is in a real LAN range (10/8, 172.16/12, 192.168/16)."""
    am, db = auth_manager

    await _seed_demo_servers(db, am)

    for r in await _servers(db):
        addr = ipaddress.ip_address(r["host"])
        assert not any(addr in net for net in _LAN_NETS), r["host"]
        assert _is_rfc5737(r["host"]), r["host"]
