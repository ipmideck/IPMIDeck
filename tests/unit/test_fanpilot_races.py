"""Who decides about the fans when several things happen at once, and what is left afterwards.

The curve loop, a mode chosen by hand, the recognition of the fans, a server that is removed and
the shutdown all write to the same fans. The fake BMCs below can be made to stay silent, so that
each test stops one of them half way and lets another one in. The routes and the database are the
real ones. RFC5737 hosts only.
"""

from __future__ import annotations

import asyncio
import json
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

import httpx
import pytest
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError

import backend.core.crypto as crypto_mod
import backend.main as main_mod
from backend.api.server_routes import router as server_router
from backend.core.database import Database
from backend.core.i18n import t
from backend.core.ipmi_service import FanWriteResult, IPMIService, is_fan_capable
from backend.modules import ModuleContext, get_ctx, set_ctx
from backend.modules.fanpilot import groups as fan_groups
from backend.modules.fanpilot import tasks as fp_tasks
from backend.modules.fanpilot.engine import interpolate_curve
from backend.modules.fanpilot.routes import router as fan_router
from backend.modules.sensors import tasks as sensor_tasks

MODULES = Path(__file__).resolve().parents[2] / "backend" / "modules"
API = "/api/modules/fanpilot"
A, B, C = "srv-a", "srv-b", "srv-c"
HOSTS = {A: "192.0.2.10", B: "192.0.2.11", C: "192.0.2.12"}
ELSEWHERE = "192.0.2.99"
CONTROLS = [{"id": i, "fans": [f"Fan{i + 1}"]} for i in range(3)]
OK = FanWriteResult(True, "ok", None, "")
REFUSED = FanWriteResult(False, "rejected", "d4", "rsp=0xd4")
NO_ANSWER = FanWriteResult(False, "transient", None, "no answer from the BMC")
UNSUPPORTED = FanWriteResult(False, "unsupported", None, "monitoring only")


class _BMCs:
    """One BMC per address, three fans each. ``writes``: what each one accepted, in order."""

    def __init__(self) -> None:
        self.writes: dict[str, list] = {}
        self.speed: dict[str, dict[int, int]] = {}
        self.refuses: set = set()  # an address, or (address, call)
        self.gone: set[str] = set()  # addresses that let every call time out
        self._silent: dict[tuple[str, str], asyncio.Event] = {}
        self.waiting: set[tuple[str, str]] = set()

    def silence(self, host: str, *calls: str) -> None:
        """These calls to this address do not end until answer() is called."""
        for call in calls:
            self._silent[host, call] = asyncio.Event()

    def answer(self) -> None:
        for event in self._silent.values():
            event.set()
        self._silent = {}

    async def _call(self, host: str, call: str) -> None:
        event = self._silent.get((host, call))
        if event is None:
            await asyncio.sleep(0)
            return
        self.waiting.add((host, call))
        try:
            await event.wait()
        finally:
            self.waiting.discard((host, call))

    async def get_sensor_readings(self, host, *_login):
        await self._call(host, "read")
        if host in self.gone:
            raise TimeoutError
        if {host, (host, "read")} & self.refuses:
            raise RuntimeError("Invalid user name")
        speed = self.speed.get(host, {0: 25, 1: 25, 2: 25})
        found = [(f"Fan{i + 1}", "fan", s * 120.0, "RPM") for i, s in speed.items()]
        return [
            {"name": name, "type": kind, "value": value, "unit": unit, "status": "ok"}
            for name, kind, value, unit in [*found, ("CPU Temp", "temperature", 45.0, "C")]
        ]

    async def _write(self, host, call, what, vendor) -> FanWriteResult:
        if not is_fan_capable(vendor):
            return UNSUPPORTED
        await self._call(host, call)
        if host in self.gone:
            return NO_ANSWER
        if self.refuses & {host, (host, call)}:
            return REFUSED
        self.writes.setdefault(host, []).append(what)
        return OK

    set_fans = IPMIService.set_fans  # one command after the other
    hurry = IPMIService.hurry

    async def set_fan_mode(self, host, _u, _p, manual, vendor="dell"):
        return await self._write(host, "mode", "manual" if manual else "auto", vendor)

    async def set_fan_speed(self, host, _u, _p, speed_pct, vendor="dell"):
        self.speed[host] = dict.fromkeys(range(3), speed_pct)
        return await self._write(host, "speed", speed_pct, vendor)

    async def set_fan_speeds(self, host, _u, _p, speeds, vendor="dell"):
        self.speed[host] = {**self.speed.get(host, {}), **speeds}
        return await self._write(host, "speeds", dict(speeds), vendor)

    def forget_host(self, host) -> None:
        pass


class _WS:
    connection_count = 0

    def __init__(self) -> None:
        self.alerts, self.status, self.online = [], [], []

    async def broadcast_server_status(self, server_id, online):
        self.online.append((server_id, online))

    async def broadcast_sensor_update(self, *_reading):
        pass

    async def broadcast_alert(self, server_id, severity, sensor, message, value, **_words):
        self.alerts.append((server_id, severity, message))

    async def broadcast_fanpilot_status(self, **msg):
        self.status.append(msg)

    def clear_server(self, server_id) -> None:
        pass

    def last_known(self, server_id):
        return {"sensors": {}, "read_at": None, "power": None}


class _Config:
    demo = False

    class ipmi:
        poll_interval = 60


class _Auth:
    def get_encryption_key(self) -> bytes:
        return b"x" * 32


class _Rig:
    def __init__(self, db, bmc, ws, http) -> None:
        self.db, self.bmc, self.ws, self.http = db, bmc, ws, http

    async def server(self, server_id=A, mode="fanpilot", speed=None, vendor="dell") -> None:
        """A server at 60 C whose curve gives 60%, driven the way ``mode`` says."""
        driven = mode in ("fanpilot", "groups")
        await self.db.execute(
            "INSERT INTO servers (id, name, host, username_enc, password_enc, vendor, is_online, "
            "last_seen, fanpilot_enabled, fanpilot_profile_id, fan_desired_mode, fan_desired_speed) "
            "VALUES (?, 'S', ?, 'u', 'p', ?, 1, CURRENT_TIMESTAMP, ?, ?, ?, ?)",
            (server_id, HOSTS[server_id], vendor, driven, await self.profile(), mode, speed),
        )
        await fan_groups.mark_probing(self.db, server_id, False)
        await fan_groups.save_controls(self.db, server_id, HOSTS[server_id], "dell", CONTROLS)
        await fan_groups.save_groups(
            self.db, server_id, HOSTS[server_id], "dell",
            [{"name": "All", "controls": [], "profile_id": await self.profile()}],
        )
        await self.reading(60, server_id=server_id)
        if mode == "groups":
            fp_tasks.set_groups_state(server_id)
        else:
            fp_tasks.set_last_state(server_id, mode, speed)

    async def profile(self, curve='[{"temp": 40, "speed": 20}, {"temp": 80, "speed": 100}]',
                      safety=85, sensor="CPU Temp") -> int:
        await self.db.execute(
            "INSERT INTO fan_profiles (name, curve_points, safety_threshold, source_sensor) "
            "VALUES ('P', ?, ?, ?)", (curve, safety, sensor),
        )
        await self.db.commit()
        return (await self.db.fetchone("SELECT MAX(id) AS id FROM fan_profiles"))["id"]

    async def reading(self, value, age=0, server_id=A) -> None:
        await self.db.execute("DELETE FROM sensor_readings WHERE server_id = ?", (server_id,))
        await self.db.execute(
            "INSERT INTO sensor_readings (server_id, sensor_name, sensor_type, value, unit, "
            "status, timestamp) VALUES (?, 'CPU Temp', 'temperature', ?, 'C', 'ok', "
            "datetime('now', ?))", (server_id, value, f"-{age} seconds"),
        )
        await self.db.commit()

    async def row(self, server_id=A) -> dict:
        return await self.db.fetchone("SELECT * FROM servers WHERE id = ?", (server_id,))

    async def mode(self, server_id=A, **body) -> dict:
        async with asyncio.timeout(5):  # a deadlock fails the test instead of stopping it
            return (await self.http.post(f"{API}/{server_id}/mode", json=body)).json()

    async def status(self, server_id=A) -> dict:
        answer = (await self.http.get(f"{API}/{server_id}/status")).json()
        return {k: answer[k] for k in ("enabled", "mode", "current_speed_pct")}

    async def log(self) -> list:
        rows = await self.db.fetchall("SELECT result FROM command_log ORDER BY id")
        return [row["result"] for row in rows]

    def writes(self, server_id=A) -> list:
        return self.bmc.writes.get(HOSTS.get(server_id, server_id), [])


@pytest.fixture
async def rig(tmp_path, monkeypatch):
    db = Database(str(tmp_path / "t.db"))
    await db.connect()
    for module in ("sensors", "fanpilot"):
        await db.run_module_migrations(module, MODULES / module / "migrations")
    bmc, ws = _BMCs(), _WS()
    try:
        before = get_ctx()
    except Exception:
        before = None
    set_ctx(ModuleContext(db=db, ipmi=bmc, ws=ws, config=_Config))
    for name, value in (("db", db), ("auth", _Auth()), ("ipmi_service", bmc), ("ws_manager", ws)):
        monkeypatch.setattr(main_mod, name, value)
    monkeypatch.setattr(crypto_mod, "decrypt", lambda token, key: token)
    monkeypatch.setattr(crypto_mod, "encrypt", lambda text, key: text)
    monkeypatch.setattr(fp_tasks, "SETTLE_SECONDS", 0)
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 5.0)
    monkeypatch.setattr(fp_tasks, "_RETRY_SECONDS", 0.01, raising=False)
    monkeypatch.setattr(fp_tasks, "_loop_started", None)
    begin = fp_tasks._readback_confirm

    async def begin_when_told(ctx, server):
        await bmc._call(server["host"], "start")
        await begin(ctx, server)

    monkeypatch.setattr(fp_tasks, "_readback_confirm", begin_when_told)
    app = FastAPI()
    app.add_exception_handler(RequestValidationError, main_mod._refuse_wrong_shape)
    app.include_router(fan_router, prefix=API)
    app.include_router(server_router, prefix="/api/servers")
    for server_id in HOSTS:
        fp_tasks.forget_server(server_id)
    try:
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app), base_url="http://test"
        ) as http:
            yield _Rig(db, bmc, ws, http)
    finally:
        bmc.answer()
        for task in getattr(fp_tasks, "_releases", ()):
            task.cancel()
        await asyncio.gather(
            *fp_tasks._detection_tasks, *getattr(fp_tasks, "_releases", ()), return_exceptions=True
        )
        fp_tasks._detections.clear()
        for server_id in HOSTS:
            fp_tasks.forget_server(server_id)
        if before is not None:
            set_ctx(before)
        await db.close()


async def _until(condition) -> None:
    async with asyncio.timeout(5):
        while not condition():
            await asyncio.sleep(0.005)


async def _in_line(count, server_id=A) -> None:
    """Wait until this many tasks are waiting for the lock of a server."""
    await _until(lambda: len(fp_tasks.fan_lock(server_id)._waiters or ()) == count)


def _tick(server_id=A):
    """The task the loop starts for one server."""

    async def drive():
        async with asyncio.timeout(5):
            await fp_tasks._drive_server(get_ctx(), server_id, 120.0, True)

    return asyncio.create_task(drive())


async def _tick_stopped_at(rig, call, server_id=A):
    """A tick stopped half way: at "start" it has only read the server from the database, at
    "speed" it is in the middle of the write."""
    rig.bmc.silence(HOSTS[server_id], call)
    tick = _tick(server_id)
    await _until(lambda: (HOSTS[server_id], call) in rig.bmc.waiting)
    return tick


@asynccontextmanager
async def _loop(rig):
    """The whole loop, as the app runs it."""
    task = asyncio.create_task(fp_tasks.fanpilot_loop())
    try:
        yield task
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)


def _left_behind(server_id=A) -> list[str]:
    """The names of the module's collections that still hold something about a server."""
    return [
        name for name, held in vars(fp_tasks).items()
        if isinstance(held, dict) and not name.startswith("__")
        and any(isinstance(k, str) and k.split("#")[0] == server_id for k in held)
    ]


BY_HAND = [({"mode": "auto"}, ["auto"]), ({"mode": "manual", "speed": 35}, ["manual", 35])]


# === A mode chosen by hand wins ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("body,writes", BY_HAND)
async def test_a_tick_that_has_not_written_yet_gives_up(rig, driven, body, writes):
    await rig.server(mode=driven)
    tick = await _tick_stopped_at(rig, "start")
    assert (await rig.mode(**body))["success"]
    rig.bmc.answer()
    await tick
    assert rig.writes() == writes
    assert fp_tasks.get_last_state(A)["mode"] == body["mode"] == rig.ws.status[-1]["mode"]


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("body,writes", BY_HAND)
async def test_a_choice_made_during_a_write_comes_after_it(rig, driven, body, writes):
    await rig.server(mode=driven)
    tick = await _tick_stopped_at(rig, "speed")
    choice = asyncio.create_task(rig.mode(**body))
    await _in_line(1)
    rig.bmc.answer()
    assert (await choice)["success"]
    await tick
    assert rig.writes() == ["manual", 60, *writes]
    row = await rig.row()
    assert (row["fanpilot_enabled"], row["fan_desired_mode"]) == (0, body["mode"])
    assert fp_tasks.get_last_state(A)["mode"] == body["mode"] == rig.ws.status[-1]["mode"]


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_a_choice_does_not_put_off_full_speed(rig, driven):
    """Someone who keeps asking must not keep a hot server from its 100%."""
    await rig.server(mode=driven)
    if driven == "groups":
        await _two_groups(rig)
    await rig.reading(90)
    tick = await _tick_stopped_at(rig, "mode")
    choice = asyncio.create_task(rig.mode(mode="auto"))
    await _in_line(1)
    rig.bmc.answer()
    assert (await choice)["success"]
    await tick
    assert rig.writes() == ["manual", 100, "auto"]


async def _two_groups(rig, disks=25) -> list[dict]:
    groups = [
        {"name": "CPU", "controls": [0, 1], "profile_id": await rig.profile()},
        {"name": "Disks", "controls": [2], "speed": disks},
    ]
    await fan_groups.save_groups(rig.db, A, HOSTS[A], "dell", groups)
    await rig.db.commit()
    return groups


async def test_new_groups_take_the_place_of_those_being_written(rig):
    await rig.server(mode="groups")
    groups = await _two_groups(rig)
    async with _loop(rig):
        rig.bmc.silence(HOSTS[A], "speeds")
        fp_tasks.wake_loop()
        await _until(lambda: rig.bmc.waiting)
        choice = asyncio.create_task(rig.mode(mode="groups", groups=[groups[0], {**groups[1], "speed": 40}]))
        await _in_line(1)
        rig.bmc.answer()
        assert (await choice)["success"]
        await _until(lambda: {0: 60, 1: 60, 2: 40} in rig.writes())
    assert rig.writes()[-1] == {0: 60, 1: 60, 2: 40}
    assert fp_tasks.get_last_state(A)["groups"][1] == {"name": "Disks", "speed_pct": 40}


async def test_a_refused_choice_does_not_leave_the_fans_half_way(rig):
    await rig.server(mode="groups")
    groups = await _two_groups(rig)
    async with _loop(rig):
        rig.bmc.silence(HOSTS[A], "speeds")
        fp_tasks.wake_loop()
        await _until(lambda: rig.bmc.waiting)
        choice = asyncio.create_task(rig.mode(mode="groups", groups=groups[:1]))
        await _in_line(1)
        rig.bmc.answer()
        assert not (await choice)["success"]
        await _until(lambda: {0: 60, 1: 60, 2: 25} in rig.writes())
    assert rig.bmc.speed[HOSTS[A]] == {0: 60, 1: 60, 2: 25}


async def test_a_tick_that_read_the_old_groups_does_not_use_them(rig, monkeypatch):
    """The choice comes after the tick has read the groups and before it writes."""
    await rig.server(mode="groups")
    groups = await _two_groups(rig)
    real, reads = fp_tasks._curve_target, []

    async def slow(*args):
        reads.append(1)
        if len(reads) == 1:
            assert (await rig.mode(mode="groups", groups=[groups[0], {**groups[1], "speed": 40}]))["success"]
        return await real(*args)

    monkeypatch.setattr(fp_tasks, "_curve_target", slow)
    await _tick()
    assert rig.writes() == []
    await _tick()
    assert rig.writes() == ["manual", {0: 60, 1: 60, 2: 40}]


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("trouble", ["offline", "stale", "missing", "implausible"])
@pytest.mark.parametrize("body,writes", BY_HAND)
async def test_the_fail_safe_of_an_old_tick_does_not_undo_the_choice(
    rig, driven, trouble, body, writes
):
    await rig.server(mode=driven)
    if trouble == "offline":
        await rig.db.execute("UPDATE servers SET is_online = 0")
        await rig.db.commit()
    elif trouble == "stale":
        await rig.reading(60, age=900)
    elif trouble == "missing":
        await rig.reading(None)
        long_ago = time.monotonic() - 900
        fp_tasks._source_last_seen.update({A: long_ago, f"{A}#0": long_ago})
    else:
        await rig.reading(0)
        for _ in range(fp_tasks.GARBAGE_DEBOUNCE_TICKS - 1):
            await _tick()
    # The choice is being written while the tick reads the server as it was before.
    rig.bmc.silence(HOSTS[A], "mode")
    choice = asyncio.create_task(rig.mode(**body))
    await _until(lambda: rig.bmc.waiting)
    tick = _tick()
    await _in_line(1)
    rig.bmc.answer()
    assert (await choice)["success"]
    await tick
    assert rig.writes() == writes and rig.ws.alerts == []
    assert (await rig.row())["fan_desired_mode"] == body["mode"]
    log = await rig.db.fetchall("SELECT result FROM command_log")
    assert [r["result"] for r in log] == ["success"]


async def test_the_fail_safe_of_the_old_profile_does_not_stop_the_new_one(rig):
    """The user answers a sensor that is gone by choosing a profile that follows another."""
    await rig.server()
    await rig.reading(60, age=900)
    tick = await _tick_stopped_at(rig, "start")
    other = await rig.profile()
    assert (await rig.mode(mode="fanpilot", profile_id=other))["success"]
    rig.bmc.answer()
    await tick
    row = await rig.row()
    assert (row["fanpilot_enabled"], row["fanpilot_profile_id"]) == (1, other)
    assert rig.writes() == []


async def test_a_tick_that_was_overtaken_says_nothing_about_the_heat(rig, monkeypatch):
    """Its message would be about fans held at 100%, on a server that is on automatic by now."""
    said = []
    monkeypatch.setattr(fp_tasks.notifier, "fan_limit", lambda *args: said.append(args))
    await rig.server()
    await rig.reading(90)
    await rig.db.execute("UPDATE fan_profiles SET curve_points = '[]'")
    tick = await _tick_stopped_at(rig, "start")
    assert (await rig.mode(mode="auto"))["success"]
    rig.bmc.answer()
    await tick
    assert said == [] and rig.ws.alerts == [] and rig.writes() == ["auto"]


# === A BMC that does not answer only delays itself ===


async def _was_running(rig, seconds_ago=0) -> None:
    then = datetime.utcnow() - timedelta(seconds=seconds_ago)
    await rig.db.set_config("fanpilot.last_alive_at", then.isoformat())


async def test_a_silent_bmc_does_not_delay_the_tick_of_another(rig):
    await rig.server(A)
    await rig.server(B)
    rig.bmc.silence(HOSTS[A], "speed")
    async with _loop(rig):
        for temp, speed in ((60, 60), (70, 80), (80, 100)):
            await rig.reading(temp, server_id=B)
            fp_tasks.wake_loop()
            await _until(lambda: rig.writes(B)[-1:] == [speed])
        assert rig.writes(A) == ["manual"]
        # One tick at a time also for the silent one, however often the loop was woken.
        assert fp_tasks.fan_lock(A).locked()


async def test_a_silent_bmc_does_not_delay_the_start_of_the_others(rig, monkeypatch):
    """At startup a fixed speed comes back and a curve starts, next to a BMC that is not there."""
    monkeypatch.setattr(fp_tasks, "_RESUME_SECONDS", 0.05)
    await rig.server(A, mode="manual", speed=40)
    await rig.server(B, mode="manual", speed=45)
    await rig.server(C)
    await _was_running(rig)
    rig.bmc.silence(HOSTS[A], "mode")
    async with _loop(rig):
        await _until(lambda: rig.writes(B) == ["manual", 45])
        await _until(lambda: rig.writes(C) == ["manual", 60])
        rig.bmc.answer()
        await _until(lambda: rig.writes(A) == ["manual", 40])


async def test_an_interrupted_recognition_does_not_delay_the_start_of_the_others(
    rig, monkeypatch
):
    monkeypatch.setattr(fp_tasks, "_RESUME_SECONDS", 0.05)
    await rig.server(A, mode="manual", speed=40)
    await rig.server(B, mode="manual", speed=45)
    await fan_groups.mark_probing(rig.db, A, True)
    await _was_running(rig)
    rig.bmc.silence(HOSTS[A], "mode")
    async with _loop(rig):
        await _until(lambda: rig.writes(B) == ["manual", 45])
        # Meanwhile the user decides about the first one.
        choice = asyncio.create_task(rig.mode(mode="manual", speed=70))
        await _in_line(2)  # after the speed it had before
        rig.bmc.answer()
        assert (await choice)["success"]
        await _until(lambda: not fp_tasks.fan_lock(A).locked())
        assert rig.writes(A)[-2:] == ["manual", 70]


async def test_what_is_still_starting_ends_with_the_loop(rig, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RESUME_SECONDS", 0.05)
    await rig.server(A, mode="manual", speed=40)
    await _was_running(rig)
    rig.bmc.silence(HOSTS[A], "mode")
    async with _loop(rig):
        await _until(lambda: rig.bmc.waiting)
        await asyncio.sleep(0.1)
    assert not rig.bmc.waiting and rig.writes(A) == []


async def test_a_silent_bmc_does_not_keep_the_others_waiting_at_shutdown(rig):
    await rig.server(A)
    await rig.server(B, mode="groups")
    rig.bmc.silence(HOSTS[A], "mode")
    shutdown = asyncio.create_task(fp_tasks.fanpilot_shutdown())
    await _until(lambda: rig.writes(B) == ["auto"])
    assert not shutdown.done()
    rig.bmc.answer()
    await shutdown
    assert rig.writes(A) == ["auto"]


async def test_a_recognition_that_does_not_end_does_not_keep_the_others_waiting(rig):
    await rig.server(A, mode="auto")
    await rig.server(B)
    rig.bmc.silence(HOSTS[A], "speed")
    fp_tasks.start_detection(await rig.row(A))
    await _until(lambda: rig.bmc.waiting)
    shutdown = asyncio.create_task(fp_tasks.fanpilot_shutdown())
    await _until(lambda: rig.writes(B) == ["auto"])
    rig.bmc.answer()
    await shutdown
    assert rig.writes(A)[-1] == "auto"


# === While the fans are being recognised ===


async def test_the_loop_leaves_a_server_being_recognised_alone(rig):
    await rig.server()
    before = await _tick_stopped_at(rig, "start")  # a tick that began before the recognition
    row = await rig.row()
    fp_tasks.start_detection(row)
    rig.bmc.answer()
    rig.bmc.silence(HOSTS[A], "speeds")
    await before
    await _until(lambda: rig.bmc.waiting)
    assert fp_tasks.fan_lock(A).locked()
    during = list(rig.writes())
    assert during == ["manual", fan_groups.BASE_PCT]
    await _tick()
    await rig.db.execute("UPDATE servers SET is_online = 0")
    await _tick()  # not even the fail-safe
    assert rig.writes() == during and (await rig.row())["fanpilot_enabled"] == 1
    assert (await rig.mode(mode="manual", speed=35))["success"] is False


async def test_a_recognition_waits_for_the_write_under_way(rig):
    await rig.server()
    tick = await _tick_stopped_at(rig, "speed")
    fp_tasks.start_detection(await rig.row())
    await _in_line(1)
    assert rig.writes() == ["manual"]
    rig.bmc.answer()
    await tick
    await _until(lambda: not fp_tasks._detections)
    assert rig.writes()[:4] == ["manual", 60, "manual", fan_groups.BASE_PCT]
    assert rig.writes()[-1] == "auto"


async def test_a_mode_chosen_just_before_a_recognition_is_the_one_that_comes_back(rig):
    await rig.server(mode="manual", speed=45)
    old = await rig.row()
    assert (await rig.mode(mode="manual", speed=70))["success"]
    fp_tasks.start_detection(old)
    await _until(lambda: not fp_tasks._detections)
    assert rig.writes()[-3:] == ["auto", "manual", 70]


async def test_a_recognition_still_going_when_the_module_stops_gives_the_fans_back(
    rig, monkeypatch
):
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "speeds")
    fp_tasks.start_detection(await rig.row())
    await _until(lambda: rig.bmc.waiting)
    wait = asyncio.wait
    monkeypatch.setattr(
        fp_tasks.asyncio, "wait", lambda tasks, timeout=None: wait(tasks, timeout=0.05)
    )
    await fp_tasks.fanpilot_shutdown()
    rig.bmc.answer()
    await asyncio.gather(*fp_tasks._detection_tasks)
    assert rig.writes()[-1] == "auto"


# === A server that leaves gets its fans back ===

LEAVING = {
    "removed": ("DELETE", None),
    "other address": ("PUT", {"host": ELSEWHERE, "username": "u", "password": "p"}),
    "other vendor": ("PUT", {"vendor": "supermicro"}),
}


async def _leave(rig, how, server_id=A) -> dict:
    method, body = LEAVING[how]
    async with asyncio.timeout(5):
        return (await rig.http.request(method, f"/api/servers/{server_id}", json=body)).json()


@pytest.mark.parametrize("how", LEAVING)
@pytest.mark.parametrize("mode,speed", [("fanpilot", None), ("groups", None), ("manual", 30)])
async def test_the_fans_go_back_to_the_old_machine(rig, how, mode, speed):
    await rig.server(mode=mode, speed=speed)
    assert (await _leave(rig, how))["success"]
    assert rig.writes() == ["auto"] and rig.writes(ELSEWHERE) == []
    if how != "removed":
        row = await rig.row()
        assert row["fan_desired_mode"] == ("auto" if mode == "manual" else mode)
        assert fp_tasks.get_last_state(A)["mode"] == "auto"


@pytest.mark.parametrize("how", LEAVING)
async def test_the_write_under_way_does_not_come_after_it(rig, how):
    await rig.server()
    tick = await _tick_stopped_at(rig, "speed")
    leaving = asyncio.create_task(_leave(rig, how))
    await _in_line(1)
    rig.bmc.answer()
    assert (await leaving)["success"]
    await tick
    assert rig.writes() == ["manual", 60, "auto"]


@pytest.mark.parametrize("how", LEAVING)
@pytest.mark.parametrize("busy", [False, True])
async def test_a_bmc_that_does_not_answer_cannot_hold_up_the_change(rig, how, busy, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.1)
    await rig.server()
    if busy:
        tick = await _tick_stopped_at(rig, "speed")  # the lock itself is not to be had
    rig.bmc.silence(HOSTS[A], "mode")
    async with asyncio.timeout(2):
        assert (await _leave(rig, how))["success"]
    row = await rig.row()
    assert row is None if how == "removed" else row["host"] == ELSEWHERE or row["vendor"] != "dell"
    rig.bmc.answer()
    await asyncio.gather(*fp_tasks._releases)
    if busy:
        await tick
    assert not fp_tasks.fan_lock(A).locked()


@pytest.mark.parametrize("how", LEAVING)
async def test_a_server_on_auto_is_not_touched(rig, how):
    await rig.server(mode="auto")
    assert (await _leave(rig, how))["success"]
    assert rig.bmc.writes == {}


@pytest.mark.parametrize("stored,body", [
    ("dell", {"host": HOSTS[A], "vendor": "dell", "name": "New"}),
    ("dell", {"host": None, "vendor": None, "name": "New"}),
    ("dell", {"host": None}),
    (None, {"vendor": "dell", "name": "New"}),  # no vendor stored has always meant Dell
])
async def test_a_server_that_stays_the_same_machine_is_not_touched(rig, stored, body):
    await rig.server(mode="manual", speed=30, vendor=stored)
    assert (await rig.http.put(f"/api/servers/{A}", json=body)).status_code == 200
    assert rig.bmc.writes == {}
    row = await rig.row()
    assert (row["host"], row["fan_desired_mode"], row["fan_desired_speed"]) == (
        HOSTS[A], "manual", 30)


@pytest.mark.parametrize("how", LEAVING)
async def test_a_speed_being_set_by_hand_when_the_server_leaves(rig, how):
    """The server was on automatic: only the write under way says there is something to undo."""
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "speed")
    choice = asyncio.create_task(rig.mode(mode="manual", speed=20))
    await _until(lambda: rig.bmc.waiting)
    leaving = asyncio.create_task(_leave(rig, how))
    await _in_line(1)
    rig.bmc.answer()
    await asyncio.gather(choice, leaving, return_exceptions=True)
    assert rig.writes()[-1] == "auto"
    assert how == "removed" or (await rig.row())["fan_desired_mode"] == "auto"


@pytest.mark.parametrize("how", ["removed", "other address"])
async def test_a_choice_made_for_the_old_machine_is_refused_afterwards(rig, how):
    """It waits for a write of the loop; when its turn comes the server is not that one any more."""
    await rig.server()
    tick = await _tick_stopped_at(rig, "speed")
    choice = asyncio.create_task(rig.mode(mode="manual", speed=20))
    await _in_line(1)
    leaving = asyncio.create_task(_leave(rig, how))
    await _in_line(2)
    rig.bmc.answer()
    assert (await choice)["success"] is False
    await asyncio.gather(tick, leaving)
    assert rig.writes() == ["manual", 60, "auto"] and rig.writes(ELSEWHERE) == []


@pytest.mark.parametrize("outlasted", [False, True])
async def test_a_server_removed_while_its_fans_are_recognised(rig, monkeypatch, outlasted):
    """``outlasted``: the BMC is so slow that the recognition ends after the server is forgotten."""
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05 if outlasted else 5.0)
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "speeds")
    fp_tasks.start_detection(await rig.row())
    await _until(lambda: rig.bmc.waiting)
    leaving = asyncio.create_task(_leave(rig, "removed"))
    await (asyncio.wait({leaving}) if outlasted else _in_line(1))
    rig.bmc.answer()
    assert (await leaving)["success"]
    await _until(lambda: not fp_tasks._detection_tasks)
    assert rig.writes()[-1] == "auto"
    assert rig.ws.alerts == []  # the fans did go back
    assert _left_behind() == []


async def test_a_recognition_that_outlasts_the_change_does_not_set_the_old_speed_again(
    rig, monkeypatch
):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    await rig.server(mode="manual", speed=30)
    rig.bmc.silence(HOSTS[A], "speeds")
    fp_tasks.start_detection(await rig.row())
    await _until(lambda: rig.bmc.waiting)
    assert (await _leave(rig, "other address"))["success"]
    rig.bmc.answer()
    await _until(lambda: not fp_tasks._detection_tasks)
    assert rig.writes()[-1] == "auto" and rig.writes(ELSEWHERE) == []


# === Curves and limits that cannot be used ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("curve", [None, "[]", "not json", '[{"temp": 40, "speed": 1e400}]',
                                   '[{"temp": 40, "speed": 1%s}]' % ("0" * 400),
                                   '[{"temp": 1%s, "speed": 20}]' % ("0" * 5000)],
                         ids=["gone", "empty", "text", "1e400", "huge", "too long to read"])
async def test_a_profile_that_cannot_be_used_means_full_speed_and_one_notice(rig, driven, curve):
    """None: the profile is not there any more."""
    await rig.server(mode=driven)
    if curve is None:
        await rig.db.execute("DELETE FROM fan_profiles")
    else:
        await rig.db.execute("UPDATE fan_profiles SET curve_points = ?", (curve,))
    await rig.db.commit()
    await _tick()
    await _tick()
    assert rig.writes() == ["manual", 100, "manual", 100]
    assert len(rig.ws.alerts) == 1
    log = await rig.db.fetchall("SELECT 1 FROM command_log WHERE result = 'held_at_100'")
    assert len(log) == 1


@pytest.mark.parametrize("points", [
    [(40, -1e308), (80, 1e308)], [(-1e308, 20), (1e308, 30)], [(40, 1e308), (80, 1e308)],
])
def test_a_curve_of_enormous_numbers_still_gives_a_percentage(points):
    curve = [{"temp": t, "speed": s} for t, s in points]
    assert 0 <= interpolate_curve(curve, 60) <= 100


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_a_stored_limit_no_temperature_reaches_is_brought_down(rig, driven):
    await rig.server(mode=driven)
    await rig.db.execute("UPDATE fan_profiles SET safety_threshold = 9999, curve_points = ?",
                         ('[{"temp": 40, "speed": 20}]',))
    await rig.reading(104)
    await _tick()
    assert rig.writes()[-1] == 20
    await rig.reading(105)
    await _tick()
    assert rig.writes()[-1] == 100


async def test_a_stored_limit_of_a_group_is_brought_down_too(rig):
    await rig.server(mode="groups")
    pid = await rig.profile('[{"temp": 40, "speed": 20}]')
    await fan_groups.save_groups(rig.db, A, HOSTS[A], "dell", [
        {"name": "All", "controls": [], "profile_id": pid, "safety_threshold": 9999},
    ])
    await rig.reading(105)
    await _tick()
    assert rig.writes()[-1] == 100


GOOD = '[{"temp": 40, "speed": 20}]'
HUGE = "1" + "0" * 400


@pytest.mark.parametrize("fields", [
    f'"curve_points": {GOOD}, "safety_threshold": 105.5',
    f'"curve_points": {GOOD}, "safety_threshold": 1e400',
    f'"curve_points": {GOOD}, "safety_threshold": {HUGE}',
    f'"curve_points": {GOOD}, "hysteresis": NaN',
    f'"curve_points": [{{"temp": 40, "speed": {HUGE}}}]',
    '"curve_points": [{"temp": 1e400, "speed": 20}]',
    f'"curve_points": [{{"temp": 40, "speed": 1{"0" * 5000}}}]',
], ids=["limit", "limit 1e400", "limit huge", "NaN", "speed huge", "temp 1e400", "too long"])
async def test_the_api_refuses_a_profile_the_loop_could_not_use(rig, fields):
    await rig.server()
    before = await rig.db.fetchall("SELECT * FROM fan_profiles")
    for method, path in (("POST", "/profiles"), ("PUT", f"/profiles/{before[0]['id']}")):
        answer = await rig.http.request(
            method, API + path, content=f'{{"name": "Bad", {fields}}}',
            headers={"content-type": "application/json"},
        )
        assert answer.status_code in (400, 422), answer.text
    assert await rig.db.fetchall("SELECT * FROM fan_profiles") == before


async def test_the_highest_limit_the_api_accepts(rig):
    body = {"name": "Top", "curve_points": json.loads(GOOD), "safety_threshold": 105}
    assert (await rig.http.post(f"{API}/profiles", json=body)).json()["success"]


@pytest.mark.parametrize("limit", ["105.5", "1e400", HUGE, "NaN"],
                         ids=["105.5", "1e400", "huge", "NaN"])
async def test_the_api_refuses_such_a_limit_in_a_group(rig, limit):
    await rig.server(mode="auto")
    group = f'{{"name": "All", "controls": [], "profile_id": 1, "safety_threshold": {limit}}}'
    answer = await rig.http.post(
        f"{API}/{A}/mode", content=f'{{"mode": "groups", "groups": [{group}]}}',
        headers={"content-type": "application/json"},
    )
    assert answer.status_code == 422
    assert (await rig.row())["fan_desired_mode"] == "auto"


@pytest.mark.parametrize("speed", ["-1", "101", HUGE, '"fast"'], ids=["-1", "101", "huge", "text"])
@pytest.mark.parametrize("body", ['{"mode": "manual", "speed": %s}',
                                  '{"mode": "manual", "manual_speed": %s}',
                                  '{"mode": "groups", "groups": '
                                  '[{"name": "All", "controls": [], "speed": %s}]}'],
                         ids=["speed", "manual_speed", "group"])
async def test_a_speed_that_is_not_a_percentage_is_refused(rig, body, speed):
    await rig.server(mode="auto")
    answer = await rig.http.post(
        f"{API}/{A}/mode", content=body % speed, headers={"content-type": "application/json"}
    )
    assert answer.status_code == 422
    assert rig.bmc.writes == {} and (await rig.row())["fan_desired_mode"] == "auto"


async def test_a_profile_number_the_database_cannot_hold_is_refused(rig):
    await rig.server(mode="auto")
    json_type = {"content-type": "application/json"}
    for body in ('{"mode": "fanpilot", "profile_id": %s}',
                 '{"mode": "groups", "groups": [{"name": "All", "controls": [], "profile_id": %s}]}'):
        answer = await rig.http.post(f"{API}/{A}/mode", content=body % 2**63, headers=json_type)
        assert answer.status_code == 422
    for method in ("GET", "PUT", "DELETE"):
        answer = await rig.http.request(method, f"{API}/profiles/{2**63}", content="{}",
                                        headers=json_type)
        assert answer.status_code == 422
    assert (await rig.http.get(f"{API}/profiles/{2**63 - 1}")).status_code != 500


@pytest.mark.parametrize("price", ["1e400", "NaN", "-Infinity"])
async def test_a_price_that_is_no_number_does_not_hide_the_servers(rig, price):
    await rig.server()
    answer = await rig.http.put(f"/api/servers/{A}", content=f'{{"cost_per_kwh": {price}}}',
                                headers={"content-type": "application/json"})
    assert answer.status_code == 422
    assert [s["id"] for s in (await rig.http.get("/api/servers")).json()["servers"]] == [A]


@pytest.mark.parametrize("speed", [0, 100])
async def test_the_ends_of_the_scale_are_percentages(rig, speed):
    await rig.server(mode="auto")
    assert (await rig.mode(mode="manual", speed=speed))["success"]
    assert rig.writes() == ["manual", speed]


# === Settings written by earlier versions ===


@pytest.mark.parametrize("threshold,gap,writes", [
    ("7200.0", 5000, ["manual", 40]),  # with the default of 3600 this would be too long ago
    ("7200.0", 8000, ["manual", 80]),
    ("600.0", 1000, ["manual", 80]),
    ("what", 5000, ["manual", 80]),
    ("inf", 1000, ["manual", 40]),
])
async def test_settings_stored_with_a_decimal_point(rig, threshold, gap, writes):
    await rig.server(mode="manual", speed=40)
    await rig.db.set_config("fanpilot.resume_threshold_seconds", threshold)
    await rig.db.set_config("fanpilot.failsafe_speed", "80.0")
    await rig.db.set_config(
        "fanpilot.last_alive_at", (datetime.utcnow() - timedelta(seconds=gap)).isoformat()
    )
    await fp_tasks._startup_state_resume(get_ctx())
    assert rig.writes() == writes


@pytest.mark.parametrize("stored,speed", [("80.0", 80), ("80", 80), ("250.0", 100), ("-5.0", 0),
                                          ("nan", 100), ("1e999", 100), ("", 100)])
def test_the_stored_fail_safe_speed(stored, speed):
    assert fp_tasks._resolve_failsafe("fixed", stored) == ("fixed", speed)


# === Nothing is left of a server ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("readback", [True, False])
async def test_nothing_is_left_of_a_server_removed_during_a_tick(rig, driven, readback):
    await rig.server(mode=driven)
    await _tick()
    if readback:
        fp_tasks._pending_readback[A] = {
            "target": 1, "prev_target": 1, "baseline_rpm": None, "at": datetime.now(timezone.utc),
        }
    tick = await _tick_stopped_at(rig, "start")
    # Only the last write knows the BMC is still there: the tick goes on after the removal.
    assert (await _leave(rig, "removed"))["success"]
    rig.bmc.answer()
    await tick
    assert _left_behind() == []


@pytest.mark.parametrize("mode", ["fanpilot", "groups", "manual", "auto"])
async def test_nothing_is_left_after_the_shutdown(rig, mode):
    """Also when there was no server to give back: a restart begins with new locks."""
    await rig.server(mode=mode, speed=30 if mode == "manual" else None)
    await _tick()
    fp_tasks.fan_lock(A)
    fp_tasks._detection_error[A] = "stopped"
    assert _left_behind()
    await fp_tasks.fanpilot_shutdown()
    assert _left_behind() == [] and fp_tasks._wake_event is None


# === The lock is always given up ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_a_refused_write_reaches_the_fail_safe_without_a_deadlock(rig, driven):
    """The fail-safe runs with the lock already held by the write that was refused."""
    await rig.server(mode=driven)
    rig.bmc.refuses.add(HOSTS[A])
    await _tick()
    assert (await rig.row())["fanpilot_enabled"] == 0
    assert not fp_tasks.fan_lock(A).locked()


async def test_a_refused_resume_reaches_the_fail_safe_without_a_deadlock(rig):
    await rig.server(mode="manual", speed=40)
    await _was_running(rig)
    rig.bmc.refuses.add(HOSTS[A])
    async with asyncio.timeout(3):
        await fp_tasks._startup_state_resume(get_ctx())
    assert rig.ws.alerts and not fp_tasks.fan_lock(A).locked()


@pytest.mark.parametrize("call", ["mode", "speed"])
async def test_a_tick_cancelled_while_writing_gives_up_the_lock(rig, call):
    await rig.server()
    tick = await _tick_stopped_at(rig, call)
    tick.cancel()
    await asyncio.gather(tick, return_exceptions=True)
    rig.bmc.answer()
    assert (await rig.mode(mode="manual", speed=35))["success"]
    assert rig.writes()[-2:] == ["manual", 35]


async def test_a_tick_cancelled_while_waiting_does_not_take_the_turn_of_the_next(rig):
    await rig.server()
    rig.bmc.silence(HOSTS[A], "mode")
    first = asyncio.create_task(rig.mode(mode="manual", speed=35))
    await _until(lambda: rig.bmc.waiting)
    tick = _tick()
    await _in_line(1)
    last = asyncio.create_task(rig.mode(mode="manual", speed=50))
    await _in_line(2)
    tick.cancel()
    await asyncio.gather(tick, return_exceptions=True)
    rig.bmc.answer()
    assert (await first)["success"] and (await last)["success"]
    assert rig.writes() == ["manual", 35, "manual", 50]


# === A fail-safe that does not reach the BMC ===


async def _goes_offline(rig, server_id=A) -> None:
    await rig.db.execute("UPDATE servers SET is_online = 0 WHERE id = ?", (server_id,))
    await rig.db.commit()


def _at_rest() -> bool:
    """The loop waits for the next round, and no server is still being driven."""
    wake = fp_tasks._wake_event
    return bool(wake and not wake.is_set() and wake._waiters) and not any(
        task.get_coro().__qualname__ == "ServerPolls._run" for task in asyncio.all_tasks()
    )


async def _ticks(rig, count=3) -> None:
    """Let the running loop go round this many times, however slow the computer is."""
    for _ in range(count):
        fp_tasks.wake_loop()
        await asyncio.sleep(0.05)
        await _until(_at_rest)


async def test_the_fail_safe_waits_for_its_turn_with_the_bmc(rig, monkeypatch):
    """A read of all the sensors holds a Dell for 16 s: more than the fail-safe used to wait."""
    wait_for = asyncio.wait_for
    monkeypatch.setattr(asyncio, "wait_for", lambda what, timeout: wait_for(what, timeout / 100))
    await rig.server()
    await rig.reading(60, age=900)
    tick = await _tick_stopped_at(rig, "mode")
    await asyncio.sleep(0.15)
    rig.bmc.answer()
    await tick
    assert rig.writes() == ["manual", 100] and await rig.log() == ["failsafe_fixed_100"]


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
@pytest.mark.parametrize("trouble", ["gone", "refuses"])
async def test_a_fail_safe_the_bmc_did_not_take_is_tried_until_it_does(
    rig, driven, trouble, monkeypatch
):
    said = []
    monkeypatch.setattr(fp_tasks.notifier, "fans_stopped", lambda *args: said.append(args[1:]))
    await rig.server(mode=driven)
    async with _loop(rig):
        await _until(lambda: rig.writes() == ["manual", 60])
        await _until(lambda: fp_tasks.get_last_state(A)["speed_pct"] == 60)
        getattr(rig.bmc, trouble).add(HOSTS[A])
        await _goes_offline(rig)
        await _ticks(rig)
        # Nobody drives the fans any more, and they are still at the speed the BMC accepted.
        assert await rig.status() == {"enabled": False, "mode": "manual", "current_speed_pct": 60}
        assert len(said) == 1 and said[0][:2] == ("offline_transition", "none")
        failed = [r for r in await rig.log() if r.startswith("failsafe")]
        assert failed == ["failsafe_rejected" if trouble == "refuses" else "failsafe_not_applied"]

        getattr(rig.bmc, trouble).clear()
        await _ticks(rig)
        assert rig.writes() == ["manual", 60, "manual", 100]
        assert await rig.status() == {"enabled": False, "mode": "manual", "current_speed_pct": 100}
        assert (await rig.log())[-1] == "failsafe_fixed_100"
        assert said[1:] == [("offline_transition", "fixed", 100)]
        assert (await rig.row())["fan_desired_mode"] == "auto"


async def test_a_fail_safe_to_the_bmc_itself_is_tried_again_too(rig):
    await rig.db.set_config("fanpilot.failsafe_mode", "bmc_auto")
    await rig.server()
    rig.bmc.gone.add(HOSTS[A])
    await _goes_offline(rig)
    async with _loop(rig):
        await _until(lambda: fp_tasks.get_last_state(A)["mode"] == "manual")
        rig.bmc.gone.clear()
        await _ticks(rig)
    assert rig.writes() == ["auto"] and fp_tasks.get_last_state(A)["mode"] == "auto"


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_a_restart_does_not_forget_a_fail_safe_the_bmc_did_not_take(rig, driven):
    await rig.server(mode=driven)
    await rig.db.execute("UPDATE servers SET fanpilot_enabled = 0")
    await _was_running(rig)
    fp_tasks.forget_server(A)
    rig.bmc.gone.add(HOSTS[A])
    async with _loop(rig):
        await _ticks(rig)
        assert await rig.status() == {"enabled": False, "mode": "manual", "current_speed_pct": None}
        rig.bmc.gone.clear()
        await _ticks(rig)
        assert rig.writes() == ["manual", 100]
        assert (await rig.row())["fan_desired_mode"] == "auto"


async def test_a_fixed_speed_that_does_not_come_back_at_startup_ends_in_the_fail_safe(rig):
    await rig.server(mode="manual", speed=40)
    await _was_running(rig)
    rig.bmc.refuses.add(HOSTS[A])
    async with _loop(rig):
        await _until(lambda: rig.ws.alerts)
        rig.bmc.refuses.clear()
        await _ticks(rig)
        assert rig.writes() == ["manual", 100]
        row = await rig.row()
        assert (row["fan_desired_mode"], row["fan_desired_speed"]) == ("manual", 40)


@pytest.mark.parametrize("body,writes", [*BY_HAND, ({"mode": "fanpilot"}, ["manual", 60])])
async def test_a_choice_takes_the_place_of_a_fail_safe_the_bmc_did_not_take(rig, body, writes):
    await rig.server()
    await _goes_offline(rig)
    rig.bmc.gone.add(HOSTS[A])
    await _tick()
    await rig.db.execute("UPDATE servers SET is_online = 1")
    if body["mode"] == "fanpilot":
        body = {**body, "profile_id": await rig.profile()}
    assert (await rig.mode(**body))["success"] is (body["mode"] == "fanpilot")
    rig.bmc.gone.clear()
    assert (await rig.mode(**body))["success"]
    async with _loop(rig):
        await _ticks(rig)
    assert rig.writes()[:2] == writes and 100 not in rig.writes()


@pytest.mark.parametrize("how", ["other address", "other vendor"])
async def test_the_fail_safe_of_the_old_machine_is_not_for_the_new_one(rig, how):
    await rig.server()
    await _goes_offline(rig)
    rig.bmc.gone.add(HOSTS[A])
    await _tick()
    rig.bmc.gone.clear()
    assert (await _leave(rig, how))["success"]
    fp_tasks._releases.clear()
    async with _loop(rig):
        await _ticks(rig)
    assert rig.writes() == ["auto"] and rig.writes(ELSEWHERE) == []
    assert (await rig.row())["fan_desired_mode"] == "auto"


async def test_a_try_during_an_address_change_says_nothing_about_the_new_machine(rig):
    await rig.server()
    await _goes_offline(rig)
    rig.bmc.gone.add(HOSTS[A])
    await _tick()
    # The address is saved a moment before the fans are given back.
    await rig.db.execute("UPDATE servers SET host = ? WHERE id = ?", (ELSEWHERE, A))
    await rig.db.commit()
    rig.bmc.gone.clear()
    await _tick()
    assert rig.writes() == rig.writes(ELSEWHERE) == []
    assert (await rig.status())["current_speed_pct"] is None


async def test_a_server_that_is_only_monitored_is_not_tried_again(rig):
    await rig.server(vendor="hpe")
    await _goes_offline(rig)
    await _tick()
    assert (await rig.row())["fanpilot_enabled"] == 0
    assert (await rig.status())["mode"] == "auto"
    await rig.db.execute("UPDATE servers SET vendor = 'dell'")
    async with _loop(rig):
        await _ticks(rig)
    assert rig.writes() == []


@pytest.mark.parametrize("answers", [True, False])
async def test_a_fail_safe_the_bmc_did_not_take_ends_with_the_app(rig, answers, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_SHUTDOWN_SECONDS", 5.0 if answers else 0.05)
    await rig.server()
    await _goes_offline(rig)
    rig.bmc.gone.add(HOSTS[A])
    await _tick()
    if answers:
        rig.bmc.gone.clear()
    await fp_tasks.fanpilot_shutdown()
    assert rig.writes() == (["auto"] if answers else []) and _left_behind() == []


# === Fans that do not go back at once ===


@pytest.mark.parametrize("how", LEAVING)
@pytest.mark.parametrize("trouble", ["silent", "gone", "busy with a write"])
async def test_a_server_that_left_gets_its_fans_back_later(rig, how, trouble, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    await rig.server()
    tick = None
    if trouble == "busy with a write":
        tick = await _tick_stopped_at(rig, "speed")
    elif trouble == "silent":
        rig.bmc.silence(HOSTS[A], "mode")
    else:
        rig.bmc.gone.add(HOSTS[A])
    assert (await _leave(rig, how))["success"]
    await asyncio.sleep(0.05)
    assert "auto" not in rig.writes()
    rig.bmc.answer()
    rig.bmc.gone.clear()
    await _until(lambda: rig.writes()[-1:] == ["auto"])
    await asyncio.gather(*fp_tasks._releases, *filter(None, [tick]))
    assert rig.writes()[-1] == "auto" and rig.writes(ELSEWHERE) == []
    assert how != "removed" or _left_behind() == []


async def test_a_write_is_not_tried_again_on_a_server_that_was_removed(rig):
    await rig.server()
    rig.bmc.gone.add(HOSTS[A])
    fp_tasks._RETRY_SECONDS = 0.1  # undone by the fixture
    tick = _tick()
    await asyncio.sleep(0.05)  # the first try has failed
    leaving = asyncio.create_task(_leave(rig, "removed"))
    await _until(lambda: getattr(fp_tasks, "_releases", True))
    rig.bmc.gone.clear()
    assert (await leaving)["success"]
    await tick
    assert rig.writes() == ["auto"] and _left_behind() == []


async def test_a_later_try_does_not_cut_a_choice_in_half(rig):
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "speed")
    choice = asyncio.create_task(rig.mode(mode="manual", speed=40))
    await _until(lambda: rig.bmc.waiting)
    again = asyncio.create_task(fp_tasks._release_once(get_ctx(), await rig.row()))
    await asyncio.sleep(0.05)
    rig.bmc.answer()
    assert (await choice)["success"] and (await again).ok
    assert rig.writes() == ["manual", 40]


async def test_the_old_machine_does_not_keep_the_new_one_waiting(rig, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    await rig.server(mode="manual", speed=30)
    rig.bmc.silence(HOSTS[A], "mode")
    assert (await _leave(rig, "other address"))["success"]
    assert (await rig.row())["fan_desired_mode"] == "auto"
    assert (await rig.mode(mode="manual", speed=20))["success"]
    assert rig.writes(ELSEWHERE) == ["manual", 20]
    rig.bmc.answer()
    await asyncio.gather(*fp_tasks._releases)
    assert rig.writes() == ["auto"]
    assert (await rig.row())["fan_desired_speed"] == 20
    assert fp_tasks.get_last_state(A) == {"mode": "manual", "speed_pct": 20}


@pytest.mark.parametrize("back", ["same server", "added again"])
async def test_a_machine_that_comes_back_keeps_what_is_chosen_for_it(rig, back, monkeypatch):
    """Its fans were still being given back when the change was undone."""
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    await rig.server(mode="manual", speed=30)
    rig.bmc.gone.add(HOSTS[A])
    assert (await _leave(rig, "other address" if back == "same server" else "removed"))["success"]
    if back == "same server":
        body = {"host": HOSTS[A], "username": "u", "password": "p"}
        assert (await rig.http.put(f"/api/servers/{A}", json=body)).json()["success"]
        server_id = A
    else:
        body = {"name": "S", "host": HOSTS[A], "username": "u", "password": "p"}
        server_id = (await rig.http.post("/api/servers", json=body)).json()["server_id"]
    rig.bmc.gone.clear()
    assert (await rig.mode(server_id, mode="manual", speed=45))["success"]
    await asyncio.gather(*fp_tasks._releases)
    assert rig.writes()[-2:] == ["manual", 45]
    fp_tasks.forget_server(server_id)


@pytest.mark.parametrize("answers", [True, False])
async def test_the_app_does_not_stop_before_the_fans_are_back(rig, answers, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    monkeypatch.setattr(fp_tasks, "_SHUTDOWN_SECONDS", 5.0 if answers else 0.1, raising=False)
    await rig.server()
    rig.bmc.silence(HOSTS[A], "mode")
    assert (await _leave(rig, "removed"))["success"]
    shutdown = asyncio.create_task(fp_tasks.fanpilot_shutdown())
    if answers:
        await asyncio.sleep(0.05)
        rig.bmc.answer()
    async with asyncio.timeout(2):
        await shutdown
    assert rig.writes() == (["auto"] if answers else [])
    assert not fp_tasks._releases and _left_behind() == []


async def test_the_shutdown_tries_again_and_says_what_happened(rig, monkeypatch, caplog):
    """The first BMC stays silent, the second one is busy for a moment, the third one refuses."""
    monkeypatch.setattr(fp_tasks, "_SHUTDOWN_SECONDS", 0.3, raising=False)
    for server_id in HOSTS:
        await rig.server(server_id)
    rig.bmc.gone.update((HOSTS[A], HOSTS[B]))
    rig.bmc.refuses.add(HOSTS[C])
    with caplog.at_level("INFO"):
        shutdown = asyncio.create_task(fp_tasks.fanpilot_shutdown())
        await asyncio.sleep(0.05)
        rig.bmc.gone.discard(HOSTS[B])
        await shutdown
    assert rig.bmc.writes == {HOSTS[B]: ["auto"]}
    said = [r.getMessage() for r in caplog.records]
    assert [m.split()[5] for m in said if m.startswith("Restored auto")] == [B]
    assert sorted(m.split()[6] for m in said if "NOT restored" in m) == [f"{A}:", f"{C}:"]


async def test_the_shutdown_does_not_ask_a_server_that_is_only_monitored(rig, caplog):
    await rig.server(vendor="hpe")
    with caplog.at_level("INFO"):
        await fp_tasks.fanpilot_shutdown()
    assert not [r for r in caplog.records if A in r.getMessage()]


async def test_a_refusal_is_final_for_a_server_that_left(rig, monkeypatch, caplog):
    await rig.server()
    rig.bmc.refuses.add(HOSTS[A])
    assert (await _leave(rig, "removed"))["success"]
    assert not fp_tasks._releases and "not given back to its BMC: rsp=0xd4" in caplog.text


# === A server that was just added ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_a_profile_chosen_before_the_first_read_waits_for_it(rig, driven):
    await rig.server(mode=driven)
    await rig.db.execute("UPDATE servers SET is_online = 0, last_seen = NULL")
    await _tick()
    assert rig.writes() == [] and rig.ws.alerts == [] and await rig.log() == []
    assert (await rig.row())["fanpilot_enabled"] == 1
    await rig.db.execute("UPDATE servers SET is_online = 1, last_seen = CURRENT_TIMESTAMP")
    await _tick()
    assert rig.writes()[:2] == ["manual", 60]


# === A stop that lasts a few minutes ===


@pytest.mark.parametrize("driven", ["fanpilot", "groups"])
async def test_the_readings_from_before_a_stop_do_not_switch_fanpilot_off(rig, driven):
    await rig.server(mode=driven)
    await rig.reading(45, age=900)
    await _was_running(rig)
    async with _loop(rig):
        await _ticks(rig)
        assert (await rig.row())["fanpilot_enabled"] == 1
        assert rig.writes() == []  # nor is a temperature of then a reason for a speed now
        await rig.reading(60)
        await _ticks(rig)
        assert rig.writes()[:2] == ["manual", 60]


async def test_a_sensor_that_stays_silent_after_a_start_is_noticed(rig, monkeypatch):
    await rig.server()
    await rig.reading(45, age=900)
    async with _loop(rig):
        await _ticks(rig, 1)
        monkeypatch.setattr(
            fp_tasks, "_loop_started", datetime.utcnow() - timedelta(seconds=121), raising=False
        )
        await _ticks(rig)
    assert rig.writes() == ["manual", 100]


# === A speed the BMC refuses after it has accepted the manual mode ===


async def test_a_refused_speed_does_not_leave_the_bmc_in_manual_mode(rig):
    await rig.server(mode="auto")
    rig.bmc.refuses.add((HOSTS[A], "speed"))
    assert (await rig.mode(mode="manual", speed=40))["success"] is False
    assert rig.writes() == ["manual", "auto"]
    assert (await rig.status())["mode"] == (await rig.row())["fan_desired_mode"] == "auto"


async def test_a_pin_that_a_fail_safe_has_ended_does_not_count_as_driving(rig):
    # The fail-safe leaves the pin in the row, for the next start.
    await rig.db.set_config("fanpilot.failsafe_mode", "bmc_auto")
    await rig.server(mode="manual", speed=30)
    await _was_running(rig, seconds_ago=7200)
    async with _loop(rig):
        await _until(lambda: rig.writes() == ["auto"])
        rig.bmc.refuses.add((HOSTS[A], "speed"))
        assert (await rig.mode(mode="manual", speed=40))["success"] is False
        assert rig.writes() == ["auto", "manual", "auto"]


async def test_a_bmc_that_goes_silent_in_between_gets_its_fans_back_later(rig, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_RELEASE_SECONDS", 0.05)
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "speed")
    choice = asyncio.create_task(rig.mode(mode="manual", speed=40))
    await _until(lambda: rig.bmc.waiting)
    rig.bmc.gone.add(HOSTS[A])
    rig.bmc.answer()
    assert (await choice)["success"] is False
    rig.bmc.gone.clear()
    await _until(lambda: rig.writes() == ["manual", "auto"])


@pytest.mark.parametrize("before,speed", [("manual", 30), ("fanpilot", None), ("groups", None)])
async def test_a_refused_speed_leaves_what_was_driving_the_fans(rig, before, speed):
    await rig.server(mode=before, speed=speed)
    rig.bmc.refuses.add((HOSTS[A], "speed"))
    assert (await rig.mode(mode="manual", speed=40))["success"] is False
    assert rig.writes() == ["manual"]
    row = await rig.row()
    assert (row["fan_desired_mode"], row["fan_desired_speed"]) == (before, speed)


@pytest.mark.parametrize("call", ["mode", "speed"])
async def test_a_click_cut_off_by_the_shutdown_does_not_leave_the_bmc_in_manual_mode(rig, call):
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], call)
    choice = asyncio.create_task(rig.mode(mode="manual", speed=40))
    await _until(lambda: rig.bmc.waiting)
    choice.cancel()
    await asyncio.gather(choice, return_exceptions=True)
    rig.bmc.answer()
    await fp_tasks.fanpilot_shutdown()
    assert rig.writes()[-1] == "auto" and 40 not in rig.writes()


@pytest.mark.parametrize("call", ["mode", "speed"])
async def test_a_click_with_no_answer_says_so_and_gives_the_fans_back(rig, call, monkeypatch):
    """The command may have arrived even so: only its answer is known to be lost."""
    await rig.server(mode="auto")
    write = rig.bmc._write

    async def lost(host, name, *what):
        result = await write(host, name, *what)
        return NO_ANSWER if name == call and rig.writes()[-1] != "auto" else result

    monkeypatch.setattr(rig.bmc, "_write", lost)
    answer = await rig.mode(mode="manual", speed=40)
    assert answer == {"success": False, "mode": "manual", "error": t("ipmi_timeout", "en")}
    await _until(lambda: rig.writes()[-1] == "auto")


# === A read of the old address ===


@pytest.mark.parametrize("how", ["other address", "removed"])
@pytest.mark.parametrize("answer", ["values", "nothing", "an error"])
async def test_a_read_of_the_old_address_says_nothing_about_the_new_one(rig, how, answer):
    await rig.server(mode="auto")
    before = await rig.db.fetchall("SELECT * FROM sensor_readings")
    rig.bmc.silence(HOSTS[A], "read")
    poll = asyncio.create_task(sensor_tasks._poll_one_server(await rig.row(), b""))
    await _until(lambda: rig.bmc.waiting)
    assert (await _leave(rig, how))["success"]
    if answer != "values":
        (rig.bmc.gone if answer == "nothing" else rig.bmc.refuses).add(HOSTS[A])
    rig.bmc.answer()
    await poll
    assert rig.ws.online == [] and A not in sensor_tasks._next_retry
    if how != "removed":
        assert (await rig.row())["is_online"] == 1
        assert await rig.db.fetchall("SELECT * FROM sensor_readings") == before


async def test_a_new_address_is_read_at_once(rig):
    """The old one is still being waited for, and had failed before."""
    await rig.server(mode="auto")
    rig.bmc.silence(HOSTS[A], "read")
    loop = asyncio.create_task(sensor_tasks.sensor_polling_loop())
    try:
        await _until(lambda: rig.bmc.waiting)
        sensor_tasks._next_retry[A] = time.monotonic() + 60
        assert (await _leave(rig, "other address"))["success"]
        await _until(lambda: rig.ws.online == [(A, True)])
        assert rig.bmc.waiting
    finally:
        loop.cancel()
        await asyncio.gather(loop, return_exceptions=True)
        sensor_tasks.forget_server(A)


async def test_a_server_just_added_is_read_at_once(rig):
    loop = asyncio.create_task(sensor_tasks.sensor_polling_loop())
    added = None
    try:
        await asyncio.sleep(0.05)
        body = {"name": "New", "host": HOSTS[B], "username": "u", "password": "p"}
        added = (await rig.http.post("/api/servers", json=body)).json()["server_id"]
        await _until(lambda: rig.ws.online == [(added, True)])
    finally:
        loop.cancel()
        await asyncio.gather(loop, return_exceptions=True)
        sensor_tasks.forget_server(added)


# === A click while the loop is stuck on a BMC that does not answer ===


@pytest.mark.parametrize("body", [
    {"mode": "auto"}, {"mode": "manual", "speed": 35}, {"mode": "fanpilot", "profile_id": 1},
])
async def test_a_click_does_not_wait_for_a_silent_bmc(rig, body, monkeypatch):
    monkeypatch.setattr(fp_tasks, "_CLICK_SECONDS", 0.1, raising=False)
    await rig.server()
    before = await rig.row()
    tick = await _tick_stopped_at(rig, "speed")
    async with asyncio.timeout(1):
        answer = await rig.mode(**body)
    assert answer == {"success": False, "error": t("ipmi_timeout", "en")}
    assert await rig.row() == before
    rig.bmc.answer()
    await tick
    assert rig.writes() == ["manual", 60]
    assert (await rig.mode(**body))["success"]  # the turn it gave up was not lost


async def test_a_click_does_not_wait_for_the_tries_of_the_loop(rig):
    await rig.server()
    fp_tasks._RETRY_SECONDS = 0.3  # undone by the fixture
    rig.bmc.gone.add(HOSTS[A])
    tick = _tick()
    await asyncio.sleep(0.05)
    rig.bmc.gone.clear()
    async with asyncio.timeout(0.2):
        assert (await rig.mode(mode="auto"))["success"]
    await tick
    assert rig.writes() == ["auto"] and rig.ws.alerts == []
