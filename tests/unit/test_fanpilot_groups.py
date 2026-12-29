"""Fan groups: recognising which command moves which fan, and giving each group its own speed.

The fake BMC below behaves like the real ones: the fans reach the speed they were given, a
command for a fan that does not exist is refused, and a temperature can be raised. The database
is a real one in a temporary folder. RFC5737 host only.
"""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

import pytest

import backend.core.crypto as crypto_mod
import backend.main as main_mod
from backend.core.database import Database
from backend.core.ipmi_service import build_fan_argv, FanWriteResult, IPMIService, LocalIPMIService
from backend.modules import ModuleContext, get_ctx, set_ctx
from backend.modules.fanpilot import groups as fan_groups
from backend.modules.fanpilot import tasks as fp_tasks
from backend.modules.fanpilot.groups import DetectionStopped, detect_controls, groups_fit
from backend.modules.fanpilot.routes import FanMode, set_fanpilot_mode

MODULES = Path(__file__).resolve().parents[2] / "backend" / "modules"
SERVER = "srv-1"
HOST = "192.0.2.10"
OK = FanWriteResult(True, "ok", None, "")
REFUSED = FanWriteResult(False, "rejected", "cc", "rsp=0xcc")
LOST = FanWriteResult(False, "transient", None, "no session")


class _BMC:
    """Fans that follow {control: [fan names]}; "auto" until someone takes them."""

    def __init__(self, controls: dict[int, list[str]], temp: float = 45.0) -> None:
        self.controls = controls
        self.speed = {fan: 25 for fans in controls.values() for fan in fans}
        self.temp = temp
        self.manual = False
        self.writes: list = []
        self.answer = OK
        self.after_write = None  # called after every accepted single-control write

    async def get_sensor_readings(self, *_login):
        fans = [
            {"name": f, "type": "fan", "value": pct * 120.0} for f, pct in self.speed.items()
        ]
        return [*fans, {"name": "CPU 1", "type": "temperature", "value": self.temp}]

    set_fans = IPMIService.set_fans  # one command after the other
    hurry = IPMIService.hurry

    async def set_fan_mode(self, _h, _u, _p, manual, vendor="dell"):
        if self.answer.ok:
            self.manual = manual
            self.writes.append("manual" if manual else "auto")
        return self.answer

    async def set_fan_speed(self, _h, _u, _p, speed_pct, vendor="dell"):
        if self.answer.ok:
            self.speed = dict.fromkeys(self.speed, speed_pct)
            self.writes.append(speed_pct)
        return self.answer

    async def set_fan_speeds(self, _h, _u, _p, speeds, vendor="dell"):
        if not self.answer.ok:
            return self.answer
        for control, pct in speeds.items():
            if control not in self.controls:
                return REFUSED
            for fan in self.controls[control]:
                self.speed[fan] = pct
        self.writes.append(dict(speeds))
        if self.after_write:
            self.after_write()
        return OK


class _Supermicro(_BMC):
    """Taking its fans puts them at full speed; its command for all of them names two zones."""

    async def set_fan_mode(self, _h, _u, _p, manual, vendor="dell"):
        if manual and not self.manual and self.answer.ok:
            self.speed = dict.fromkeys(self.speed, 100)
        return await super().set_fan_mode(_h, _u, _p, manual, vendor)

    async def set_fan_speed(self, _h, _u, _p, speed_pct, vendor="dell"):
        zones = [int(argv[5], 16) for argv in build_fan_argv(vendor, "speed", duty=speed_pct)]
        return await self.set_fan_speeds(_h, _u, _p, dict.fromkeys(zones, speed_pct), vendor)


def _dell(n: int = 6, first: int = 0) -> _BMC:
    return _BMC({i: [f"Fan{i + 1}"] for i in range(first, first + n)})


async def _detect(bmc, vendor="dell", progress=None):
    progress = {} if progress is None else progress
    return await detect_controls(bmc, (HOST, "u", "p"), vendor, progress, settle=0)


# === Commands ===


def test_the_command_for_one_dell_fan():
    assert build_fan_argv("dell", "speed", duty=50, control=2) == [
        ["raw", "0x30", "0x30", "0x02", "0x02", "0x32"]
    ]


def test_the_command_for_one_supermicro_zone():
    assert build_fan_argv("supermicro", "speed", duty=30, control=1) == [
        ["raw", "0x30", "0x70", "0x66", "0x01", "0x01", "0x1e"]
    ]


@pytest.mark.parametrize("vendor", ["ibm", "hpe", "lenovo", "generic"])
async def test_a_vendor_without_separate_fans_is_refused_without_a_command(vendor):
    assert build_fan_argv(vendor, "speed", duty=30, control=0) == []
    result = await LocalIPMIService().set_fan_speeds(HOST, "u", "p", {0: 30}, vendor=vendor)
    assert result.kind == "unsupported"


async def test_the_first_refused_fan_ends_the_series(monkeypatch):
    """The caller falls back for the whole server: no point in one more timeout per fan."""
    service = LocalIPMIService()
    seen = []

    async def _run(_h, _u, _p, argv_list):
        seen.append(argv_list)
        return LOST if len(seen) == 2 else OK

    monkeypatch.setattr(service, "_run_fan_argv", _run)
    result = await service.set_fan_speeds(HOST, "u", "p", {0: 30, 1: 40, 2: 50})
    assert result is LOST and len(seen) == 2


# === Recognition ===


async def test_one_command_per_fan():
    progress = {}
    bmc = _dell(6)
    assert await _detect(bmc, progress=progress) == [
        {"id": i, "fans": [f"Fan{i + 1}"]} for i in range(6)
    ]
    assert progress == {
        "phase": "test", "command": 6, "total": 6, "step_seconds": 0,
        "fans": [f"Fan{i + 1}" for i in range(6)],
    }
    assert set(bmc.speed.values()) == {fan_groups.BASE_PCT}


async def test_a_server_whose_first_fans_are_not_fitted():
    """One processor, two empty fan bays: the commands do not start from the first."""
    found = await _detect(_dell(4, first=2))
    assert [c["id"] for c in found] == [2, 3, 4, 5]


async def test_fans_that_move_together_are_one_control():
    bmc = _BMC({0: ["Fan1A", "Fan1B"], 1: ["Fan2A", "Fan2B"]})
    assert await _detect(bmc) == [
        {"id": 0, "fans": ["Fan1A", "Fan1B"]}, {"id": 1, "fans": ["Fan2A", "Fan2B"]}
    ]


async def test_supermicro_zones_are_learned_and_not_assumed():
    """The third zone starts at full speed: it must slow down like the others to be seen."""
    bmc = _Supermicro({0: ["FAN1", "FAN2"], 1: ["FANA"], 2: ["FANB"]})
    found = await _detect(bmc, vendor="supermicro")
    assert [c["fans"] for c in found] == [["FAN1", "FAN2"], ["FANA"], ["FANB"]]


@pytest.mark.parametrize("controls", [{}, {0: ["Fan1", "Fan2", "Fan3"]}])
async def test_fans_that_cannot_be_told_apart(controls):
    bmc = _BMC(controls)
    bmc.speed = {"Fan1": 25, "Fan2": 25, "Fan3": 25}
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "not_separable"


async def test_a_single_fan_is_not_touched():
    """There is nothing to tell apart, and saying "they only move together" would be wrong."""
    bmc = _dell(4)
    bmc.speed = {"Fan1": 0, "Fan2": 0, "Fan3": 0, "Fan4": 25}
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "one_fan" and bmc.writes == []


async def test_a_server_that_is_off_is_not_touched():
    bmc = _dell()
    bmc.speed = dict.fromkeys(bmc.speed, 0)
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "no_readings" and bmc.writes == []


async def test_a_hot_server_is_not_touched():
    bmc = _dell()
    bmc.temp = 75.0
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "too_hot" and bmc.writes == []


async def test_it_stops_when_the_server_heats_up_meanwhile():
    bmc = _dell()
    bmc.after_write = lambda: setattr(bmc, "temp", 80.0)
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "too_hot"


async def test_it_stops_when_a_fan_goes_silent():
    bmc = _dell()
    bmc.after_write = lambda: bmc.speed.pop("Fan4", None)
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == "no_readings"


@pytest.mark.parametrize("answer,code", [(LOST, "no_answer"), (REFUSED, "refused")])
async def test_it_stops_when_the_bmc_does_not_take_the_command(answer, code):
    bmc = _dell()
    bmc.answer = answer
    with pytest.raises(DetectionStopped) as why:
        await _detect(bmc)
    assert why.value.code == code


# === Groups ===

CONTROLS = [{"id": 0, "fans": ["Fan1"]}, {"id": 1, "fans": ["Fan2"]}, {"id": 2, "fans": ["Fan3"]}]


@pytest.mark.parametrize(
    "groups,fits",
    [
        ([{"controls": [0, 1, 2]}], True),
        ([{"controls": [2]}, {"controls": [1, 0]}], True),
        ([{"controls": [0, 1]}], False),
        ([{"controls": [0, 1, 2]}, {"controls": [2]}], False),
        ([{"controls": [0, 1, 2]}, {"controls": []}], False),
        ([{"controls": [0, 1, 7]}], False),
        ([{"name": "x"}], False),
        ([{"controls": []}], True),  # all the fans of the server
        ([{"controls": []}, {"controls": []}], False),
        ([], False),
    ],
)
def test_groups_share_out_every_fan_once(groups, fits):
    assert groups_fit(groups, CONTROLS) is fits


def test_without_a_recognition_only_the_whole_server_fits():
    assert groups_fit([{"controls": []}], [])
    assert not groups_fit([{"controls": [0]}], []) and not groups_fit([], [])


# === The loop and the recognition on a real database ===


class _WS:
    def __init__(self) -> None:
        self.alerts, self.status = [], []

    async def broadcast_alert(self, server_id, severity, sensor, message, value, **_words):
        self.alerts.append((severity, message))

    async def broadcast_fanpilot_status(self, **msg):
        self.status.append(msg)

    def last_known(self, server_id):
        return {"sensors": {}, "read_at": None, "power": None}


class _Config:
    demo = True  # one second per step

    class ipmi:
        poll_interval = 60


class _Auth:
    def get_encryption_key(self) -> bytes:
        return b"x" * 32


@pytest.fixture
async def rig(tmp_path, monkeypatch):
    """(db, bmc, ws) of a Dell with three recognised fans in the mode "groups"."""
    db = Database(str(tmp_path / "t.db"))
    await db.connect()
    for module in ("sensors", "fanpilot"):
        await db.run_module_migrations(module, MODULES / module / "migrations")
    await db.execute(
        "INSERT INTO servers (id, name, host, username_enc, password_enc, vendor, "
        "fanpilot_enabled, fan_desired_mode, is_online) VALUES (?, 'S', ?, 'u', 'p', 'dell', 1, "
        "'groups', 1)", (SERVER, HOST),
    )
    await fan_groups.mark_probing(db, SERVER, False)
    await fan_groups.save_controls(db, SERVER, HOST, "dell", CONTROLS)
    bmc, ws = _dell(3), _WS()
    try:
        before = get_ctx()
    except Exception:
        before = None
    set_ctx(ModuleContext(db=db, ipmi=bmc, ws=ws, config=_Config))
    monkeypatch.setattr(main_mod, "auth", _Auth())
    monkeypatch.setattr(crypto_mod, "decrypt", lambda token, key: token)
    monkeypatch.setattr(fp_tasks, "_WRITE_RETRY_ATTEMPTS", 1)
    fp_tasks.forget_server(SERVER)
    fp_tasks.set_groups_state(SERVER)
    yield db, bmc, ws
    fp_tasks.forget_server(SERVER)
    fp_tasks._detections.clear()
    if before is not None:
        set_ctx(before)
    await db.close()


async def _use(db, *groups) -> None:
    await fan_groups.save_groups(db, SERVER, HOST, "dell", list(groups))
    await db.commit()


async def _reading(db, name, value, status="ok") -> None:
    await db.execute(
        "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, status) "
        "VALUES (?, ?, 'temperature', ?, 'C', ?)", (SERVER, name, value, status),
    )
    await db.commit()


async def _fan9(db, age=0) -> None:
    """A reading of a fan that no single command moves."""
    await db.execute(
        "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, status, "
        "timestamp) VALUES (?, 'Fan9', 'fan', 2400, 'RPM', 'ok', datetime('now', ?))",
        (SERVER, f"-{age} seconds"),
    )
    await db.commit()


async def _profile(db, sensor="CPU 1", points=((40, 20), (80, 100)), safety=85) -> int:
    await db.execute(
        "INSERT INTO fan_profiles (name, curve_points, source_sensor, safety_threshold) "
        "VALUES ('P', ?, ?, ?)",
        (json.dumps([{"temp": t, "speed": s} for t, s in points]), sensor, safety),
    )
    await db.commit()
    return (await db.fetchone("SELECT MAX(id) AS id FROM fan_profiles"))["id"]


async def _tick(db, stale=120.0):
    server = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
    await fp_tasks._groups_tick(get_ctx(), {**server, "profile_name": None}, stale, True)


async def _failed_safe(db, bmc) -> bool:
    row = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
    return not row["fanpilot_enabled"] and set(bmc.speed.values()) == {100}


async def test_each_group_gets_its_own_speed(rig):
    db, bmc, ws = rig
    pid = await _profile(db)
    await _reading(db, "CPU 1", 60)
    await _use(db, {"name": "CPU", "controls": [0, 1], "profile_id": pid},
               {"name": "Disks", "controls": [2], "speed": 25})
    await _tick(db)
    assert bmc.manual and bmc.speed == {"Fan1": 60, "Fan2": 60, "Fan3": 25}
    # No command for all of them: the slow ones would jump up and come back.
    assert bmc.writes == ["manual", {0: 60, 1: 60, 2: 25}]
    assert ws.status[-1]["mode"] == "groups" and ws.status[-1]["hot"] is False
    assert ws.status[-1]["groups"] == [
        {"name": "CPU", "speed_pct": 60}, {"name": "Disks", "speed_pct": 25}
    ]


async def test_groups_that_want_the_same_speed_need_one_command(rig):
    """Above all when the server is hot: the last fan must not wait for all the others."""
    db, bmc, _ws = rig
    pid = await _profile(db)
    await _reading(db, "CPU 1", 90)
    await _use(db, {"name": "CPU", "controls": [0, 1], "profile_id": pid},
               {"name": "Disks", "controls": [2], "speed": 25})
    await _tick(db)
    assert bmc.writes == ["manual", 100] and set(bmc.speed.values()) == {100}


async def _three_zones(db) -> _Supermicro:
    """The server of the rig becomes a Supermicro whose third zone is held at 25%."""
    bmc = _Supermicro({0: ["FAN1"], 1: ["FANA"], 2: ["FANB"]})
    set_ctx(ModuleContext(db=db, ipmi=bmc, ws=get_ctx().ws, config=_Config))
    await db.execute("UPDATE servers SET vendor = 'supermicro'")
    controls = [{"id": zone, "fans": fans} for zone, fans in bmc.controls.items()]
    await fan_groups.save_controls(db, SERVER, HOST, "supermicro", controls)
    await fan_groups.save_groups(db, SERVER, HOST, "supermicro", [
        {"name": "CPU", "controls": [0, 1], "speed": 60},
        {"name": "Disks", "controls": [2], "speed": 25},
    ])
    await _tick(db)
    assert bmc.speed == {"FAN1": 60, "FANA": 60, "FANB": 25}
    return bmc


async def _groups_too_hot(db, _server):
    await _reading(db, "CPU 1", 99, "critical")
    await _tick(db)
    return 100


async def _one_profile(_db, server):
    assert await fp_tasks._apply_fan_write(get_ctx(), server, 45)
    return 45


async def _fail_safe(_db, server):
    await fp_tasks._recover_to_bmc_auto(
        get_ctx(), SERVER, HOST, "u", "p", reason="sensor_stale", vendor=server["vendor"]
    )
    return 100


async def _fixed_speed(_db, _server):
    answer = await set_fanpilot_mode(SERVER, FanMode(mode="manual", manual_speed=40), "en")
    assert answer["success"] is True
    return 40


async def _fixed_speed_after_a_restart(db, _server):
    await db.execute("UPDATE servers SET fan_desired_mode = 'manual', fan_desired_speed = 40")
    row = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
    await fp_tasks._resume_server(get_ctx(), row, gap=1.0, threshold=60)
    return 40


async def _fixed_speed_after_a_recognition(db, server):
    await db.execute("UPDATE servers SET fan_desired_mode = 'manual', fan_desired_speed = 40")
    assert await fp_tasks._give_fans_back(get_ctx(), server)
    return 40


@pytest.mark.parametrize("way", [
    _groups_too_hot, _one_profile, _fail_safe, _fixed_speed, _fixed_speed_after_a_restart,
    _fixed_speed_after_a_recognition,
])
async def test_one_speed_for_all_reaches_every_zone_of_a_supermicro(rig, way):
    """Its command for all the fans names two zones, and a server can have more."""
    db, _bmc, _ws = rig
    bmc = await _three_zones(db)
    server = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
    speed = await way(db, server)
    assert bmc.speed == {"FAN1": speed, "FANA": speed, "FANB": speed}


async def test_a_zone_that_refuses_its_speed_is_not_called_a_success(rig):
    db, _bmc, _ws = rig
    bmc = await _three_zones(db)
    del bmc.controls[2]
    server = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
    assert await fp_tasks._apply_fan_write(get_ctx(), server, 100) is False


async def test_a_fan_no_single_command_moves_follows_the_fastest_group(rig):
    db, bmc, _ws = rig
    bmc.speed["Fan9"] = 20
    await _fan9(db)
    await _use(db, {"name": "CPU", "controls": [0, 1], "speed": 60},
               {"name": "Disks", "controls": [2], "speed": 25})
    await _tick(db)
    assert bmc.speed == {"Fan1": 60, "Fan2": 60, "Fan3": 25, "Fan9": 60}
    bmc.writes.clear()
    await _tick(db)
    assert bmc.writes == ["manual", {0: 60, 1: 60, 2: 25}]  # it has that speed already


async def test_a_fan_no_single_command_moves_can_be_seen_late(rig):
    """After a start the first tick can come before the first reading of the fans."""
    db, bmc, _ws = rig
    bmc.speed["Fan9"] = 20
    await _fan9(db, age=300)
    await _use(db, {"name": "CPU", "controls": [0, 1], "speed": 60},
               {"name": "Disks", "controls": [2], "speed": 25})
    await _tick(db)
    await _fan9(db)
    await _tick(db)
    assert bmc.speed == {"Fan1": 60, "Fan2": 60, "Fan3": 25, "Fan9": 60}


@pytest.mark.parametrize("meanwhile", ["a recognition", "another choice", "automatic"])
async def test_a_fan_no_single_command_moves_gets_its_speed_back(rig, meanwhile):
    db, bmc, _ws = rig
    await _fan9(db)
    await _use(db, {"name": "CPU", "controls": [0, 1], "speed": 60},
               {"name": "Disks", "controls": [2], "speed": 25})
    await _tick(db)
    bmc.speed["Fan9"] = 20
    if meanwhile == "a recognition":
        server = await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,))
        assert await fp_tasks._give_fans_back(get_ctx(), server)
    elif meanwhile == "another choice":
        fp_tasks.set_groups_state(SERVER)
    else:
        fp_tasks.set_last_state(SERVER, "auto")
    await _tick(db)
    assert bmc.speed == {"Fan1": 60, "Fan2": 60, "Fan3": 25, "Fan9": 60}


async def test_a_group_follows_its_own_processor_with_its_own_limits(rig):
    """Two groups on one profile: each takes the curve and puts its own sensor and limits in."""
    db, bmc, _ws = rig
    pid = await _profile(db)
    await _reading(db, "CPU 1", 60)
    await _reading(db, "CPU 2", 70)
    second = {"name": "Two", "controls": [2], "profile_id": pid, "source_sensors": ["CPU 2"],
              "sensor_mode": "max", "hysteresis": 15, "safety_threshold": 75}
    await _use(db, {"name": "One", "controls": [0, 1], "profile_id": pid}, second)
    await _tick(db)
    assert bmc.speed == {"Fan1": 60, "Fan2": 60, "Fan3": 80}
    await _reading(db, "CPU 1", 50)
    await _reading(db, "CPU 2", 60)
    await db.execute("UPDATE sensor_readings SET timestamp = datetime('now', '-9 seconds') "
                     "WHERE value IN (60, 70) AND id <= 2")
    await _tick(db)
    assert bmc.speed == {"Fan1": 40, "Fan2": 40, "Fan3": 80}  # 10 degrees less are not enough
    await _use(db, {"name": "One", "controls": [0, 1], "profile_id": pid},
               {**second, "safety_threshold": 55})
    await _tick(db)
    assert set(bmc.speed.values()) == {100}


async def test_one_group_for_the_whole_server_needs_no_recognition(rig):
    db, bmc, ws = rig
    await db.execute("DELETE FROM fan_layouts")
    pid = await _profile(db)
    await _reading(db, "CPU 2", 60)
    await _use(db, {"name": "All", "controls": [], "profile_id": pid, "source_sensors": ["CPU 2"]})
    await _tick(db)
    assert set(bmc.speed.values()) == {60} and bmc.writes == ["manual", 60]
    assert ws.status[-1]["groups"] == [{"name": "All", "speed_pct": 60}]


async def test_groups_chosen_on_another_machine_forget_the_old_recognition(rig):
    db, _bmc, _ws = rig
    whole = [{"name": "All", "controls": [], "speed": 30}]
    await fan_groups.save_groups(db, SERVER, "192.0.2.99", "dell", whole)
    assert await fan_groups.load_layout(db, SERVER, "192.0.2.99", "dell") == {
        "controls": [], "groups": whole
    }


async def test_the_command_log_gets_a_line_only_when_a_speed_changes(rig):
    db, _bmc, _ws = rig
    await _use(db, {"name": "All", "controls": [0, 1, 2], "speed": 25})
    await _tick(db)
    await _tick(db)
    rows = await db.fetchall("SELECT command_detail FROM command_log")
    assert [r["command_detail"] for r in rows] == ["groups | All 25%"]


async def test_one_hot_group_takes_every_fan_to_full_speed(rig):
    db, bmc, ws = rig
    pid = await _profile(db)
    await _reading(db, "CPU 1", 86)
    await _use(db, {"name": "CPU", "controls": [0], "profile_id": pid},
               {"name": "Disks", "controls": [1, 2], "speed": 20})
    await _tick(db)
    assert set(bmc.speed.values()) == {100} and ws.status[-1]["hot"] is True


@pytest.mark.parametrize("status,full", [("critical", True), ("warning", False), ("ok", False)])
async def test_fixed_speeds_give_way_when_the_bmc_reports_a_critical_temperature(rig, status, full):
    db, bmc, _ws = rig
    await _reading(db, "GPU", 97, status)
    await _use(db, {"name": "All", "controls": [0, 1, 2], "speed": 20})
    await _tick(db)
    assert set(bmc.speed.values()) == {100 if full else 20}


async def test_a_heat_alarm_wins_over_a_group_without_readings(rig):
    db, bmc, _ws = rig
    pid = await _profile(db, sensor="Not there")
    await _reading(db, "GPU", 97, "critical")
    await _use(db, {"name": "A", "controls": [0], "profile_id": pid},
               {"name": "B", "controls": [1, 2], "speed": 20})
    await _tick(db)
    assert set(bmc.speed.values()) == {100}


async def test_a_group_whose_sensor_is_gone_waits_and_then_fails_the_server_safe(rig):
    db, bmc, ws = rig
    pid = await _profile(db, sensor="Not there")
    await _use(db, {"name": "A", "controls": [0], "profile_id": pid},
               {"name": "B", "controls": [1, 2], "speed": 20})
    await _tick(db)
    assert bmc.writes == []  # once is not enough
    with pytest.raises(fp_tasks._FailedSafe):
        await _tick(db, stale=0.0)
    assert await _failed_safe(db, bmc) and ws.alerts[-1][0] == "critical"
    # The user's groups are kept, and are not resumed by themselves.
    row = await db.fetchone("SELECT fan_desired_mode FROM servers WHERE id = ?", (SERVER,))
    assert row["fan_desired_mode"] == "auto"
    assert (await fan_groups.load_layout(db, SERVER, HOST, "dell"))["groups"]
    assert not any(k.startswith(SERVER) for k in fp_tasks._source_last_seen)


async def test_a_new_safety_threshold_counts_at_the_next_tick(rig):
    db, bmc, _ws = rig
    pid = await _profile(db, safety=85)
    await _reading(db, "CPU 1", 60)
    await _use(db, {"name": "All", "controls": [0, 1, 2], "profile_id": pid})
    await _tick(db)
    assert set(bmc.speed.values()) == {60}
    await db.execute("UPDATE fan_profiles SET safety_threshold = 55 WHERE id = ?", (pid,))
    await _tick(db)
    assert set(bmc.speed.values()) == {100}


async def test_the_sensors_are_read_again_only_after_a_new_speed(rig, monkeypatch):
    db, _bmc, _ws = rig
    wakes = []
    monkeypatch.setattr(fp_tasks, "read_after_change", wakes.append)
    await _reading(db, "CPU 1", 45)
    await _use(db, {"name": "All", "controls": [0, 1, 2], "speed": 40})
    await _tick(db)
    await _tick(db)
    assert wakes == [SERVER]


async def test_a_deleted_profile_means_full_speed_and_says_so_once(rig):
    db, bmc, ws = rig
    await _reading(db, "CPU Temp", 40)
    await _use(db, {"name": "A", "controls": [0], "profile_id": 999},
               {"name": "B", "controls": [1, 2], "speed": 20})
    await _tick(db)
    await _tick(db)
    assert bmc.speed == {"Fan1": 100, "Fan2": 20, "Fan3": 20}
    assert len(ws.alerts) == 1


async def test_groups_made_on_another_machine_are_not_used(rig):
    db, bmc, ws = rig
    await _use(db, {"name": "All", "controls": [0, 1, 2], "speed": 20})
    await db.execute("UPDATE servers SET host = '192.0.2.99'")
    await _tick(db)
    assert await _failed_safe(db, bmc) and ws.alerts[-1][0] == "critical"


async def test_a_refused_write_fails_the_server_safe(rig):
    db, bmc, ws = rig
    await _use(db, {"name": "A", "controls": [0, 1], "speed": 20},
               {"name": "B", "controls": [2], "speed": 30})
    del bmc.controls[2]
    await _tick(db)
    assert await _failed_safe(db, bmc) and "rejected" in ws.alerts[-1][1]


# === Recognition in the background ===


async def _recognise(db):
    fp_tasks.start_detection(await db.fetchone("SELECT * FROM servers WHERE id = ?", (SERVER,)))
    await asyncio.sleep(0)
    return asyncio.gather(*fp_tasks._detection_tasks)


async def _mode(db, mode, speed=None, enabled=0):
    await db.execute(
        "UPDATE servers SET fan_desired_mode = ?, fan_desired_speed = ?, fanpilot_enabled = ?",
        (mode, speed, enabled),
    )
    await db.commit()


@pytest.mark.parametrize("mode,speed,last", [("auto", None, ["auto"]),
                                              ("manual", 45, ["auto", "manual", 45])])
async def test_after_the_recognition_the_fans_do_what_they_did_before(
    rig, monkeypatch, mode, speed, last
):
    db, bmc, _ws = rig
    monkeypatch.setattr(_Config, "demo", False)
    monkeypatch.setattr(fp_tasks, "SETTLE_SECONDS", 0)
    await _mode(db, mode, speed)
    running = await _recognise(db)
    assert fp_tasks.detection_state(SERVER)["running"] is not None
    await running
    assert fp_tasks.detection_state(SERVER) == {"running": None, "error": None}
    assert bmc.writes[-len(last):] == last
    row = await db.fetchone("SELECT probing, controls FROM fan_layouts")
    assert row["probing"] == 0 and json.loads(row["controls"]) == CONTROLS


async def test_stopping_the_recognition_gives_the_fans_back(rig):
    db, bmc, _ws = rig
    await _mode(db, "auto")
    running = await _recognise(db)
    bmc.after_write = lambda: fp_tasks.stop_detection(SERVER)
    await running
    assert fp_tasks.detection_state(SERVER)["error"] == "stopped"
    assert bmc.writes[-1] == "auto"


async def test_a_server_lost_during_the_recognition_is_reported_and_repaired_at_startup(
    rig, monkeypatch
):
    db, bmc, ws = rig
    monkeypatch.setattr(_Config, "demo", False)
    monkeypatch.setattr(fp_tasks, "SETTLE_SECONDS", 0)
    await _mode(db, "auto")
    bmc.after_write = lambda: setattr(bmc, "answer", LOST)
    await (await _recognise(db))
    assert fp_tasks.detection_state(SERVER)["error"] == "not_restored"
    assert ws.alerts[-1][0] == "critical" and bmc.manual
    assert (await db.fetchone("SELECT probing FROM fan_layouts"))["probing"] == 1

    bmc.answer, bmc.after_write = OK, None
    await fp_tasks._startup_state_resume(get_ctx())
    assert not bmc.manual
    assert (await db.fetchone("SELECT probing FROM fan_layouts"))["probing"] == 0


async def test_startup_resumes_the_groups(rig):
    db, _bmc, _ws = rig
    from datetime import datetime

    await db.set_config("fanpilot.last_alive_at", datetime.utcnow().isoformat())
    fp_tasks.set_last_state(SERVER, "auto")
    await fp_tasks._startup_state_resume(get_ctx())
    assert fp_tasks.get_last_state(SERVER)["mode"] == "groups"


# === API, with the demo servers ===

API = "/api/modules/fanpilot"


def _wait_recognition(client, server):
    import time

    for _ in range(150):
        data = client.get(f"{API}/{server}/fans").json()
        if not data["detection"]["running"]:
            return data
        time.sleep(0.1)
    raise AssertionError("the recognition did not end")


def test_api_from_the_recognition_to_the_groups(client):
    fans = client.get(f"{API}/demo-supermicro/fans").json()
    assert fans["supported"] and fans["controls"] == [] and fans["groups"] == []
    group = {"name": "A", "controls": [0], "speed": 30}
    early = client.post(f"{API}/demo-supermicro/mode", json={"mode": "groups", "groups": [group]})
    assert early.json()["success"] is False

    assert client.post(f"{API}/demo-supermicro/fans/detect").json()["success"] is True
    assert client.post(f"{API}/demo-supermicro/fans/detect").json()["success"] is False
    busy = client.post(f"{API}/demo-supermicro/mode", json={"mode": "auto"}).json()
    assert busy["success"] is False
    fans = _wait_recognition(client, "demo-supermicro")
    assert fans["detection"]["error"] is None
    assert fans["controls"] == [
        {"id": 0, "fans": ["Fan 1", "Fan 2", "Fan 3"]}, {"id": 1, "fans": ["Fan 4", "Fan 5"]}
    ]

    def choose(*groups):
        return client.post(
            f"{API}/demo-supermicro/mode", json={"mode": "groups", "groups": list(groups)}
        )

    assert choose(group).json()["success"] is False  # Fans 4 and 5 are in no group
    assert choose(group, {"name": "B", "controls": [1], "profile_id": 999}).json()["success"] is False
    assert choose(group, {"name": "B", "controls": [1]}).status_code == 422
    assert choose({**group, "speed": 130}).status_code == 422
    assert choose({**group, "source_sensors": ["CPU 1"]}).status_code == 422  # a fixed speed

    profile = client.post(
        f"{API}/profiles", json={"name": "Mine", "curve_points": [{"temp": 30, "speed": 40}]}
    ).json()["profile_id"]
    other = {
        "name": "B", "controls": [1], "profile_id": profile, "source_sensors": ["CPU 1 Temp"],
        "sensor_mode": "max", "hysteresis": 2.0, "safety_threshold": 80.0, "color": 1,
    }
    nan = json.dumps({"mode": "groups", "groups": [group, {**other, "hysteresis": float("nan")}]})
    refused = client.post(f"{API}/demo-supermicro/mode", content=nan,
                          headers={"content-type": "application/json"})
    assert refused.status_code == 422 and refused.json()["success"] is False
    assert choose(group, other).json()["success"] is True
    assert client.get(f"{API}/demo-supermicro/fans").json()["groups"] == [group, other]
    status = client.get(f"{API}/demo-supermicro/status").json()
    assert status["mode"] == "groups" and status["enabled"] is True

    assert client.delete(f"{API}/profiles/{profile}").json()["success"] is False  # in use
    assert client.post(f"{API}/demo-supermicro/mode", json={"mode": "auto"}).json()["success"]
    # The groups are kept for the next time; the profile is free again.
    assert client.get(f"{API}/demo-supermicro/fans").json()["groups"] == [group, other]
    assert client.delete(f"{API}/profiles/{profile}").json()["success"] is True


def test_api_one_group_for_a_server_without_separate_fans(client):
    whole = {"mode": "groups", "groups": [{"name": "All", "controls": [], "speed": 40}]}
    assert client.post(f"{API}/demo-ibm/mode", json=whole).json()["success"] is True
    assert client.get(f"{API}/demo-ibm/fans").json()["groups"] == whole["groups"]
    assert client.get(f"{API}/demo-ibm/status").json()["mode"] == "groups"
    assert client.post(f"{API}/demo-ibm/mode", json={"mode": "auto"}).json()["success"] is True
    assert client.post(f"{API}/demo-hpe/mode", json=whole).json()["success"] is False
    empty = {"mode": "groups", "groups": []}
    assert client.post(f"{API}/demo-ibm/mode", json=empty).json()["success"] is False


def test_api_on_servers_without_separate_fans(client):
    assert client.get(f"{API}/demo-hpe/fans").json()["supported"] is False
    assert client.post(f"{API}/demo-ibm/fans/detect").json()["success"] is False
    assert client.get(f"{API}/nope/fans").json()["success"] is False
    assert client.post(f"{API}/nope/fans/detect").json()["success"] is False
