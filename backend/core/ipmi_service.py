"""IPMI service abstraction — local subprocess or demo mock."""

from __future__ import annotations

import asyncio
import itertools
import logging
import os
import re
import signal
import tempfile
import time
from abc import ABC, abstractmethod
from contextlib import asynccontextmanager, suppress
from dataclasses import dataclass, field

from backend.core.ipmitool import (
    IpmitoolMissingError,
    report_missing,
    report_present,
)
from backend.core.ipmitool import program as ipmitool_program

logger = logging.getLogger("ipmideck.ipmi")

# === Bounds on what a BMC can hand back ===
#
# Every one of these is far above what real hardware produces and exists only so that a
# BMC which is broken, hostile, or answering with something other than what was asked
# cannot turn a poll cycle into unbounded memory. Each cap logs when it bites, naming the
# limit, because silently dropping a sensor could make a fan curve's source disappear and
# trip the fail-safe on a perfectly healthy machine.

# The largest realistic sensor dump is tens of kilobytes; this is roughly fifty times the
# worst legitimate case. Applied after the read completes: the read itself is bounded by
# the command timeout, not by this.
MAX_OUTPUT_BYTES = 4 * 1024 * 1024
# A reference two-socket server reports around 150 sensor entries; a large four-socket or
# blade chassis with expanders peaks near 500.
MAX_SENSOR_ENTRIES = 2000
# The event log is a fixed-size ring in hardware — 512 entries on the common controllers.
MAX_EVENT_ENTRIES = 5000
# Inventory dumps are tens of fields across a handful of devices.
MAX_INVENTORY_ENTRIES = 2000
# The event-log summary is a short key/value block.
MAX_SUMMARY_KEYS = 200
# Error text reaches an HTTP response body and a database column.
MAX_ERROR_MESSAGE_CHARS = 2000
# Semaphores kept for hosts that have been talked to. The credential-test endpoint accepts
# a free-form host, so this set is caller-influenced.
MAX_HOST_LOCKS = 256

# === Pace of the commands sent to one BMC ===
#
# How long a read waits before looking again whether the user's commands are done.
READ_RETRY_SECONDS = 0.05
# How long the reads stay out of the way after one of the user's commands. A change usually takes
# two in a row, for example manual control and then the speed, and a read between them would keep
# the second one waiting for as long as the read lasts.
AFTER_COMMAND_SECONDS = 0.1
# How long they stay out of the way once somebody is known to be about to send one.
HURRY_SECONDS = 2.0
# A read that takes long is stopped to let such a command through, and made again afterwards. Not
# more often than this in a minute: a BMC has few sessions, often five, and one that is cut off
# can stay taken for that long.
MAX_STOPPED_READS = 2
STOPPED_READS_SECONDS = 60.0
# What each further command of a series adds to the time the first one is given.
NEXT_COMMAND_SECONDS = 0.5
# How long a saved list of sensors is used before the BMC is asked for it again.
SENSOR_LIST_SECONDS = 15 * 60

# === Cipher suite ===
#
# ipmitool opens the session with suite 17 whenever the BMC lists it. Some BMCs list it and then
# refuse it (seen on a Supermicro H11SSL-i). Nothing has been sent to the BMC at that point, so the
# command can be made again with suite 3, which was ipmitool's own default before 1.8.19.
FALLBACK_CIPHER_SUITE = "3"
_SUITE_REFUSED_RE = re.compile(r"open session response message\s*:\s*invalid role", re.IGNORECASE)

# === Full mode of a Supermicro ===
#
# The mode is accepted at once, but the BMC sets the fans to 100% once more a moment later, over
# any speed it was given meanwhile. It does so each time the mode is sent, also when it is in it
# already. Up to 2 seconds were measured on an H11SSL-i.
FULL_MODE_SECONDS = 5.0
# A speed is read back after this long, the first time it follows the mode.
READ_BACK_SECONDS = 2.0


def _cap_stream(raw: bytes, host: str, stream: str) -> str:
    """Decode subprocess output, refusing to carry more than the cap downstream."""
    if len(raw) > MAX_OUTPUT_BYTES:
        logger.warning(
            "Discarded output past %d bytes from %s (%s): a BMC should never send this much",
            MAX_OUTPUT_BYTES, host, stream,
        )
        raw = raw[:MAX_OUTPUT_BYTES]
    return raw.decode(errors="replace")

# === 08-02 (D-09/D-10): data-driven per-vendor fan dispatch (VendorProfile table) ===
#
# The vendor-specific ipmitool `raw` operand sequences live in ONE place: VENDOR_PROFILES +
# the pure builder build_fan_argv(). set_fan_mode/set_fan_speed look the vendor up, build the
# argv list, then run the UNCHANGED Phase-5 classify/scan pipeline (see _run_fan_argv). Every
# byte below is a corroborated value from 08-RESEARCH "Vendor Command Matrix" — never a guess.
#
# Capability + tier (08-RESEARCH matrix; D-05/D-06/D-07/D-08):
#   dell        fan_capable=True,  tier=tested         (real R720 validation; Dell iDRAC raw 0x30 0x30)
#   supermicro  fan_capable=True,  tier=experimental   (X10+ 0x30 0x70 0x66; BOTH zones per D-07)
#   ibm         fan_capable=True,  tier=experimental   (canonical Sebagabones x3550-M4 0x3a 0x07 layout)
#   hpe         fan_capable=False, tier=monitoring_only (D-05: iLO exposes NO IPMI fan control)
#   lenovo      fan_capable=False, tier=monitoring_only (D-06 gate FAIL: no reliable in-band restore)
#   generic     fan_capable=False, tier=monitoring_only (unknown BMC — never attempt raw writes)


@dataclass(frozen=True)
class VendorProfile:
    """Static per-vendor fan-control capability descriptor (08-02, D-09).

    `fan_capable` gates whether ANY raw fan write is attempted; a False vendor makes
    set_fan_mode/set_fan_speed return FanWriteResult(kind="unsupported") without spawning.
    `tier` is the honest support level surfaced in the UI ("tested" | "experimental" |
    "monitoring_only") — matches the docs-site tiers (D-08).
    """

    vendor: str
    fan_capable: bool
    tier: str  # "tested" | "experimental" | "monitoring_only"


VENDOR_PROFILES: dict[str, VendorProfile] = {
    "dell": VendorProfile("dell", True, "tested"),
    "supermicro": VendorProfile("supermicro", True, "experimental"),
    "ibm": VendorProfile("ibm", True, "experimental"),
    "hpe": VendorProfile("hpe", False, "monitoring_only"),
    "lenovo": VendorProfile("lenovo", False, "monitoring_only"),
    "generic": VendorProfile("generic", False, "monitoring_only"),
}


def get_vendor_profile(vendor: str) -> VendorProfile:
    """Return the VendorProfile for `vendor` (case-insensitive); unknown -> generic.

    The API enum (server_routes.py Literal) already blocks unknown strings with a 422, so the
    generic fallback here is purely defensive (e.g. a legacy DB row that skipped migration)."""
    return VENDOR_PROFILES.get((vendor or "").lower(), VENDOR_PROFILES["generic"])


def is_fan_capable(vendor: str) -> bool:
    """True iff the vendor's fan PWM is reachable via a corroborated raw ipmitool sequence."""
    return get_vendor_profile(vendor).fan_capable


# How many separate fan controls are worth trying on each vendor. A control is what one command
# moves: a single fan on Dell, a zone of fans on Supermicro. The numbers are upper limits, not
# a count of what the server has: only trying them tells which exist and which fans they move.
# A vendor that is not listed gives every fan the same speed.
FAN_CONTROL_LIMIT = {"dell": 16, "supermicro": 4}


def has_fan_controls(vendor: str) -> bool:
    """True when parts of the fans of this vendor can be given different speeds."""
    return (vendor or "").lower() in FAN_CONTROL_LIMIT


def _duty_hex(duty: int) -> str:
    """Clamp a 0-100 duty percent then hex-encode it as ipmitool expects: 0x00-0x64."""
    return f"0x{max(0, min(100, duty)):02x}"


def build_fan_argv(
    vendor: str, op: str, *, manual: bool | None = None, duty: int | None = None,
    control: int | None = None,
) -> list[list[str]]:
    """Build the ipmitool `raw ...` operand list(s) for a vendor + operation (pure; no I/O).

    Returns 0..N argv operand-lists (each a `["raw", ...]` list):
      * fan_capable=False vendor            -> []  (caller emits kind="unsupported")
      * op="mode", manual=True/False        -> 0..N argv (IBM manual -> [] no-op; IBM restore -> 2 banks)
      * op="speed", duty=0..100             -> 1..N argv (Supermicro -> 2 zones; IBM -> 2 banks)
      * the same with control=N             -> 1 argv for that fan or zone (see FAN_CONTROL_LIMIT)

    Every byte is a corroborated 08-RESEARCH matrix value. Duty is clamped 0..100 then encoded
    0x00-0x64 (`_duty_hex`). This same builder feeds the demo argv echo (D-17, plan 08-04)."""
    profile = get_vendor_profile(vendor)
    if not profile.fan_capable:
        return []
    v = profile.vendor
    if op == "mode":
        if manual is None:
            raise ValueError("build_fan_argv(op='mode') requires manual=bool")
        if v == "dell":
            # 0x30 0x30 0x01 0x00 = manual; 0x01 = restore BMC auto.
            return [["raw", "0x30", "0x30", "0x01", "0x00" if manual else "0x01"]]
        if v == "supermicro":
            # 0x30 0x45 0x01 0x01 = Full (manual); 0x02 = Optimal (auto). Mode is board-global,
            # so a single Optimal write restores BOTH zones to BMC control (D-07).
            return [["raw", "0x30", "0x45", "0x01", "0x01" if manual else "0x02"]]
        if v == "ibm":
            if manual:
                # No standalone manual command — manual is entered by the speed write's
                # trailing 0x00 (see the speed argv below), so mode-manual is a no-op.
                return []
            # Restore BMC auto on BOTH banks (trailing 0x01 = restore). Canonical x3550-M4 layout.
            return [
                ["raw", "0x3a", "0x07", "0x01", "0xff", "0x01"],
                ["raw", "0x3a", "0x07", "0x02", "0xff", "0x01"],
            ]
    elif op == "speed":
        if duty is None:
            raise ValueError("build_fan_argv(op='speed') requires duty=int")
        dh = _duty_hex(duty)
        if control is not None:
            if not has_fan_controls(v):
                return []
            if v == "dell":
                # The third byte names one fan, counted from 0, in place of 0xff (all fans).
                return [["raw", "0x30", "0x30", "0x02", f"0x{control:02x}", dh]]
            return [["raw", "0x30", "0x70", "0x66", "0x01", f"0x{control:02x}", dh]]
        if v == "dell":
            # 0x30 0x30 0x02 0xff <duty> = set all fans.
            return [["raw", "0x30", "0x30", "0x02", "0xff", dh]]
        if v == "supermicro":
            # Write the SAME duty to BOTH zones each tick: 0x00 (CPU) then 0x01 (peripheral) — D-07.
            return [
                ["raw", "0x30", "0x70", "0x66", "0x01", "0x00", dh],
                ["raw", "0x30", "0x70", "0x66", "0x01", "0x01", dh],
            ]
        if v == "ibm":
            # Both banks, trailing 0x00 = manual (canonical Sebagabones x3550-M4 layout ONLY —
            # never mix source layouts, per 08-RESEARCH IBM caveat).
            return [
                ["raw", "0x3a", "0x07", "0x01", dh, "0x00"],
                ["raw", "0x3a", "0x07", "0x02", dh, "0x00"],
            ]
    raise ValueError(f"build_fan_argv: unknown op {op!r}")


# Legacy name, now DERIVED from the table so any existing reference stays valid
# (= {"dell", "supermicro", "ibm"} — the fan-capable vendors).
_SUPPORTED_FAN_VENDORS = {v for v, p in VENDOR_PROFILES.items() if p.fan_capable}


# === P0-3 (FANPILOT-READBACK): fan-write completion-code classification ===
#
# ipmitool surfaces an IPMI completion code on stderr as a line of the exact form:
#   Unable to send RAW command (channel=0x0 netfn=0x30 lun=0x0 cmd=0x30 rsp=0xNN): <text>
# (`lib/ipmi_raw.c`). The current `_exec` already raises RuntimeError carrying that whole
# stderr line, so we classify off the MACHINE-STABLE `rsp=0x..` token — NOT the process exit
# code, which ipmitool historically returned as 0 even on raw failures (05-RESEARCH Pitfall 2 /
# ipmitool issue #97). The 2-hex code is vendor-stable; the human text may be localized.
_RSP_RE = re.compile(r"rsp=0x([0-9a-fA-F]{2})")
# Hard rejects — no point retrying (privilege/lockout, malformed payload, disabled command).
_HARD_CCODES = {"d4", "d5", "d6", "c7", "c1", "cc", "c9"}
# Transient — BMC busy / unspecified; safe to retry (bounded).
_TRANSIENT_CCODES = {"c0", "ff"}


@dataclass(frozen=True)
class FanWriteResult:
    """Structured outcome of a fan-write (set_fan_mode / set_fan_speed).

    ok=True only on a confirmed-accepted write. On failure, `kind` is one of
    "rejected" (hard completion-code reject — do NOT retry), "transient" (BMC busy /
    session / timeout — retry bounded) or "unsupported" (vendor cannot be controlled
    over IPMI — no retry, no IPMI fail-safe possible). `ccode` is the 2-hex completion
    code when one was present (else None). `detail` is a human message for the command
    log / alert.
    """

    ok: bool
    kind: str  # "ok" | "rejected" | "transient" | "unsupported"
    ccode: str | None  # e.g. "d4", or None for session-layer / timeout / unsupported
    detail: str  # human message for command_log / alert


def classify_ipmi_error(exc: Exception) -> FanWriteResult:
    """Map an ipmitool failure exception to a structured FanWriteResult.

    Decision tree (05-RESEARCH §"P0-3 Completion-Code Classification"):
      1. TimeoutError                         -> transient (no completion code)
      2. message carries `rsp=0x<code>`:
           code in _TRANSIENT_CCODES (c0/ff)  -> transient
           else (hard ccodes OR unknown code) -> rejected (carry the ccode, surface it)
      3. no rsp token (session / network)     -> transient
    """
    if isinstance(exc, TimeoutError):
        return FanWriteResult(False, "transient", None, str(exc))
    msg = str(exc)
    m = _RSP_RE.search(msg)
    if m:
        code = m.group(1).lower()
        if code in _TRANSIENT_CCODES:
            return FanWriteResult(False, "transient", code, msg)
        # _HARD_CCODES OR an unknown code: treat as a hard reject so it surfaces.
        return FanWriteResult(False, "rejected", code, msg)
    # No rsp=0x token: session-establish failure / network layer -> transient.
    return FanWriteResult(False, "transient", None, msg)


def _scan_write_response(text: str) -> FanWriteResult | None:
    """Return a classified FanWriteResult if `text` carries an IPMI completion code
    (rsp=0xNN), else None. ipmitool can exit 0 yet print a raw-command rejection on
    stdout/stderr (05-RESEARCH Pitfall 2 / C1). Scanning the fan-write OUTPUT — not just
    exceptions — closes the exit-0 false-success hole. Fan-write methods only; generic
    commands are untouched."""
    m = _RSP_RE.search(text or "")
    if m is None:
        return None
    # Reuse the single classifier so c0/ff -> transient, hard/unknown -> rejected.
    return classify_ipmi_error(RuntimeError(text))


# === 08-02 (Pitfall 2): multi-write worst-of fold + bounded transient retry ===
#
# A vendor op can issue MORE than one raw write (Supermicro 2 zones, IBM 2 banks). A partial
# failure (one zone/bank rejected or transient) must NEVER fold to a false ok while half the
# board is uncontrolled. We fold the per-write FanWriteResults to the WORST outcome by this
# severity ladder, and retry the WHOLE argv list when the fold is transient (mirror the loop's
# C2 "retry BOTH writes" rule so a transient never masks a still-uncontrolled bank).
_FAN_RESULT_SEVERITY = {"ok": 0, "transient": 1, "unsupported": 2, "rejected": 3}
# Bounded whole-list retries for a TRANSIENT fan write. Total tries incl. the first; a small
# local bound (the loop-level `_apply_fan_write` retry remains the outer safety net).
_ARGV_RETRY_ATTEMPTS = 3


def _worse_fan_result(current: FanWriteResult | None, new: FanWriteResult) -> FanWriteResult:
    """Fold two FanWriteResults to the worst-of (rejected > unsupported > transient > ok).

    A rejected/transient on ANY write outranks an ok, so the overall op is never a false ok
    while a zone/bank is uncontrolled. The worst result's own ccode/detail is preserved."""
    if current is None:
        return new
    if _FAN_RESULT_SEVERITY.get(new.kind, 3) > _FAN_RESULT_SEVERITY.get(current.kind, 3):
        return new
    return current


class IPMIService(ABC):
    """Abstract IPMI interface. Implementations: Local (ipmitool) or Demo (mock)."""

    def forget_host(self, host: str) -> None:
        """Release any per-host state for an address that is no longer configured.

        No-op by default; implementations that keep per-host state override it.
        """

    async def stop(self) -> None:
        """End what runs in the background, so that nothing keeps a BMC busy at shutdown."""

    def hurry(self, host: str) -> None:
        """Say that a command somebody is waiting for is about to be sent to this BMC.

        No-op by default; an implementation whose reads take long has them give way.
        """

    async def set_fans(
        self, host: str, user: str, password: str, every: int | None,
        each: dict[int, int] | None = None, vendor: str = "dell",
    ) -> FanWriteResult:
        """Take the fans from the BMC and give them their speed.

        ``every`` goes to all of them, then ``each`` ({fan control: percent}) to single ones.
        The outcome is the worst of all: what refuses the manual mode has not taken a speed.
        """
        login = (host, user, password)
        results = [await self.set_fan_mode(*login, manual=True, vendor=vendor)]
        if every is not None:
            results.append(await self.set_fan_speed(*login, every, vendor=vendor))
        if each and all(r.ok for r in results):
            results.append(await self.set_fan_speeds(*login, each, vendor=vendor))
        worst = results[0]
        for result in results[1:]:
            worst = _worse_fan_result(worst, result)
        if worst.ok:
            return FanWriteResult(True, "ok", None, "; ".join(r.detail for r in results if r.detail))
        return worst

    @abstractmethod
    async def get_sensor_readings(self, host: str, user: str, password: str) -> list[dict]:
        ...

    @abstractmethod
    async def get_power_status(self, host: str, user: str, password: str) -> str:
        ...

    @abstractmethod
    async def power_command(self, host: str, user: str, password: str, action: str) -> str:
        ...

    @abstractmethod
    async def set_fan_mode(
        self, host: str, user: str, password: str, manual: bool, vendor: str = "dell"
    ) -> FanWriteResult:
        ...

    @abstractmethod
    async def set_fan_speed(
        self, host: str, user: str, password: str, speed_pct: int, vendor: str = "dell"
    ) -> FanWriteResult:
        ...

    @abstractmethod
    async def set_fan_speeds(
        self, host: str, user: str, password: str, speeds: dict[int, int], vendor: str = "dell"
    ) -> FanWriteResult:
        """Give each fan control its own speed: {control: percent}. See FAN_CONTROL_LIMIT."""

    @abstractmethod
    async def get_sel(self, host: str, user: str, password: str) -> list[dict]:
        ...

    @abstractmethod
    async def get_sel_info(self, host: str, user: str, password: str) -> dict:
        ...

    @abstractmethod
    async def clear_sel(self, host: str, user: str, password: str) -> None:
        ...

    @abstractmethod
    async def get_fru(self, host: str, user: str, password: str) -> list[dict]:
        ...

    @abstractmethod
    async def raw_command(self, host: str, user: str, password: str, args: list[str]) -> str:
        ...


class _HostLock(asyncio.Semaphore):
    """One command at a time for a BMC, the user's commands ahead of the periodic reads."""

    def __init__(self) -> None:
        super().__init__(1)
        self._commands_waiting = 0
        self._reads_from = 0.0
        self._long_read: asyncio.subprocess.Process | None = None
        self._stopped_reads: list[float] = []  # when, for the last ones
        self._stopping_read = False

    def hurry(self) -> None:
        """Keep the reads back for a moment. One going on that takes long is stopped."""
        self._reads_from = max(self._reads_from, time.monotonic() + HURRY_SECONDS)
        self._stop_long_read()

    def _stop_long_read(self) -> None:
        now = time.monotonic()
        recent = [t for t in self._stopped_reads if now - t < STOPPED_READS_SECONDS]
        if self._long_read and not self._stopping_read and len(recent) < MAX_STOPPED_READS:
            self._stopped_reads = [*recent, now]
            self._stopping_read = True
            _stop_early(self._long_read)

    def long_read_started(self, proc: asyncio.subprocess.Process) -> None:
        self._long_read, self._stopping_read = proc, False
        if time.monotonic() < self._reads_from:  # hurry() was called while it was starting
            self._stop_long_read()

    def long_read_ended(self) -> bool:
        """True when it was stopped, and has to be made again."""
        stopped = self._stopping_read
        self._long_read, self._stopping_read = None, False
        return stopped

    @asynccontextmanager
    async def turn(self, is_command: bool):
        if is_command:
            self._commands_waiting += 1
            try:
                await self.acquire()
            finally:
                self._commands_waiting -= 1
        else:
            await self.acquire()
            while self._commands_waiting or time.monotonic() < self._reads_from:
                self.release()
                await asyncio.sleep(READ_RETRY_SECONDS)
                await self.acquire()
        try:
            yield self
        finally:
            if is_command:
                self._reads_from = time.monotonic() + AFTER_COMMAND_SECONDS
            self.release()


def _is_command(args: list[str]) -> bool:
    """True for what changes the server: fan writes, one or a series, and power actions."""
    return args[0] in ("raw", "exec") or (args[:2] == ["chassis", "power"] and args[2] != "status")


def _is_long_read(args: list[str]) -> bool:
    """True for what makes the BMC send the whole list of its sensors, or of its parts."""
    return args[0] in ("sdr", "fru") or args[:2] == ["sel", "elist"]


def _kill(proc: asyncio.subprocess.Process) -> None:
    if proc.returncode is None:
        with suppress(ProcessLookupError):  # it can end right in between
            proc.kill()


def _stop_early(proc: asyncio.subprocess.Process) -> None:
    """End ipmitool half way. On an interrupt it closes its session first; Windows has none."""
    if os.name == "nt":
        _kill(proc)
    elif proc.returncode is None:
        with suppress(ProcessLookupError):
            proc.send_signal(signal.SIGINT)
        asyncio.get_running_loop().call_later(1.0, _kill, proc)


@dataclass
class _SensorList:
    """What is known about the list of sensors of one BMC."""

    # The sensors of the last full read, to tell whether the saved copy still gives them all. Not
    # by name: a processor's name depends on whether it has a reading at the moment.
    ids: list[tuple[str, str]] = field(default_factory=list)
    # The saved copy. Empty when there is none, and the sensors are read in full until `until`.
    path: str = ""
    # Set once a read made with the copy has given every sensor.
    proven: bool = False
    until: float = 0.0
    power: str = ""
    # The copy being made. Kept here because the event loop holds only a weak reference to it.
    saving: asyncio.Task | None = None


def _sensor_ids(sensors: list[dict]) -> list[tuple[str, str]]:
    return [(s["sensor_id"], s["entity"]) for s in sensors]


class LocalIPMIService(IPMIService):
    """Executes ipmitool via subprocess."""

    def __init__(self, timeout: int = 10):
        self.timeout = timeout
        self._host_locks: dict[str, _HostLock] = {}
        self._sensor_lists: dict[str, _SensorList] = {}
        # The hosts that answer only with FALLBACK_CIPHER_SUITE.
        self._fallback_suite_hosts: set[str] = set()
        # When each Supermicro was last sent the Full mode, unless it was given its fans back since.
        self._full_mode_at: dict[str, float] = {}
        self._saving: set[asyncio.Task] = set()
        self._stopping = False
        self._series = itertools.count()
        # For the files ipmitool writes and reads. Removed when the process ends.
        self._files: tempfile.TemporaryDirectory | None = None

    def _get_host_lock(self, host: str) -> _HostLock:
        """Return a per-host semaphore (max 1 concurrent call per BMC)."""
        if host not in self._host_locks:
            if len(self._host_locks) >= MAX_HOST_LOCKS:
                self._evict_idle_host_locks()
            self._host_locks[host] = _HostLock()
        return self._host_locks[host]

    def _evict_idle_host_locks(self) -> None:
        """Drop semaphores nobody is holding.

        A held semaphore is never dropped: it is the only thing keeping two commands from
        reaching the same BMC at once, and BMCs handle that badly.
        """
        idle = [host for host, sem in self._host_locks.items() if not sem.locked()]
        for host in idle:
            del self._host_locks[host]
        if idle:
            logger.debug("Released %d idle per-host locks", len(idle))

    def forget_host(self, host: str) -> None:
        """Drop what is kept about a host that is no longer configured."""
        self._sensor_lists.pop(host, None)
        self._fallback_suite_hosts.discard(host)
        self._full_mode_at.pop(host, None)
        sem = self._host_locks.get(host)
        if sem is not None and not sem.locked():
            del self._host_locks[host]

    def _remember_fallback_suite(self, host: str) -> None:
        # Bounded like the locks, for the same reason. Losing it costs one more try per host.
        if len(self._fallback_suite_hosts) >= MAX_HOST_LOCKS:
            self._fallback_suite_hosts.clear()
        self._fallback_suite_hosts.add(host)
        logger.warning(
            "%s lists cipher suite 17 but refuses it; using suite %s", host, FALLBACK_CIPHER_SUITE
        )

    async def stop(self) -> None:
        """Saving a sensor list can take longer than the app is given to give the fans back."""
        self._stopping = True
        saving = set(self._saving)
        for task in saving:
            task.cancel()
        if saving:
            await asyncio.wait(saving)

    def _file(self, name: str) -> str:
        if self._files is None:
            self._files = tempfile.TemporaryDirectory(prefix="ipmideck-")
        return os.path.join(self._files.name, name)

    def hurry(self, host: str) -> None:
        if lock := self._host_locks.get(host):
            lock.hurry()

    async def _exec_capture(
        self, host: str, user: str, password: str, args: list[str], more_seconds: float = 0.0
    ) -> tuple[str, str]:
        # Full spawn/kill-reap/-E body. Returns (stdout, stderr) on rc==0 so callers that need
        # BOTH streams (the fan-write methods, for the C1 exit-0 completion-code scan) get them;
        # RAISES RuntimeError on rc!=0 exactly as `_exec` always has. `_exec` is now a thin
        # delegator (returns stdout only) so the ~20 existing callers keep their contract.
        # Only the genuine subprocess SPAWN (asyncio.create_subprocess_exec) is `# pragma: no cover`
        # — it needs a real ipmitool binary + reachable BMC. The kill+reap / error-message branches
        # below ARE exercised by tests/unit/test_ipmi_service.py, which monkeypatches
        # create_subprocess_exec to return a fake proc (timeout / cancel / happy / error paths), so
        # the D-16 lifecycle + D-18 message fallback stay covered and ipmi_service.py stays >= 80.
        # Rider S (SEC-IPMI-PWD-ENV): the password NEVER appears on argv (so it can't show up
        # in `ps`). ipmitool `-E` reads it from the IPMITOOL_PASSWORD environment variable, which
        # we inject ONLY into this child's environment (os.environ.copy() preserves PATH /
        # SystemRoot) — never `os.environ[...] = ...`, which would leak the secret process-wide
        # to every other coroutine. NOTE: the password is still in the child's /proc/<pid>/environ
        # (same-UID/root visibility) — an accepted, documented residual vs the `ps` argv leak (C14).
        # Mitigation policy for the residual: do NOT log IPMITOOL_PASSWORD, do NOT export it
        # process-wide (the os.environ.copy() above keeps it scoped to this child). The longer
        # rationale lives in the 05-RESEARCH Rider-S section (local-only / gitignored doc).
        # Empty-password gotcha (05-RESEARCH Pitfall 3): ipmitool accepts IPMITOOL_PASSWORD=""
        # and silently authenticates with an empty password. If decryption ever yields a falsy
        # value, refuse here — BEFORE spawning — rather than auth with "".
        if not password:
            raise RuntimeError("empty BMC password after decrypt; refusing to auth with -E")
        child_env = os.environ.copy()  # preserve PATH (+ SystemRoot on Windows)
        child_env["IPMITOOL_PASSWORD"] = password  # inject ONLY for this child
        logger.debug("Executing: ipmitool -I lanplus -H %s -U %s ... %s", host, user, " ".join(args))
        timeout = self.timeout + more_seconds
        fallback = host in self._fallback_suite_hosts
        while True:
            suite = ["-C", FALLBACK_CIPHER_SUITE] if fallback else []
            cmd = [
                ipmitool_program(), "-I", "lanplus", *suite, "-H", host, "-U", user, "-E", *args
            ]
            try:
                async with self._get_host_lock(host).turn(_is_command(args)) as lock:
                    answer = await self._run_ipmitool(cmd, child_env, host, timeout, lock, args)
            except RuntimeError as e:
                if not _SUITE_REFUSED_RE.search(str(e)):
                    raise
                if fallback:
                    # Not this one either: the next command lets ipmitool choose again.
                    self._fallback_suite_hosts.discard(host)
                    raise
                fallback = True
                continue
            if answer is None:
                continue
            if fallback and host not in self._fallback_suite_hosts:
                self._remember_fallback_suite(host)
            return answer

    async def _run_ipmitool(
        self, cmd: list[str], child_env: dict[str, str], host: str, timeout: float,
        lock: _HostLock, args: list[str],
    ) -> tuple[str, str] | None:
        """Run it once. None when it was stopped to let a command through: to be made again."""
        try:
            proc = await asyncio.create_subprocess_exec(  # pragma: no cover
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=child_env,
            )
        except FileNotFoundError:
            # The OS error names neither the program nor the fix ("[WinError 2] The
            # system cannot find the file specified"), and it would reach the UI and the
            # log as-is. Say what is missing, once, and raise something callers can tell
            # apart from a BMC that did not answer.
            report_missing()
            raise IpmitoolMissingError() from None
        report_present()
        if long_read := _is_long_read(args):
            lock.long_read_started(proc)
        stopped = False
        try:
            stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=timeout)
        except asyncio.TimeoutError:
            raise TimeoutError(f"ipmitool timed out after {timeout:g}s")
        finally:
            if long_read:
                stopped = lock.long_read_ended()
            # Always terminate and reap: on success, on timeout and when cancelled.
            # There is NO `except CancelledError`, so cancellation propagates after cleanup.
            # REVIEWS HIGH-2: guard BOTH kill() and wait() — the child can exit between the
            # `returncode is None` check and kill(), raising ProcessLookupError from kill().
            if proc.returncode is None:
                try:
                    proc.kill()
                    await proc.wait()
                except ProcessLookupError:
                    pass
        if proc.returncode != 0 and stopped:
            return None
        if proc.returncode != 0:
            # stderr or stdout, so that code 255 (no BMC session left) is legible.
            msg = stderr.decode().strip() or stdout.decode().strip() or "(no output)"
            # This string reaches an HTTP response body and a log column, so a BMC
            # answering with megabytes of noise on a failure would carry all of it
            # into the database.
            if len(msg) > MAX_ERROR_MESSAGE_CHARS:
                msg = msg[:MAX_ERROR_MESSAGE_CHARS] + " … (truncated)"
            raise RuntimeError(f"ipmitool error (code {proc.returncode}): {msg}")
        return (
            _cap_stream(stdout, host, "stdout"),
            _cap_stream(stderr, host, "stderr"),
        )

    async def _exec(self, host: str, user: str, password: str, args: list[str]) -> str:
        # Thin delegator: preserves the historical contract (returns stdout str, raises on rc!=0)
        # so every NON-fan-write caller and the sel/fru/power/sensor `_exec` stubs keep working
        # unchanged. The fan-write methods call `_exec_capture` directly (they need stderr too).
        stdout, _stderr = await self._exec_capture(host, user, password, args)
        return stdout

    async def get_sensor_readings(self, host: str, user: str, password: str) -> list[dict]:
        # ipmitool asks the BMC for the whole list of its sensors on every run, and that takes most
        # of the time of a read. With a copy of the list on disk it asks only for the values.
        known = self._sensor_lists.get(host)
        if known and known.saving:
            # It is ahead in the queue anyway, and makes this read a short one.
            await asyncio.wait({known.saving})
        if known and known.path and time.monotonic() < known.until:
            try:
                output = await self._exec(host, user, password, ["-S", known.path, "sdr", "elist"])
            except Exception:
                # Once the copy has worked, a failure is the BMC's or the network's.
                if not known.proven:
                    self._read_in_full(known)
                raise
            sensors = _parse_sdr_elist(output)
            if _sensor_ids(sensors) == known.ids:
                known.proven = True
                return sensors
            logger.info("The saved sensor list of %s no longer matches; reading it again", host)
            self._read_in_full(known)

        output = await self._exec(host, user, password, ["sdr", "elist"])
        sensors = _parse_sdr_elist(output)
        if sensors:
            known = self._sensor_lists.setdefault(host, _SensorList())
            known.ids = _sensor_ids(sensors)
            if time.monotonic() >= known.until and not self._stopping:
                known.until = time.monotonic() + SENSOR_LIST_SECONDS
                known.path, known.proven = "", False
                known.saving = asyncio.create_task(
                    self._save_sensor_list(host, user, password, known)
                )
                self._saving.add(known.saving)
                known.saving.add_done_callback(self._saving.discard)
        return sensors

    @staticmethod
    def _read_in_full(known: _SensorList) -> None:
        """Put the saved copy aside for a while."""
        known.path, known.proven = "", False
        known.until = time.monotonic() + SENSOR_LIST_SECONDS

    async def _save_sensor_list(
        self, host: str, user: str, password: str, known: _SensorList
    ) -> None:
        """Have ipmitool write the BMC's sensor list to a file. Without it reads stay in full."""
        until = known.until
        try:
            path = self._file(re.sub(r"[^\w.-]", "_", host))
            await self._exec(host, user, password, ["sdr", "dump", path])
        except Exception as e:
            logger.info("Could not save the sensor list of %s: %r", host, e)
        else:
            # Unless the server was switched on or off in the meantime.
            if known.until == until:
                known.path = path
        finally:
            known.saving = None

    async def get_power_status(self, host: str, user: str, password: str) -> str:
        output = await self._exec(host, user, password, ["chassis", "power", "status"])
        status = "unknown"
        if "is on" in output.lower():
            status = "on"
        elif "is off" in output.lower():
            status = "off"
        known = self._sensor_lists.get(host)
        if known and status != "unknown" and known.power != status:
            # Some BMCs add the sensors of a component only once the server has started.
            if known.power:
                self._read_in_full(known)
            known.power = status
        return status

    async def power_command(self, host: str, user: str, password: str, action: str) -> str:
        valid = {"on", "off", "soft", "reset", "cycle", "status"}
        if action not in valid:
            raise ValueError(f"Invalid power action: {action}")
        self.hurry(host)
        output = await self._exec(host, user, password, ["chassis", "power", action])
        return output.strip()

    async def _run_series(
        self, host: str, user: str, password: str, argv_list: list[list[str]]
    ) -> FanWriteResult:
        """Run several commands in one session. Opening it is most of the time of a command, so
        this takes about as long as one of them. The outcome is the worst of all."""
        path = self._file(f"series-{next(self._series)}")
        try:
            with open(path, "w", encoding="ascii", newline="\n") as f:
                f.writelines(" ".join(args) + "\n" for args in argv_list)
            out, err = await self._exec_capture(
                host, user, password, ["exec", path], NEXT_COMMAND_SECONDS * (len(argv_list) - 1)
            )
        except TimeoutError as e:
            return classify_ipmi_error(e)
        except Exception as e:
            text = str(e)
        else:
            # Older versions report only how the last command went, so the text is what counts.
            text = f"{err}\n{out}"
            if "unable to" not in text.lower() and not _RSP_RE.search(text):
                return FanWriteResult(True, "ok", None, "")
        finally:
            with suppress(OSError):
                os.remove(path)
        worst = None
        for line in text.splitlines():
            if refused := _scan_write_response(line):
                worst = _worse_fan_result(worst, refused)
        return worst or classify_ipmi_error(RuntimeError(text.strip()))

    async def _run_fan_argv(
        self, host: str, user: str, password: str, argv_list: list[list[str]],
        attempts: int = _ARGV_RETRY_ATTEMPTS,
    ) -> FanWriteResult:
        """Issue each argv in `argv_list` through the UNCHANGED Phase-5 per-command pipeline,
        fold worst-of, and retry the WHOLE list on a transient (bounded — Pitfall 1/2).

        Single-write vendors (Dell) pass a 1-element list -> behavior identical to Phase 5.
        Multi-write vendors (Supermicro 2 zones, IBM 2 banks) fold every write to the worst
        outcome, so a rejected/transient on ANY write is never a false ok while a bank is
        uncontrolled. The classify/scan/except lines below are byte-identical to Phase 5;
        only their placement (inside the per-argv loop) changed (D-09)."""

        async def _run_once() -> FanWriteResult:
            worst: FanWriteResult | None = None
            for args in argv_list:
                try:
                    out, err = await self._exec_capture(host, user, password, args)
                except Exception as e:  # classify rejected/transient — never a false success.
                    res = classify_ipmi_error(e)
                else:
                    # C1 / 05-RESEARCH Pitfall 2: ipmitool can exit 0 yet print a completion
                    # code -> scan both streams so an exit-0 rejection is never a false ok.
                    res = _scan_write_response(err) or _scan_write_response(out)
                    if res is None:
                        res = FanWriteResult(True, "ok", None, "")
                worst = _worse_fan_result(worst, res)
                if res.kind == "transient" and res.ccode is None and len(argv_list) > 2:
                    break  # no answer at all: a long series must not cost one timeout each
            return worst or FanWriteResult(True, "ok", None, "")

        result = await _run_once()
        # C2: a transient on any write retries the WHOLE list (both zones/banks), bounded.
        attempt = 1
        while not result.ok and result.kind == "transient" and attempt < attempts:
            await asyncio.sleep(0.1 * attempt)
            result = await _run_once()
            attempt += 1
        return result

    async def set_fan_mode(
        self, host: str, user: str, password: str, manual: bool, vendor: str = "dell"
    ) -> FanWriteResult:
        # 08-02 (D-09): data-driven dispatch. Default vendor="dell" keeps existing call sites
        # (which pass NO vendor kwarg) valid (Decision G).
        vendor = (vendor or "dell").lower()
        if not is_fan_capable(vendor):
            # P0-3 / D-05: unsupported vendor can't be controlled over IPMI — no retry, no IPMI
            # fail-safe possible. Structured result (not a raise) so loop/route handle it uniformly.
            return FanWriteResult(
                False,
                "unsupported",
                None,
                f"Fan control not supported for vendor '{vendor}' "
                f"(supported: {sorted(_SUPPORTED_FAN_VENDORS)})",
            )
        argv_list = build_fan_argv(vendor, "mode", manual=manual)
        if not argv_list:
            # IBM manual-mode is a no-op: manual is entered by the speed write's trailing 0x00.
            return FanWriteResult(True, "ok", None, "")
        result = await self._run_fan_argv(host, user, password, argv_list)
        if vendor == "supermicro":
            if manual:
                self._note_full_mode(host)
            elif result.ok:
                self._full_mode_at.pop(host, None)
        return result

    def _note_full_mode(self, host: str) -> None:
        # Bounded like the locks, for the same reason.
        if host not in self._full_mode_at and len(self._full_mode_at) >= MAX_HOST_LOCKS:
            self._full_mode_at.clear()
        self._full_mode_at[host] = time.monotonic()

    async def _full_mode_settled(self, host: str) -> None:
        """Wait until a Supermicro put in Full mode has stopped changing the speed by itself."""
        sent = self._full_mode_at.get(host)
        if sent is not None and (left := sent + FULL_MODE_SECONDS - time.monotonic()) > 0:
            await asyncio.sleep(left)

    async def _take_supermicro(
        self, host: str, user: str, password: str
    ) -> tuple[FanWriteResult, bool]:
        """Put the BMC in Full mode, unless it is in it. Returns the outcome, and if it was sent."""
        for attempt in range(1, _ARGV_RETRY_ATTEMPTS):
            try:
                out, _err = await self._exec_capture(
                    host, user, password, ["raw", "0x30", "0x45", "0x00"]
                )
                mode = out.split()
                break
            except Exception as e:
                failed = classify_ipmi_error(e)
                if failed.kind != "transient":
                    mode = []
                    break
                if attempt == _ARGV_RETRY_ATTEMPTS - 1:
                    return failed, False
                await asyncio.sleep(0.1 * attempt)
        # A board that does not say its mode is taken to be in the one it was last sent.
        full = mode == ["01"] if len(mode) == 1 else host in self._full_mode_at
        if full:
            return FanWriteResult(True, "ok", None, ""), False
        return await self.set_fan_mode(host, user, password, True, "supermicro"), True

    async def _at_full_speed(
        self, host: str, user: str, password: str, argv_list: list[list[str]]
    ) -> bool:
        """True when a zone that was given less is at 100%. False also when the BMC does not say."""
        asked = {args[5]: args[6] for args in argv_list}
        zone = next(zone for zone, duty in asked.items() if duty != _duty_hex(100))
        try:
            out, _err = await self._exec_capture(
                host, user, password, ["raw", "0x30", "0x70", "0x66", "0x00", zone]
            )
        except Exception:
            return False
        return out.split() == ["64"]

    async def _set_supermicro_speeds(
        self, host: str, user: str, password: str, argv_list: list[list[str]]
    ) -> FanWriteResult:
        """Send speeds below 100% so that they last: see FULL_MODE_SECONDS."""
        result, mode_sent = await self._take_supermicro(host, user, password)
        if not result.ok:
            return result
        await self._full_mode_settled(host)
        result = await self._send_together(host, user, password, argv_list)
        if not mode_sent:
            return result
        for again in (True, False):
            if not result.ok:
                return result
            await asyncio.sleep(READ_BACK_SECONDS)
            if not await self._at_full_speed(host, user, password, argv_list):
                return result
            if again:
                result = await self._send_together(host, user, password, argv_list)
        return FanWriteResult(
            False, "rejected", None, "The BMC puts the fans back to full speed by itself"
        )

    async def _send_together(
        self, host: str, user: str, password: str, argv_list: list[list[str]]
    ) -> FanWriteResult:
        result = await self._run_series(host, user, password, argv_list)
        if result.kind == "transient":
            # A BMC that was busy, or an ipmitool that cannot do it: now one command at a time.
            result = await self._run_fan_argv(
                host, user, password, argv_list, _ARGV_RETRY_ATTEMPTS - 1
            )
        return result

    async def set_fans(
        self, host: str, user: str, password: str, every: int | None,
        each: dict[int, int] | None = None, vendor: str = "dell",
    ) -> FanWriteResult:
        vendor = (vendor or "dell").lower()
        if not is_fan_capable(vendor) or (each and not has_fan_controls(vendor)):
            return await super().set_fans(host, user, password, every, each, vendor)  # says why
        speeds = []
        if every is not None:
            speeds += build_fan_argv(vendor, "speed", duty=every)
        for control, duty in (each or {}).items():
            speeds += build_fan_argv(vendor, "speed", duty=duty, control=control)
        supermicro = vendor == "supermicro"
        # The last speed a zone is given is the one that counts.
        if supermicro and set({a[5]: a[6] for a in speeds}.values()) - {_duty_hex(100)}:
            return await self._set_supermicro_speeds(host, user, password, speeds)
        # Full speed needs no wait: it is what the Full mode of a Supermicro gives anyway.
        argv_list = build_fan_argv(vendor, "mode", manual=True) + speeds
        result = await self._send_together(host, user, password, argv_list)
        if supermicro:
            self._note_full_mode(host)
        return result

    async def set_fan_speed(
        self, host: str, user: str, password: str, speed_pct: int, vendor: str = "dell"
    ) -> FanWriteResult:
        # 08-02 (D-09): data-driven dispatch. Default vendor="dell" (Decision G).
        vendor = (vendor or "dell").lower()
        if not is_fan_capable(vendor):
            # P0-3 / D-05: unsupported vendor — alert-only, no IPMI fail-safe possible.
            return FanWriteResult(
                False,
                "unsupported",
                None,
                f"Fan speed not supported for vendor '{vendor}' "
                f"(supported: {sorted(_SUPPORTED_FAN_VENDORS)})",
            )
        argv_list = build_fan_argv(vendor, "speed", duty=speed_pct)
        if not argv_list:
            # Defensive: a fan-capable vendor with no speed argv (none today) is a no-op ok.
            return FanWriteResult(True, "ok", None, "")
        if vendor == "supermicro" and speed_pct < 100:
            await self._full_mode_settled(host)
        return await self._run_fan_argv(host, user, password, argv_list)

    async def set_fan_speeds(
        self, host: str, user: str, password: str, speeds: dict[int, int], vendor: str = "dell"
    ) -> FanWriteResult:
        if not has_fan_controls(vendor):
            return FanWriteResult(
                False, "unsupported", None, f"'{vendor}' gives every fan the same speed"
            )
        if vendor.lower() == "supermicro" and min(speeds.values(), default=100) < 100:
            await self._full_mode_settled(host)
        for control, duty in speeds.items():
            argv_list = build_fan_argv(vendor, "speed", duty=duty, control=control)
            result = await self._run_fan_argv(host, user, password, argv_list)
            if not result.ok:
                # Stop here: the caller decides for the whole server, and a BMC that does not
                # answer must not cost one timeout per fan.
                return result
        return FanWriteResult(True, "ok", None, "")

    async def get_sel(self, host: str, user: str, password: str) -> list[dict]:
        # The names of the sensors come from the same list the readings use.
        known = self._sensor_lists.get(host)
        saved = ["-S", known.path] if known and known.proven else []
        output = await self._exec(host, user, password, [*saved, "sel", "elist"])
        return _parse_sel(output)

    async def get_sel_info(self, host: str, user: str, password: str) -> dict:
        output = await self._exec(host, user, password, ["sel", "info"])
        return _parse_sel_info(output)

    async def clear_sel(self, host: str, user: str, password: str) -> None:
        await self._exec(host, user, password, ["sel", "clear"])

    async def get_fru(self, host: str, user: str, password: str) -> list[dict]:
        output = await self._exec(host, user, password, ["fru", "print"])
        return _parse_fru(output)

    async def raw_command(self, host: str, user: str, password: str, args: list[str]) -> str:
        return await self._exec(host, user, password, ["raw", *args])


# === Parsers ===


# IPMI Entity ID 0x03 = "Processor" (standard, vendor-agnostic — IPMI spec Table 43-13).
# Temperature sensors on a processor entity are CPU temps; we name them "CPU {instance}"
# using the entity instance (3.1 -> CPU 1, 3.2 -> CPU 2). This is more meaningful than the
# generic dedup ("Temp" / "Temp (2)") and is the same regardless of BMC vendor.
_PROCESSOR_ENTITY_ID = "3"


# How ipmitool shortens the limit a reading is past: non-critical, critical, non-recoverable,
# each with an l (lower) or a u (upper) in front in the extended listing.
_PAST_LIMIT = {"nc": "warning", "cr": "critical", "nr": "critical"}


def _sensor_state(status: str, sensor_type: str) -> str:
    """The state of a reading as the app names it: ok, warning, critical, or as it came."""
    if status == "ok":
        return "ok"
    if "warn" in status:
        return "warning"
    if "crit" in status:
        return "critical"
    state = _PAST_LIMIT.get(status[-2:], status) if len(status) <= 3 else status
    # Too cold is worth a look, but it is no heat alarm: that one takes the fans to full speed.
    if state == "critical" and status[0] == "l" and sensor_type == "temperature":
        return "warning"
    return state


def _parse_sdr_elist(output: str) -> list[dict]:
    """Parse `ipmitool sdr elist` output into structured sensor data.

    Sensor TYPE is derived from the IPMI UNIT (degrees C / RPM / Volts / Watts / Amps),
    which is standardized across vendors even though sensor NAMES are not. The UI is driven
    by `type` + the real name, so no vendor-specific name mapping is needed here.

    Sensor NAMING:
    - Temperature sensors on the PROCESSOR entity (IPMI Entity ID 0x03, standard across all
      vendors) are named "CPU {instance}" from the entity instance (3.1 -> "CPU 1",
      3.2 -> "CPU 2"). On many BMCs (e.g. Dell R720) both CPU temps are reported with the
      generic name "Temp", so this gives them stable, meaningful, distinct names.
    - All OTHER duplicate names are disambiguated GENERICALLY (any vendor): when the same name
      appears more than once in a single dump, the second and later occurrences get a numeric
      suffix — "Voltage", "Voltage (2)", "Voltage (3)" — so every sensor survives as a distinct
      key downstream (WebSocket payload, history DB, frontend store).

    The raw id/entity from the dump are preserved as non-breaking extra fields for callers
    that want richer disambiguation.
    """
    sensors = []
    name_counts: dict[str, int] = {}
    for line in output.strip().splitlines():
        if len(sensors) >= MAX_SENSOR_ENTRIES:
            logger.warning(
                "Stopped reading sensors at %d entries: no server reports this many; "
                "raise MAX_SENSOR_ENTRIES if yours genuinely does",
                MAX_SENSOR_ENTRIES,
            )
            break
        parts = [p.strip() for p in line.split("|")]
        if len(parts) < 5:
            continue
        raw_name = parts[0]
        sensor_id = parts[1]
        entity = parts[3]
        status = parts[2].lower()
        value_str = parts[4]

        # Parse numeric value and unit
        value = None
        unit = ""
        sensor_type = "unknown"

        match = re.match(r"([\d.]+)\s*(degrees C|RPM|Volts|Watts|Amps)", value_str)
        if match:
            value = float(match.group(1))
            raw_unit = match.group(2)
            if "degrees" in raw_unit:
                unit = "C"
                sensor_type = "temperature"
            elif "RPM" in raw_unit:
                unit = "RPM"
                sensor_type = "fan"
            elif "Volts" in raw_unit:
                unit = "V"
                sensor_type = "voltage"
            elif "Watts" in raw_unit:
                unit = "W"
                sensor_type = "power"
            elif "Amps" in raw_unit:
                unit = "A"
                sensor_type = "current"
        elif value_str.strip().startswith("0x"):
            sensor_type = "discrete"
        else:
            sensor_type = "status"

        # Entity-based naming for processor temperature sensors (vendor agnostic).
        # entity is "id.instance" (e.g. "3.1"); processor entity id is 3.
        entity_id, _, entity_instance = entity.partition(".")
        if sensor_type == "temperature" and entity_id == _PROCESSOR_ENTITY_ID and entity_instance:
            name = f"CPU {entity_instance}"
            # Track so any later collision on this derived name still dedups generically.
            name_counts[name] = name_counts.get(name, 0) + 1
            if name_counts[name] > 1:
                name = f"{name} ({name_counts[name]})"
        else:
            # Generic duplicate-name disambiguation — vendor agnostic.
            count = name_counts.get(raw_name, 0) + 1
            name_counts[raw_name] = count
            name = raw_name if count == 1 else f"{raw_name} ({count})"

        sensors.append({
            "name": name,
            "type": sensor_type,
            "value": value,
            "unit": unit,
            "status": _sensor_state(status, sensor_type),
            "sensor_id": sensor_id,
            "entity": entity,
        })
    return sensors


def _parse_sel(output: str) -> list[dict]:
    """Parse `ipmitool sel elist` output, oldest event first.

    An ordinary line is ``id | date | time | sensor | event | direction[ | reading]``, the
    direction being Asserted or Deasserted. Two kinds of line carry no date: vendor records
    without a timestamp and kernel panics.
    """
    events = []
    for line in output.strip().splitlines():
        if len(events) >= MAX_EVENT_ENTRIES:
            logger.warning(
                "Stopped reading the event log at %d entries: the hardware ring holds "
                "far fewer, so anything past this is not a real log",
                MAX_EVENT_ENTRIES,
            )
            break
        parts = [p.strip() for p in line.split("|")]
        if len(parts) >= 2 and parts[1].startswith("Linux kernel panic"):
            title, _, text = parts[1].partition(":")
            when, sensor, event_type, details = "", "System", title, [text.strip()]
        elif len(parts) >= 3 and parts[1].startswith("OEM record"):
            when, sensor, event_type, details = "", parts[1], parts[2], parts[3:]
        elif len(parts) >= 4:
            # Before its clock is set a BMC writes a counter in place of the time, and an unknown
            # date is written twice: neither says more than the first column.
            has_time = ":" in parts[2]
            when = f"{parts[1]} {parts[2]}" if has_time else parts[1]
            sensor = parts[3]
            event_type = parts[4] if len(parts) > 4 else ""
            details = parts[5:]
        else:
            continue
        events.append({
            "event_id": parts[0],
            "timestamp": when,
            "sensor_name": sensor,
            "event_type": event_type,
            # Asserted is what an event is unless it says otherwise.
            "description": " · ".join(d for d in details if d and d != "Asserted"),
            "severity": _infer_severity(parts[1:]),
        })
    return events


# A reading that comes back inside its limit is logged as a crossing too.
_BACK_IN_RANGE = re.compile(r"upper [\w-]+ going low|lower [\w-]+ going high")
_WARNING_WORDS = re.compile(
    r"non-critical|\bcorrectable|warn|degraded|non-redundant"
    r"|\b(?:ac|redundancy|communication|heartbeat) lost"
)
_CRITICAL_WORDS = re.compile(
    r"critical|fail|fault|error|recoverable|uncorrectable|kernel panic|thermal trip|\bierr\b"
)


def _infer_severity(parts: list[str]) -> str:
    text = " ".join(parts).lower()
    if "deasserted" in text or _BACK_IN_RANGE.search(text):
        return "info"
    # First, because "non-critical" and "correctable error" also hold a word of the other list.
    if _WARNING_WORDS.search(text):
        return "warning"
    return "critical" if _CRITICAL_WORDS.search(text) else "info"


def _parse_sel_info(output: str) -> dict:
    info = {}
    for line in output.strip().splitlines():
        if len(info) >= MAX_SUMMARY_KEYS:
            logger.warning(
                "Stopped reading the event-log summary at %d keys", MAX_SUMMARY_KEYS
            )
            break
        if ":" in line:
            key, _, val = line.partition(":")
            info[key.strip().lower().replace(" ", "_")] = val.strip()
    return info


def _parse_fru(output: str) -> list[dict]:
    """Parse `ipmitool fru print` output into sections."""
    entries = []
    current_section = ""
    for line in output.strip().splitlines():
        if len(entries) >= MAX_INVENTORY_ENTRIES:
            logger.warning(
                "Stopped reading inventory at %d entries", MAX_INVENTORY_ENTRIES
            )
            break
        line = line.strip()
        if not line:
            continue
        if line.endswith(":") or "FRU Device" in line:
            current_section = line.rstrip(":").strip()
            continue
        if ":" in line:
            key, _, val = line.partition(":")
            key = key.strip()
            val = val.strip()
            if val:
                entries.append({
                    "section": current_section,
                    "field": key,
                    "value": val,
                })
    return entries
