"""Telegram notifications: what deserves a message, and the task that sends it.

The polling loops and FanPilot tell ``notifier`` what they see. Those calls never wait, never
raise and never touch the network or the database: a message only joins a queue, and one task
sends what is in it. Fan control goes on the same whatever happens here.

Nothing is sent until a bot and a chat are configured.
"""

from __future__ import annotations

import asyncio
import functools
import json
import logging
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from backend.core import telegram
from backend.core.crypto import decrypt, encrypt
from backend.core.i18n import DEFAULT, t
from backend.core.telegram import TelegramError

logger = logging.getLogger("ipmideck.notifications")

# One switch each in Settings.
KINDS = ("temperature", "sensors", "connection", "fans", "events", "power")
# Off until asked for: it also tells a server switched off by its own system or by its button.
_OFF_AT_FIRST = {"power"}

NORMAL, WARNING, CRITICAL = 0, 1, 2
_LEVEL_NAMES = ("normal", "warning", "critical")
_LEVEL_OF = {"warning": WARNING, "critical": CRITICAL}

# How long a problem has to stay away before a message says it is over. A value that swings
# around its limit never stays away that long, so it is told once. If it does come back within
# AGAIN_SECONDS the wait doubles each time, up to MAX_HOLD_SECONDS.
HOLD_SECONDS = 5 * 60
MAX_HOLD_SECONDS = 60 * 60
AGAIN_SECONDS = 60 * 60
# Fans and voltages cross their limits while a server goes off or comes on, and its power is read
# every half a minute: a shorter alarm of theirs may be just that.
SETTLE_SECONDS = 60
# The log of a server can repeat an entry at every swing of a value.
SAME_EVENT_SECONDS = 60 * 60

# How long after a power command its effect counts as asked for. A clean shutdown takes its time.
_REQUESTED = {
    "on": (["on"], 300),
    "off": (["off"], 300),
    "soft": (["off"], 900),
    "reset": (["off", "on"], 300),
    "cycle": (["off", "on"], 300),
}

# What happens together goes in one message.
GATHER_SECONDS = 5
# Telegram accepts about one message a second in a chat, and twenty a minute in a group.
BETWEEN_SECONDS = 3
FIRST_RETRY_SECONDS = 10
MAX_RETRY_SECONDS = 10 * 60
# Nothing but the user can solve these. Still tried now and then: a bot can be unblocked.
_NEEDS_THE_USER = {"bad_token", "chat_not_found", "blocked"}
NEEDS_THE_USER_RETRY_SECONDS = 60 * 60
MAX_PENDING = 200
MAX_TEXT = 3500
STOP_SECONDS = 3

# Two names of the fail-safe for what reads the same.
_SAME_REASON = {"startup_resume_rejected": "write_rejected"}

_SETTINGS_KEY = "telegram.settings"
_TOKEN_KEY = "telegram.token_enc"
_STATE_KEY = "telegram.state"

_now = time.time


def _default_settings() -> dict:
    return {
        "enabled": True,
        "bot": "",
        "chat_id": "",
        "chat_name": "",
        "kinds": {kind: kind not in _OFF_AT_FIRST for kind in KINDS},
        "warnings": False,
        "servers": None,  # all, those added later included
        "lang": DEFAULT,
        "time_zone": "",
    }


@dataclass
class _Condition:
    """One thing that can be wrong on a server, and what has been said about it."""

    told: int = NORMAL
    # The readings in a row that are worse than what was told.
    worse_count: int = 0
    worse_since: float = 0
    # Since when it is better than what was told, and the worst it has been meanwhile.
    better_since: float = 0
    better_worst: int = NORMAL
    hold: float = 0
    last_improved: float = 0


def _report(method):
    """A method called by polling and by fan control: nothing that goes wrong here reaches them."""
    @functools.wraps(method)
    def wrapper(self, server_id: str, *args, **kwargs) -> None:
        if not self.active:
            return
        try:
            method(self, server_id, *args, **kwargs)
        except Exception:
            logger.exception("Could not take note of a notification")
    return wrapper


class Notifier:
    def __init__(self):
        self._db = None
        self._key = b""
        self._token = ""
        self._task: asyncio.Task | None = None
        self.settings = _default_settings()
        self.last_error: str | None = None
        self._forget_everything()

    def _forget_everything(self) -> None:
        self._conditions: dict[tuple[str, str], _Condition] = {}
        self._power: dict[str, str] = {}
        self._requested: dict[str, dict] = {}
        self._events: dict[str, float] = {}
        self._pending: list[dict] = []

    @property
    def configured(self) -> bool:
        return bool(self._token and self.settings["chat_id"])

    @property
    def active(self) -> bool:
        return self._db is not None and self.configured and self.settings["enabled"]

    @property
    def has_token(self) -> bool:
        return bool(self._token)

    def _wants(self, server_id: str, kind: str) -> bool:
        servers = self.settings["servers"]
        return self.settings["kinds"][kind] and (servers is None or server_id in servers)

    # --- What the rest of the app reports ---

    @_report
    def readings(
        self, server_id: str, readings: list[dict], hot_at: float, hot_below: float
    ) -> None:
        """The sensors of a server that just answered. A temperature is critical when the server
        says so, or from ``hot_at`` until it is back under ``hot_below``."""
        self._observe(server_id, "connection", "", NORMAL, "connection", hold=0)
        is_off = self._power.get(server_id) == "off"
        for r in readings:
            value, level, limit = r["value"], _LEVEL_OF.get(r["status"], NORMAL), None
            if value is None and level == NORMAL:
                continue  # no reading says nothing, not even that all is well
            details = {"name": r["name"], "value": _with_unit(value, r.get("unit"))}
            if r["type"] != "temperature":
                key = (server_id, f"sensors:{r['name']}")
                if is_off:  # still fans and no voltage are what "off" looks like
                    if key in self._conditions:
                        self._conditions[key].worse_count = 0
                    continue
                self._observe(
                    server_id, "sensors", r["name"], level, "reading",
                    settle=SETTLE_SECONDS, **details,
                )
                continue
            if level < CRITICAL and value is not None:
                told = self._conditions.get((server_id, f"temperature:{r['name']}"))
                already = told is not None and told.told == CRITICAL
                if value >= hot_at or (already and value >= hot_below):
                    level, limit = CRITICAL, _with_unit(hot_at, r.get("unit"))
            self._observe(
                server_id, "temperature", r["name"], level, "reading", limit=limit, **details
            )

    @_report
    def unreachable(self, server_id: str) -> None:
        """A poll the server did not answer. One alone is not enough for a message: the next is
        a minute later."""
        self._observe(server_id, "connection", "", CRITICAL, "connection", hold=0)

    @_report
    def power(self, server_id: str, status: str) -> None:
        if status not in ("on", "off"):
            return
        before = self._power.get(server_id)
        if status == before:
            return
        self._power[server_id] = status
        self._changed()
        requested = self._requested.get(server_id)
        if requested and _now() < requested["until"] and status in requested["states"]:
            requested["states"].remove(status)
        elif before is not None and self._wants(server_id, "power"):
            self._say(server_id, "power", status=status)

    @_report
    def power_requested(self, server_id: str, action: str) -> None:
        """A power command given from the app, reported before it is sent."""
        states, seconds = _REQUESTED[action]
        self._requested[server_id] = {"states": list(states), "until": _now() + seconds}
        self._changed()

    @_report
    def log_event(self, server_id: str, severity: str, event: dict) -> None:
        """A new entry of the server's own event log, of a severity worth an alert."""
        warning = severity != "critical"
        if not self._wants(server_id, "events") or (warning and not self.settings["warnings"]):
            return
        now = _now()
        self._events = {k: at for k, at in self._events.items() if now - at < SAME_EVENT_SECONDS}
        sensor, what = event.get("sensor_name") or "", event.get("event_type") or ""
        key = f"{server_id}|{sensor}|{what}"
        if key in self._events:
            return
        self._events[key] = now
        parts = (sensor, what, event.get("description"))
        self._say(
            server_id, "event",
            level=WARNING if warning else CRITICAL, text=" · ".join(p for p in parts if p),
        )

    @_report
    def fan_limit(
        self, server_id: str, over: bool, value: float | None = None, limit: float | None = None
    ) -> None:
        """Whether FanPilot holds the fans at 100% because a temperature is over the safety limit.

        Each fan group of a server reports its own, one after the other. One over the limit is
        enough: the others only count as "over" once all of them have been for a while.
        """
        self._observe(
            server_id, "fans", "limit", CRITICAL if over else NORMAL, "fan_limit", readings=1,
            value=_with_unit(value, "C"), limit=_with_unit(limit, "C"),
        )

    @_report
    def fans_stopped(self, server_id: str, reason: str, result: str, speed: int) -> None:
        """The fail-safe stepped in. ``result`` is "fixed", "auto" or "none" (not applied)."""
        self.fan_mode_changed(server_id)
        if self._wants(server_id, "fans"):
            self._say(server_id, "fans_stopped", reason=reason, result=result, speed=speed)

    @_report
    def fans_not_returned(self, server_id: str) -> None:
        if self._wants(server_id, "fans"):
            self._say(server_id, "fans_kept")

    def fan_mode_changed(self, server_id: str) -> None:
        """The safety limit belonged to the way the fans were driven until now."""
        self._conditions.pop((server_id, "fans:limit"), None)

    def forget_server(self, server_id: str) -> None:
        """Drop a deleted server."""
        self._conditions = {k: c for k, c in self._conditions.items() if k[0] != server_id}
        self._pending = [line for line in self._pending if line["server"] != server_id]
        self._power.pop(server_id, None)
        self._requested.pop(server_id, None)
        self._changed()

    # --- What becomes a message ---

    def _observe(
        self, server_id: str, kind: str, name: str, level: int, code: str, /, *,
        readings: int = 2, settle: float = 0, hold: float = HOLD_SECONDS, **details,
    ) -> None:
        """Follow one condition: say when it gets worse and when it is over, nothing in between.

        Worse takes ``readings`` in a row and ``settle`` seconds, better takes the hold.
        """
        key = (server_id, f"{kind}:{name}")
        if not self._wants(server_id, kind):
            self._conditions.pop(key, None)
            return
        now = _now()
        c = self._conditions.get(key)
        if c is None:
            if level == NORMAL:
                return
            c = self._conditions[key] = _Condition()

        if level > c.told:
            c.better_since = 0
            if level == WARNING and not self.settings["warnings"]:
                c.worse_count = 0
                return
            if not c.worse_count:
                c.worse_since = now
            c.worse_count += 1
            if c.worse_count < readings or now - c.worse_since < settle:
                return
            came_back = c.last_improved and now - c.last_improved < AGAIN_SECONDS
            c.hold = min(max(c.hold * 2, HOLD_SECONDS), MAX_HOLD_SECONDS) if came_back else hold
            c.told = level
        elif level == c.told:
            c.worse_count = 0
            c.better_since = 0
            return
        else:
            c.worse_count = 0
            if not c.better_since:
                c.better_since, c.better_worst = now, NORMAL
            c.better_worst = max(c.better_worst, level)
            if now - c.better_since < c.hold:
                return
            c.told = c.better_worst
            c.last_improved = now
        c.worse_count = 0
        c.better_since = 0
        self._say(server_id, code, level=c.told, **details)

    def _say(self, server_id: str, code: str, **details) -> None:
        if len(self._pending) >= MAX_PENDING:
            logger.warning("Too many Telegram notifications waiting: the oldest was dropped")
            del self._pending[0]
        self._pending.append({"server": server_id, "at": _now(), "code": code, **details})
        self._changed()

    def _changed(self) -> None:
        if self._db is not None:
            self._unsaved = True
            self._wake.set()

    # --- Life of the task ---

    async def start(self, db, key: bytes) -> None:
        self._db, self._key = db, key
        # Made here and not in __init__: an event belongs to the loop that waits for it.
        self._wake, self._poke, self._lock = asyncio.Event(), asyncio.Event(), asyncio.Lock()
        self._unsaved = self._stopping = False
        await self._load()
        if self._pending:
            self._wake.set()
        self._task = asyncio.create_task(self._work(), name="telegram-notifications")

    async def stop(self) -> None:
        """What could not be sent stays in the database, for the next start."""
        if self._task is None:
            return
        self._stopping = True
        self._wake.set()
        self._poke.set()
        _, still_running = await asyncio.wait({self._task}, timeout=STOP_SECONDS)
        if still_running:
            self._task.cancel()
            await asyncio.wait({self._task})
        await self._save()
        self._task = None
        self._db = None
        self._token = ""
        self.settings = _default_settings()
        self.last_error = None
        self._forget_everything()

    async def _load(self) -> None:
        self._token, self.last_error = "", None
        self.settings = _default_settings()
        self._forget_everything()
        stored = _read_json(await self._db.get_config(_SETTINGS_KEY))
        kinds = stored.pop("kinds", None)
        kinds = kinds if isinstance(kinds, dict) else {}
        self.settings.update({k: v for k, v in stored.items() if k in self.settings})
        self.settings["kinds"] = {
            kind: bool(kinds.get(kind, default)) for kind, default in self.settings["kinds"].items()
        }
        secret = await self._db.get_config(_TOKEN_KEY)
        if secret:
            try:
                self._token = decrypt(secret, self._key)
            except Exception:
                logger.warning("The stored Telegram bot token could not be read: paste it again")
                self.last_error = "unreadable"
        state = _read_json(await self._db.get_config(_STATE_KEY))
        try:
            self._conditions = {
                (server, name): _Condition(told=told, hold=hold, last_improved=improved)
                for server, name, told, hold, improved in state.get("conditions", [])
            }
            self._power = dict(state.get("power", {}))
            self._requested = dict(state.get("requested", {}))
            self._events = dict(state.get("events", {}))
            self._pending = list(state.get("pending", []))[-MAX_PENDING:]
        except (TypeError, ValueError):
            logger.warning("The saved state of the notifications could not be read")
            self._forget_everything()

    async def _save(self) -> None:
        """Keep what was told, so that a restart neither repeats it nor loses a message."""
        if not self._unsaved:
            return
        self._unsaved = False
        now = _now()
        state = {
            "conditions": [
                [*key, c.told, c.hold, c.last_improved] for key, c in self._conditions.items()
                if c.told or now - c.last_improved < AGAIN_SECONDS
            ],
            "power": self._power,
            "requested": {s: r for s, r in self._requested.items() if now < r["until"]},
            "events": self._events,
            "pending": self._pending,
        }
        try:
            await self._db.set_config(_STATE_KEY, json.dumps(state))
        except Exception:
            logger.exception("Could not save the state of the notifications")

    async def _pause(self, seconds: float) -> None:
        """Wait, unless the settings change or the app stops."""
        try:
            await asyncio.wait_for(self._poke.wait(), seconds)
        except asyncio.TimeoutError:
            pass

    async def _work(self) -> None:
        retry = FIRST_RETRY_SECONDS
        while not self._stopping:
            await self._wake.wait()
            self._wake.clear()
            await self._save()
            if not self._stopping:
                self._poke.clear()
            await self._pause(GATHER_SECONDS)
            while self._pending and self.active and not self._stopping:
                self._poke.clear()
                wait = BETWEEN_SECONDS
                try:
                    await self._send_waiting()
                    retry = FIRST_RETRY_SECONDS
                except TelegramError as e:
                    if e.code != self.last_error:
                        logger.warning("Telegram notification not sent (%s)", e.code)
                    self.last_error = e.code
                    if e.code in _NEEDS_THE_USER:
                        wait = NEEDS_THE_USER_RETRY_SECONDS
                    else:
                        wait = max(retry, e.retry_after or 0)
                        retry = min(retry * 2, MAX_RETRY_SECONDS)
                except Exception:
                    logger.exception("Error while sending a Telegram notification")
                    wait = MAX_RETRY_SECONDS
                await self._save()
                await self._pause(wait)

    async def _send_waiting(self) -> None:
        """Send one message with everything that waits, or as much of it as fits."""
        lines, text = await self._compose()
        if text:
            try:
                await asyncio.to_thread(
                    telegram.send, self._token, self.settings["chat_id"], text
                )
                self.last_error = None
            except TelegramError as e:
                if e.code != "refused":
                    raise
                # Sending the same text again would only hold back the others.
                logger.warning("Telegram refused a notification: it was dropped")
                self.last_error = e.code
        sent = {id(line) for line in lines}
        self._pending = [line for line in self._pending if id(line) not in sent]
        self._unsaved = True

    async def _compose(self) -> tuple[list[dict], str]:
        rows = await self._db.fetchall("SELECT id, name FROM servers")
        names = {r["id"]: " ".join(str(r["name"]).split())[:100] for r in rows}
        stamp = await self._clock()
        lines: list[dict] = []
        blocks: dict[str, list[str]] = {}
        size = 0
        for line in self._pending:
            server = line["server"]
            if server in names:
                text = f"{stamp(line['at'])} {_in_words(line, self.settings['lang'])}"[:400]
                size += len(text) + 1 + (0 if server in blocks else len(names[server]) + 2)
                if lines and size > MAX_TEXT:
                    break
                blocks.setdefault(server, []).append(text)
            lines.append(line)
        return lines, "\n\n".join("\n".join([names[s], *said]) for s, said in blocks.items())

    async def _clock(self):
        """How to write the time of a line: in the zone and with the hours chosen in the app."""
        prefs = _read_json(await self._db.get_config("display.datetime"))
        zone = prefs.get("timeZone")
        if not zone or zone == "browser":
            zone = self.settings["time_zone"]
        try:
            tz = ZoneInfo(zone) if zone else None
        except Exception:
            tz = None  # Windows has no list of zones: the time of this machine
        hours = "%I:%M %p" if prefs.get("timeFormat") == "12h" else "%H:%M"
        today = datetime.fromtimestamp(_now(), timezone.utc).astimezone(tz).date()

        def stamp(at: float) -> str:
            when = datetime.fromtimestamp(at, timezone.utc).astimezone(tz)
            return when.strftime(hours if when.date() == today else f"%Y-%m-%d {hours}")

        return stamp

    # --- Settings ---

    async def configure(self, changes: dict, lang: str) -> None:
        """Save new settings. A new token is asked for its bot first: TelegramError if refused."""
        async with self._lock:
            changes = dict(changes)
            token = changes.pop("token", None)
            settings = {**self.settings, **changes, "lang": lang}
            settings["kinds"] = {**self.settings["kinds"], **changes.get("kinds", {})}
            if token:
                settings["bot"] = await asyncio.to_thread(telegram.bot_name, token)
                if settings["bot"] != self.settings["bot"]:
                    # Another bot: it cannot write to anyone who has not written to it first.
                    settings["chat_id"] = changes.get("chat_id", "")
                    settings["chat_name"] = changes.get("chat_name", "")
            before = (self._token, self.settings["chat_id"], self.settings["enabled"])
            if token:
                await self._db.set_config(_TOKEN_KEY, encrypt(token, self._key))
                self._token = token
            await self._db.set_config(_SETTINGS_KEY, json.dumps(settings))
            self.settings = settings
            if before != (self._token, settings["chat_id"], settings["enabled"]):
                # Someone else reads now, or nobody did for a while: what is wrong is told anew.
                self._forget_everything()
                self.last_error = None
            else:
                self._pending = [
                    line for line in self._pending
                    if settings["servers"] is None or line["server"] in settings["servers"]
                ]
            self._changed()
            self._poke.set()

    async def remove(self) -> None:
        """Forget the bot, the chat and every choice."""
        async with self._lock:
            self._token, self.last_error = "", None
            self.settings = _default_settings()
            self._forget_everything()
            self._unsaved = False
            await self._db.execute(
                "DELETE FROM app_config WHERE key IN (?, ?, ?)",
                (_SETTINGS_KEY, _TOKEN_KEY, _STATE_KEY),
            )
            await self._db.commit()
            self._poke.set()

    async def find_chats(self) -> list[dict]:
        return await asyncio.to_thread(telegram.find_chats, self._token)

    async def send_test(self, lang: str) -> None:
        await asyncio.to_thread(
            telegram.send, self._token, self.settings["chat_id"], t("notify_test", lang)
        )
        self.last_error = None
        self._poke.set()  # what waits can go out now


def _read_json(raw: str | None) -> dict:
    try:
        value = json.loads(raw or "{}")
    except ValueError:
        return {}
    return value if isinstance(value, dict) else {}


# The languages of the app that write 3,3 V.
_COMMA = {"de", "es", "fr", "it", "nl", "pl", "pt", "ru"}


def _with_unit(value: float | None, unit: str | None) -> str | None:
    if value is None:
        return None
    return " ".join(p for p in (f"{value:g}", "°C" if unit == "C" else unit) if p)


def _in_words(line: dict, lang: str) -> str:
    """One line of a message, without the time."""
    def say(code: str, **values) -> str:
        return t(f"notify_{code}", lang).format(**values)

    code = line["code"]
    if code == "power":
        return say(f"power_{line['status']}")
    if code == "fans_kept":
        return say("fans_kept")
    if code == "fans_stopped":
        return say(
            "fans_stopped",
            reason=say(f"reason_{_SAME_REASON.get(line['reason'], line['reason'])}"),
            result=say(f"result_{line['result']}", speed=line["speed"]),
        )
    level = _LEVEL_NAMES[line["level"]]
    if code == "event":
        return say("event", level=say(level), text=line["text"])
    if code == "connection":
        return say("answers" if level == "normal" else "silent")
    if code == "fan_limit":
        text = say("fan_limit_over" if level == "normal" else "fan_limit")
    else:
        text = f"{line['name']}: {say(level)}"
    if line["value"]:
        def number(reading: str) -> str:
            return reading.replace(".", ",") if lang in _COMMA else reading

        text += f", {number(line['value'])}"
        if line.get("limit") and level != "normal":
            text += f" ({say('limit', value=number(line['limit']))})"
    return text


notifier = Notifier()
