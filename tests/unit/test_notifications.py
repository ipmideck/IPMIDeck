"""When a notification is sent, when it is not, and that fan control and polling never notice."""

from __future__ import annotations

import asyncio
import json
import logging
import re
import threading
import time
from datetime import timedelta, timezone
from pathlib import Path

import pytest

from backend.core import notifications
from backend.core.crypto import encrypt
from backend.core.database import Database
from backend.core.i18n import MESSAGES
from backend.core.notifications import (
    AGAIN_SECONDS,
    HOLD_SECONDS,
    KINDS,
    MAX_PENDING,
    Notifier,
    _in_words,
)

HOT_AT, HOT_BELOW = 80.0, 77.0
EVERYTHING = {"kinds": dict.fromkeys(KINDS, True), "warnings": True}


@pytest.fixture
def clock(monkeypatch):
    class Clock:
        now = 1_790_000_000.0

        def __call__(self) -> float:
            return self.now

    clock = Clock()
    monkeypatch.setattr(notifications, "_now", clock)
    return clock


@pytest.fixture
def n(clock) -> Notifier:
    """A configured notifier without its task: what it would send stays in the queue."""
    notifier = Notifier()
    notifier._db = object()
    notifier._wake = asyncio.Event()
    notifier._token = "set"
    notifier.settings.update({"chat_id": "42", "kinds": dict(EVERYTHING["kinds"]), "warnings": True})
    return notifier


def said(n: Notifier) -> list[str]:
    """What joined the queue since the last call."""
    lines, n._pending = n._pending, []
    return [f"{line['server']} {_in_words(line, 'en')}" for line in lines]


def temp(value, status="ok", name="CPU 1"):
    return {"name": name, "type": "temperature", "value": value, "unit": "C", "status": status}


def fan(value, status="ok", name="Fan 1"):
    return {"name": name, "type": "fan", "value": value, "unit": "RPM", "status": status}


def poll(n, clock, *readings, times=1, every=30, server="a"):
    """Several polls in a row with the same readings, and what they made it say."""
    out = []
    for _ in range(times):
        n.readings(server, list(readings), HOT_AT, HOT_BELOW)
        out += said(n)
        clock.now += every
    return out


# --- One message at the start, one at the end ---

def test_one_message_at_the_start_and_one_at_the_end(n, clock):
    assert poll(n, clock, temp(40), times=3) == []
    assert poll(n, clock, temp(85), times=20) == ["a CPU 1: critical, 85 °C (limit 80 °C)"]
    assert poll(n, clock, temp(60), times=30) == ["a CPU 1: back to normal, 60 °C"]


def test_one_reading_alone_says_nothing(n, clock):
    assert poll(n, clock, temp(95)) == []
    assert poll(n, clock, temp(50), times=5) == []


def test_the_server_calls_it_critical_below_the_limit_of_the_app(n, clock):
    assert poll(n, clock, temp(45, "critical", "Inlet"), times=3) == ["a Inlet: critical, 45 °C"]


def test_worse_is_told_at_once_and_better_step_by_step(n, clock):
    assert poll(n, clock, temp(70, "warning"), times=3) == ["a CPU 1: warning, 70 °C"]
    assert poll(n, clock, temp(75, "critical"), times=3) == ["a CPU 1: critical, 75 °C"]
    assert poll(n, clock, temp(70, "warning"), times=30) == ["a CPU 1: warning, 70 °C"]
    assert poll(n, clock, temp(50), times=60) == ["a CPU 1: back to normal, 50 °C"]


def test_a_value_around_its_limit_is_told_once(n, clock):
    out = []
    for i in range(400):  # over three hours
        out += poll(n, clock, temp(81 if i // 2 % 2 else 76))
    assert out == ["a CPU 1: critical, 81 °C (limit 80 °C)"]


def test_a_slow_swing_is_told_less_and_less(n, clock):
    """Six minutes over, six under: long enough to be over the first times, not for ever."""
    out = []
    for _ in range(60):  # twelve hours
        out += poll(n, clock, temp(85), times=12) + poll(n, clock, temp(60), times=12)
    assert len(out) <= 4
    assert out[0].endswith("(limit 80 °C)")
    # Quiet for good: it is over.
    assert poll(n, clock, temp(60), times=130) in ([], ["a CPU 1: back to normal, 60 °C"])


def test_no_reading_is_not_good_news(n, clock):
    assert len(poll(n, clock, temp(85), times=3)) == 1
    assert poll(n, clock, temp(None, "ns"), times=60) == []
    assert poll(n, clock, times=60) == []
    assert poll(n, clock, temp(85), times=3) == []


# --- Fans, voltages and the power of the server ---

def test_other_sensors_wait_for_the_server_to_settle(n, clock):
    assert poll(n, clock, fan(0, "critical"), times=2) == []
    assert poll(n, clock, fan(0, "critical")) == ["a Fan 1: critical, 0 RPM"]


def test_a_server_that_is_off_has_no_broken_fans(n, clock):
    n.power("a", "on")
    assert poll(n, clock, fan(0, "critical"), times=2) == []
    n.power("a", "off")
    said(n)
    assert poll(n, clock, fan(0, "critical"), times=20) == []
    n.power("a", "on")
    said(n)
    assert poll(n, clock, fan(0, "critical"), times=2) == []
    assert poll(n, clock, fan(900), times=20) == []


# --- Does not answer ---

def test_one_missed_poll_is_not_a_silent_server(n, clock):
    n.unreachable("a")
    clock.now += 60
    assert said(n) == [] and poll(n, clock, temp(40)) == []
    n.unreachable("a")
    assert said(n) == []


def test_silent_then_answers_again(n, clock):
    for _ in range(30):
        n.unreachable("a")
        clock.now += 60
    assert said(n) == ["a Does not answer any more"]
    assert poll(n, clock, temp(40), times=5) == ["a Answers again"]


def test_a_server_that_comes_and_goes_is_not_a_stream(n, clock):
    out = []
    for _ in range(60):  # five hours
        for _ in range(3):
            n.unreachable("a")
            clock.now += 60
        out += said(n) + poll(n, clock, temp(40), times=4)
    assert out == ["a Does not answer any more", "a Answers again", "a Does not answer any more"]


# --- Power ---

def test_power_changes_not_asked_for(n, clock):
    n.power("a", "on")
    assert said(n) == []  # the first reading says how it is, not that it changed
    n.power("a", "unknown")
    n.power("a", "off")
    n.power("a", "off")
    n.power("a", "on")
    assert said(n) == ["a Turned off, not from IPMIDeck", "a Turned on, not from IPMIDeck"]


@pytest.mark.parametrize("action, before, then", [
    ("off", "on", ["off"]), ("soft", "on", ["on", "off"]), ("on", "off", ["on"]),
    ("cycle", "on", ["off", "on"]), ("reset", "on", ["on", "off", "on"]),
])
def test_power_changes_asked_for_from_the_app(n, clock, action, before, then):
    n.power("a", before)
    n.power_requested("a", action)
    for status in then:
        clock.now += 60
        n.power("a", status)
    assert said(n) == []
    n.power("a", "off" if then[-1] == "on" else "on")
    assert len(said(n)) == 1


def test_a_request_does_not_excuse_what_happens_much_later(n, clock):
    n.power("a", "on")
    n.power_requested("a", "reset")
    clock.now += 3600
    n.power("a", "off")
    assert said(n) == ["a Turned off, not from IPMIDeck"]


# --- Event log and fans ---

def test_log_events(n, clock):
    event = {"sensor_name": "PS1 Status", "event_type": "Failure detected", "description": ""}
    n.log_event("a", "critical", event)
    n.log_event("a", "critical", event)
    n.log_event("b", "warning", {**event, "description": "Reading 3 < 4"})
    assert said(n) == [
        "a Event log, critical: PS1 Status · Failure detected",
        "b Event log, warning: PS1 Status · Failure detected · Reading 3 < 4",
    ]
    clock.now += notifications.SAME_EVENT_SECONDS
    n.log_event("a", "critical", event)
    assert len(said(n)) == 1


def test_fan_limit_of_a_server_with_groups(n, clock):
    out = []
    for i in range(60):
        n.fan_limit("a", False)
        n.fan_limit("a", i < 20, 88.0 if i < 20 else 60.0, 85.0)
        n.fan_limit("a", False, 40.0, 85.0)
        clock.now += 30
        out += said(n)
    assert out == [
        "a Fan safety limit reached, fans at 100%, 88 °C (limit 85 °C)",
        "a Below the fan safety limit again",
    ]


def test_fail_safe(n, clock):
    n.fan_limit("a", True, 90.0, 85.0)
    said(n)
    n.fans_stopped("a", "offline_transition", "none", 100)
    n.fans_stopped("a", "sensor_stale", "fixed", 80)
    n.fans_stopped("a", "startup_resume_rejected", "auto", 80)
    n.fans_not_returned("a")
    out = said(n)
    assert out[0].startswith("a Fan control stopped: the server stopped answering. The server did")
    assert out[1] == (
        "a Fan control stopped: no new temperature readings arrive. Fans at 80%. "
        "Choose the fan mode again in IPMIDeck."
    )
    assert "refused the fan command. The server drives its own fans now." in out[2]
    assert "could not be given back" in out[3]
    # The limit belonged to the way the fans were driven: a new mode starts from nothing.
    assert ("a", "fans:limit") not in n._conditions


def test_every_reason_of_the_fail_safe_has_its_words():
    source = Path(notifications.__file__).parents[1] / "modules" / "fanpilot" / "tasks.py"
    reasons = set(re.findall(r'reason="(\w+)"', source.read_text(encoding="utf-8")))
    assert len(reasons) >= 7
    for reason in reasons:
        same = notifications._SAME_REASON.get(reason, reason)
        assert f"notify_reason_{same}" in MESSAGES, reason


# --- What the user chose ---

def _everything_goes_wrong(n, clock, server="a"):
    n.power(server, "on")
    for _ in range(4):
        n.readings(server, [temp(90), fan(0, "critical")], HOT_AT, HOT_BELOW)
        clock.now += 30
    n.fan_limit(server, True, 90.0, 85.0)
    n.log_event(server, "critical", {"sensor_name": "PS1", "event_type": "Failure detected"})
    n.unreachable(server)
    n.unreachable(server)
    n.power(server, "off")
    return said(n)


_WORDS = {
    "temperature": "CPU 1:", "sensors": "Fan 1:", "connection": "Does not answer",
    "fans": "Fan safety", "events": "Event log", "power": "Turned off",
}


@pytest.mark.parametrize("kind", KINDS)
def test_one_switch_for_each_kind(n, clock, kind):
    assert len(_everything_goes_wrong(n, clock, "x")) == len(KINDS)
    n.settings["kinds"][kind] = False
    out = _everything_goes_wrong(n, clock)
    assert len(out) == len(KINDS) - 1
    assert not any(_WORDS[kind] in line for line in out)


def test_what_is_told_before_choosing_anything(n, clock):
    n.settings.update({k: Notifier().settings[k] for k in ("kinds", "warnings")})
    lines = _everything_goes_wrong(n, clock)
    assert len(lines) == len(KINDS) - 1 and not any("power" in line.lower() for line in lines)
    n.log_event("a", "warning", {"sensor_name": "Fan 2", "event_type": "Lower Non-critical"})
    assert said(n) == []


def test_only_the_chosen_servers(n, clock):
    n.settings["servers"] = ["b"]
    assert _everything_goes_wrong(n, clock, "a") == []
    assert len(_everything_goes_wrong(n, clock, "b")) == len(KINDS)


def test_without_warnings(n, clock):
    n.settings["warnings"] = False
    n.log_event("a", "warning", {"sensor_name": "PS1", "event_type": "AC lost"})
    assert poll(n, clock, temp(70, "warning"), times=5) == []
    assert len(poll(n, clock, temp(90, "critical"), times=5)) == 1
    # Not critical any more is part of what was told.
    assert poll(n, clock, temp(70, "warning"), times=30) == ["a CPU 1: warning, 70 °C"]


@pytest.mark.parametrize("change", [
    {"enabled": False}, {"chat_id": ""},
])
def test_off_until_configured(n, clock, change):
    n.settings.update(change)
    assert _everything_goes_wrong(n, clock) == []
    assert n._conditions == {} and n._power == {}


def test_a_problem_that_is_already_on_is_told_when_its_switch_goes_on(n, clock):
    n.settings["kinds"]["temperature"] = False
    assert poll(n, clock, temp(90), times=5) == []
    n.settings["kinds"]["temperature"] = True
    assert len(poll(n, clock, temp(90), times=5)) == 1


def test_a_deleted_server_leaves_nothing(n, clock):
    _everything_goes_wrong(n, clock)
    n.log_event("a", "critical", {"sensor_name": "PS2", "event_type": "Failure detected"})
    n.power_requested("a", "on")
    n.forget_server("a")
    assert not n._conditions and not n._power and not n._requested and not n._pending


def test_a_full_queue_drops_the_oldest(n, clock, caplog):
    with caplog.at_level(logging.WARNING):
        for i in range(MAX_PENDING + 5):
            n.log_event("a", "critical", {"sensor_name": f"S{i}", "event_type": "x"})
    assert len(n._pending) == MAX_PENDING
    assert n._pending[0]["text"].startswith("S5 ")
    assert "dropped" in caplog.text


def test_a_mistake_in_here_stays_in_here(n, clock, monkeypatch, caplog):
    monkeypatch.setattr(n, "_observe", lambda *a, **k: 1 / 0)
    n.readings("a", [temp(90)], HOT_AT, HOT_BELOW)
    n.readings("a", [{"unexpected": 1}], HOT_AT, HOT_BELOW)
    n.unreachable("a")
    n.fan_limit("a", True)
    n.power_requested("a", "no such action")
    assert caplog.text.count("Could not take note") == 5


# --- The task: with a real database and a local server in place of Telegram ---

@pytest.fixture
async def running(auth_manager, fake_telegram, monkeypatch):
    """Starts notifiers on one database, as consecutive runs of the app would."""
    am, db = auth_manager
    for name in ("GATHER_SECONDS", "BETWEEN_SECONDS", "FIRST_RETRY_SECONDS"):
        monkeypatch.setattr(notifications, name, 0.05)
    await db.executemany(
        "INSERT INTO servers (id, name, host, username_enc, password_enc) VALUES (?, ?, ?, '', '')",
        [("a", "Rack 1", "192.0.2.1"), ("b", "Rack\n2", "192.0.2.2")],
    )
    await db.commit()
    started = []

    async def start(configure: bool = True) -> Notifier:
        notifier = Notifier()
        await notifier.start(db, am.get_encryption_key())
        started.append(notifier)
        if configure:
            await notifier.configure({"token": fake_telegram.TOKEN}, "en")
            await notifier.configure({"chat_id": "42", **EVERYTHING}, "en")
        return notifier

    yield start
    for notifier in started:
        await notifier.stop()


async def _until(condition, seconds=5.0):
    end = time.monotonic() + seconds
    while not condition():
        assert time.monotonic() < end, "it never happened"
        await asyncio.sleep(0.01)


async def test_together_in_one_message(running, fake_telegram):
    n = await running()
    for _ in range(2):
        n.readings("a", [temp(90), temp(88, name="CPU 2")], HOT_AT, HOT_BELOW)
    n.log_event("b", "critical", {"sensor_name": "PS1", "event_type": "Failure detected"})
    await _until(lambda: fake_telegram.sent and not n._pending)
    assert len(fake_telegram.sent) == 1
    text = re.sub(r"\d\d:\d\d ", "HH:MM ", fake_telegram.sent[0])
    assert text == (
        "Rack 1\n"
        "HH:MM CPU 1: critical, 90 °C (limit 80 °C)\n"
        "HH:MM CPU 2: critical, 88 °C (limit 80 °C)\n\n"
        "Rack 2\n"
        "HH:MM Event log, critical: PS1 · Failure detected"
    )
    assert "192.0.2" not in fake_telegram.sent[0]


async def test_language_time_zone_and_clock(running, auth_manager, monkeypatch):
    n = await running()
    n._task.cancel()  # the queue is read here instead
    # Not every machine has a list of zones.
    zones = {"Test/Plus2": timezone(timedelta(hours=2))}
    monkeypatch.setattr(notifications, "ZoneInfo", lambda name: zones[name])
    await n.configure({"time_zone": "Test/Plus2"}, "it")
    monkeypatch.setattr(notifications, "_now", lambda: 1_790_000_000.0)  # 14:13:20 UTC
    n._say("a", "connection", level=2)
    n._pending[0]["at"] -= 86400
    n._say("a", "connection", level=0)
    _, text = await n._compose()
    assert text == "Rack 1\n2026-09-20 16:13 Non risponde più\n16:13 Risponde di nuovo"
    await auth_manager[1].set_config(
        "display.datetime", json.dumps({"timeZone": "nowhere", "timeFormat": "12h"})
    )
    _, text = await n._compose()
    assert re.search(r"\n\d\d:\d\d [AP]M Risponde", text)


async def test_a_long_queue_goes_out_in_several_messages(running, fake_telegram):
    n = await running()
    for i in range(120):
        n.log_event("a", "critical", {"sensor_name": f"S{i}", "event_type": "x" * 60})
    await _until(lambda: not n._pending)
    assert 1 < len(fake_telegram.sent) < 6
    assert all(len(text) <= 4096 for text in fake_telegram.sent)
    assert sum(text.count("Event log") for text in fake_telegram.sent) == 120


async def test_a_restart_repeats_nothing_and_loses_nothing(running, fake_telegram):
    first = await running()
    first.power("a", "on")
    for _ in range(2):
        first.readings("a", [temp(90)], HOT_AT, HOT_BELOW)
    await _until(lambda: fake_telegram.sent)
    fake_telegram.replies["sendMessage"] = 503, {"ok": False, "description": "Unavailable"}
    first.log_event("a", "critical", {"sensor_name": "PS1", "event_type": "Failure detected"})
    await _until(lambda: first.last_error == "busy")
    await first.stop()

    del fake_telegram.replies["sendMessage"]
    fake_telegram.calls.clear()
    second = await running(configure=False)
    for _ in range(5):
        second.readings("a", [temp(90)], HOT_AT, HOT_BELOW)
    await _until(lambda: fake_telegram.sent and not second._pending)
    assert len(fake_telegram.sent) == 1
    assert "PS1" in fake_telegram.sent[0] and "CPU 1" not in fake_telegram.sent[0]
    # And it still knows what to compare with.
    second.power("a", "off")
    await _until(lambda: len(fake_telegram.sent) == 2)
    assert "Turned off" in fake_telegram.sent[1]


async def test_waits_as_long_as_telegram_asks(running, fake_telegram):
    n = await running()
    waits = []

    async def pause(seconds):
        if fake_telegram.sent:
            waits.append(seconds)
            fake_telegram.replies.clear()

    n._pause = pause
    fake_telegram.replies["sendMessage"] = 429, {
        "ok": False, "description": "Too Many Requests", "parameters": {"retry_after": 33},
    }
    n.log_event("a", "critical", {"sensor_name": "PS1", "event_type": "x"})
    await _until(lambda: len(fake_telegram.sent) == 2 and not n._pending)
    assert waits[0] == 33
    assert n.last_error is None


async def test_no_connection_backs_off_and_then_delivers(running, fake_telegram, monkeypatch):
    n = await running()
    fake_telegram.replies["sendMessage"] = lambda: (200, b"not telegram")
    n.log_event("a", "critical", {"sensor_name": "PS1", "event_type": "Failure detected"})
    await _until(lambda: len(fake_telegram.sent) >= 3)
    assert n.last_error == "no_connection" and len(n._pending) == 1
    del fake_telegram.replies["sendMessage"]
    await _until(lambda: not n._pending)
    assert n.last_error is None


async def test_a_blocked_bot_is_not_hammered(running, fake_telegram):
    n = await running()
    fake_telegram.replies["sendMessage"] = 403, {"ok": False, "description": "bot was blocked"}
    n.log_event("a", "critical", {"sensor_name": "PS1", "event_type": "Failure detected"})
    await _until(lambda: n.last_error == "blocked")
    await asyncio.sleep(0.3)
    assert len(fake_telegram.sent) == 1 and len(n._pending) == 1
    # A test that gets through means the bot can write again: what waited follows.
    del fake_telegram.replies["sendMessage"]
    await n.send_test("en")
    await _until(lambda: not n._pending)
    assert "PS1" in fake_telegram.sent[-1]


async def test_a_refused_text_does_not_hold_back_the_others(running, fake_telegram):
    n = await running()
    fake_telegram.replies["sendMessage"] = 400, {"ok": False, "description": "Bad Request: no"}
    n.log_event("a", "critical", {"sensor_name": "PS1", "event_type": "x"})
    await _until(lambda: not n._pending and n.last_error == "refused")
    del fake_telegram.replies["sendMessage"]
    n.log_event("a", "critical", {"sensor_name": "PS2", "event_type": "x"})
    await _until(lambda: not n._pending and n.last_error is None)
    assert "PS1" not in fake_telegram.sent[-1]


async def test_new_reader_or_new_start_tells_what_is_wrong_now(running, fake_telegram):
    n = await running()

    async def hot_twice():
        fake_telegram.calls.clear()
        for _ in range(2):
            n.readings("a", [temp(90)], HOT_AT, HOT_BELOW)
        await asyncio.sleep(0.3)
        return len(fake_telegram.sent)

    assert await hot_twice() == 1
    await n.configure({"warnings": False}, "en")
    assert await hot_twice() == 0
    await n.configure({"chat_id": "43"}, "en")
    assert await hot_twice() == 1
    await n.configure({"enabled": False}, "en")
    assert await hot_twice() == 0
    await n.configure({"enabled": True}, "en")
    assert await hot_twice() == 1


async def test_another_bot_needs_its_own_chat(running, fake_telegram):
    n = await running()
    await n.configure({"token": fake_telegram.TOKEN}, "en")
    assert n.configured
    fake_telegram.replies["getMe"] = {"ok": True, "result": {"username": "other_bot"}}
    await n.configure({"token": fake_telegram.TOKEN}, "en")
    assert n.settings["bot"] == "other_bot" and not n.configured


async def test_an_existing_database_and_an_unreadable_token(running, auth_manager, fake_telegram):
    _, db = auth_manager
    n = await running(configure=False)
    assert not n.active and n.last_error is None
    n.unreachable("a")
    await n.stop()
    assert await db.fetchall("SELECT key FROM app_config WHERE key LIKE 'telegram%'") == []

    await db.set_config("telegram.settings", json.dumps(
        {"chat_id": "42", "kinds": {"fans": False, "gone": True}, "gone": 1}
    ))
    await db.set_config("telegram.token_enc", encrypt("x", bytes(32)))
    await db.set_config("telegram.state", '{"conditions": [[1]]}')
    n = await running(configure=False)
    assert not n.active and n.last_error == "unreadable"
    assert n.settings["kinds"] == {**Notifier().settings["kinds"], "fans": False}
    assert "gone" not in n.settings
    assert fake_telegram.calls == []


async def test_remove_forgets_everything(running, auth_manager):
    _, db = auth_manager
    n = await running()
    n.power("a", "on")
    await asyncio.sleep(0.1)
    await n.remove()
    assert not n.has_token and n.settings["chat_id"] == ""
    await n.stop()
    assert await db.fetchall("SELECT key FROM app_config WHERE key LIKE 'telegram%'") == []


async def test_a_telegram_that_hangs_slows_nothing(running, fake_telegram, auth_manager, monkeypatch):
    """Polling reports in no time and the app stops in a bounded one."""
    from backend.modules.sensors import tasks

    n = await running()
    monkeypatch.setattr(tasks, "notifier", n)
    monkeypatch.setattr(notifications, "STOP_SECONDS", 0.2)
    released = threading.Event()
    fake_telegram.replies["sendMessage"] = lambda: released.wait(60)

    class Ws:
        connection_count = 0

        async def broadcast_sensor_update(self, *args): ...
        async def broadcast_server_status(self, *args): ...

    class Ipmi:
        async def get_sensor_readings(self, *login):
            return [temp(90)]

    am, db = auth_manager
    await db.run_module_migrations("sensors", Path(tasks.__file__).parent / "migrations")
    ctx = type("Ctx", (), {"db": db, "ws": Ws(), "ipmi": Ipmi()})()
    monkeypatch.setattr("backend.modules.get_ctx", lambda: ctx)
    key = am.get_encryption_key()
    server = {
        "id": "a", "host": "192.0.2.1",
        "username_enc": encrypt("u", key), "password_enc": encrypt("p", key),
    }
    start = time.monotonic()
    await tasks._poll_one_server(server, key)
    await tasks._poll_one_server(server, key)
    await _until(lambda: fake_telegram.calls and fake_telegram.calls[-1][0] == "sendMessage")
    for _ in range(20):
        await tasks._poll_one_server(server, key)
    await n.stop()
    released.set()
    assert time.monotonic() - start < 50  # the disk may be slow, Telegram is slower
    row = await db.fetchone("SELECT is_online FROM servers WHERE id = 'a'")
    assert row["is_online"] == 1
    # The message was on its way: it is kept rather than lost.
    assert "CPU 1" in await db.get_config("telegram.state")


def test_the_wait_grows_only_for_what_comes_back_soon(n, clock):
    for _ in range(3):
        poll(n, clock, temp(90), times=3)
        poll(n, clock, temp(50), times=20)
        clock.now += AGAIN_SECONDS + 1
    assert n._conditions[("a", "temperature:CPU 1")].hold == HOLD_SECONDS


@pytest.mark.parametrize("lang, reading", [("en", "3.35 Volts"), ("it", "3,35 Volts"), ("ja", "3.35")])
def test_decimals_are_written_as_the_language_writes_them(lang, reading):
    line = {"code": "reading", "name": "Volt 3V3", "level": 2, "value": "3.35 Volts"}
    assert reading in _in_words(line, lang)


@pytest.mark.parametrize("stored", ['{"kinds": ["fans"]}', '{"kinds": "fans"}', '[]', "{"])
async def test_damaged_settings_do_not_stop_the_app(stored, tmp_path):
    db = Database(str(tmp_path / "ipmideck.db"))
    await db.connect()
    await db.set_config("telegram.settings", stored)
    notifier = Notifier()
    await notifier.start(db, b"0" * 32)
    assert set(notifier.settings["kinds"]) == set(KINDS)
    await notifier.stop()
    await db.close()
