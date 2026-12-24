"""Demo IPMI service — generates realistic fake sensor data for development."""

from __future__ import annotations

import math
import random
import time

from backend.core.ipmi_service import (
    FanWriteResult,
    IPMIService,
    build_fan_argv,
    has_fan_controls,
    is_fan_capable,
)

# Which demo fans each fan command moves, as on the real machines: one each on Dell, the CPU
# zone and the peripheral zone on Supermicro.
_DEMO_CONTROLS = {
    "dell": {n: [n + 1] for n in range(7)},
    "supermicro": {0: [1, 2, 3], 1: [4, 5]},
}

# The servers that have a 3D drawing report the parts one sees in it: fans, processors, power
# supplies, and the watts they draw. The others report the usual ones.
_DEMO_PARTS = {
    "192.0.2.10": (6, 2, 2, 175),
    "192.0.2.11": (5, 2, 2, 290),
    "192.0.2.12": (6, 2, 2, 175),
    "192.0.2.14": (4, 2, 2, 175),
    "192.0.2.16": (6, 2, 2, 175),
    "192.0.2.17": (6, 2, 2, 190),
    "192.0.2.18": (6, 2, 2, 190),
    "192.0.2.19": (7, 2, 2, 150),
    "192.0.2.20": (5, 2, 2, 210),
    "192.0.2.21": (3, 1, 1, 45),
    "192.0.2.22": (6, 2, 2, 420),
}
_USUAL_PARTS = (4, 1, 2, 175)

# Dell measures voltage and current of each power supply.
_DEMO_POWEREDGES = {
    "192.0.2.10", "192.0.2.16", "192.0.2.17", "192.0.2.18", "192.0.2.19", "192.0.2.20",
    "192.0.2.22",
}

# Two servers with something to look at: a second processor that runs hot, up to past its limit,
# and a fan that no longer keeps up with the others.
_DEMO_HOT_CPU = "192.0.2.12"
_DEMO_TIRED_FAN = ("192.0.2.18", 5)

# What each demo server calls itself: maker and product.
_DEMO_PRODUCTS = {
    "192.0.2.17": ("Dell Inc.", "PowerEdge R720xd"),
    "192.0.2.18": ("Dell Inc.", "PowerEdge R720xd"),
    "192.0.2.19": ("Dell Inc.", "PowerEdge R630"),
    "192.0.2.20": ("Dell Inc.", "PowerEdge R710"),
    "192.0.2.22": ("Dell Inc.", "PowerEdge R770"),
    "192.0.2.11": ("Supermicro", "SSG-6048R-E1CR24N"),
    "192.0.2.21": ("Supermicro", "SYS-5018D-FN8T"),
    "192.0.2.12": ("HPE", "ProLiant DL380 Gen9"),
    "192.0.2.13": ("Lenovo", "ThinkSystem SR650"),
    "192.0.2.14": ("IBM", "System x3650 M4"),
    "192.0.2.15": ("Generic", "Server Board"),
}


def _argv_display(argvs: list[list[str]]) -> str:
    """Flatten build_fan_argv() operand-lists to a single display string for the command-log echo.

    e.g. [["raw","0x30","0x70","0x66","0x01","0x00","0x32"], [...0x01...]] ->
    "raw 0x30 0x70 0x66 0x01 0x00 0x32; raw 0x30 0x70 0x66 0x01 0x01 0x32". Empty list -> "".
    """
    return "; ".join(" ".join(a) for a in argvs)


class DemoIPMIService(IPMIService):
    """Mock IPMI service with realistic oscillating sensor data."""

    def __init__(self):
        self._power_states: dict[str, str] = {}
        self._fan_manual: dict[str, bool] = {}
        # Percent per fan number (from 1), by host.
        self._fan_speed: dict[str, dict[int, int]] = {}
        self._start_time = time.time()

    def _t(self) -> float:
        return time.time() - self._start_time

    def _noise(self, amplitude: float = 1.0) -> float:
        return (random.random() - 0.5) * 2 * amplitude

    async def get_sensor_readings(self, host: str, user: str, password: str) -> list[dict]:
        t = self._t()
        fans, cpus, supplies, watts = _DEMO_PARTS.get(host, _USUAL_PARTS)
        base_cpu = 42 + 8 * math.sin(t / 120) + self._noise(2)
        base_inlet = 23 + 2 * math.sin(t / 300) + self._noise(0.5)
        base_exhaust = base_inlet + 8 + self._noise(1)

        speeds = self._fan_speed.get(host, {})
        drift = self._noise(50)
        rpm = [
            int((speeds.get(n, 35) * 100 + drift + self._noise(30))
                * (0.6 if (host, n) == _DEMO_TIRED_FAN else 1))
            for n in range(1, fans + 1)
        ]
        cpu2 = base_cpu - 3 + self._noise(1) + (43 if host == _DEMO_HOT_CPU else 0)
        cpu2_state = "critical" if cpu2 >= 88 else "warning" if cpu2 >= 78 else "ok"

        return [
            {"name": "CPU Temp", "type": "temperature", "value": round(base_cpu, 1), "unit": "C", "status": "ok"},
            *([{"name": "CPU 2 Temp", "type": "temperature", "value": round(cpu2, 1), "unit": "C", "status": cpu2_state}]
              if cpus > 1 else []),
            {"name": "Inlet Temp", "type": "temperature", "value": round(base_inlet, 1), "unit": "C", "status": "ok"},
            {"name": "Exhaust Temp", "type": "temperature", "value": round(base_exhaust, 1), "unit": "C", "status": "ok"},
            *(
                {"name": f"Fan {n}", "type": "fan", "value": max(0, v), "unit": "RPM",
                 "status": "warning" if (host, n) == _DEMO_TIRED_FAN else "ok"}
                for n, v in enumerate(rpm, start=1)
            ),
            *(self._supply_readings() if host in _DEMO_POWEREDGES else []),
            {"name": "12V", "type": "voltage", "value": round(12.1 + self._noise(0.08), 2), "unit": "V", "status": "ok"},
            {"name": "5V", "type": "voltage", "value": round(5.02 + self._noise(0.03), 2), "unit": "V", "status": "ok"},
            {"name": "3.3V", "type": "voltage", "value": round(3.31 + self._noise(0.02), 2), "unit": "V", "status": "ok"},
            {"name": "Vcore", "type": "voltage", "value": round(0.82 + self._noise(0.05), 2), "unit": "V", "status": "ok"},
            {"name": "Power", "type": "power", "value": round(watts * (1 + 0.14 * math.sin(t / 60) + self._noise(0.03)), 0), "unit": "W", "status": "ok"},
            *({"name": f"PSU{n} Status", "type": "status", "value": None, "unit": "", "status": "ok"}
              for n in range(1, supplies + 1)),
        ]

    def _supply_readings(self) -> list[dict]:
        """Voltage and current of the two power supplies, which share the load."""
        return [
            reading
            for n in (1, 2)
            for reading in (
                {"name": f"Voltage {n}", "type": "voltage", "value": round(230 + self._noise(1.5)), "unit": "V", "status": "ok"},
                {"name": f"Current {n}", "type": "current", "value": round(0.4 + self._noise(0.04), 1), "unit": "A", "status": "ok"},
            )
        ]

    async def get_power_status(self, host: str, user: str, password: str) -> str:
        return self._power_states.get(host, "on")

    async def power_command(self, host: str, user: str, password: str, action: str) -> str:
        if action == "on":
            self._power_states[host] = "on"
        elif action in ("off", "soft"):
            self._power_states[host] = "off"
        elif action == "cycle":
            self._power_states[host] = "on"
        elif action == "reset":
            self._power_states[host] = "on"
        return f"Chassis Power Control: {action}"

    async def set_fan_mode(
        self, host: str, user: str, password: str, manual: bool, vendor: str = "dell"
    ) -> FanWriteResult:
        # 08-04 (D-17): vendor-aware demo. Compute the would-be ipmitool argv via the SHARED
        # builder and surface it in `.detail` so the caller (fanpilot /mode route) records it
        # into command_log — per-vendor routing becomes assertable via GET /api/logs WITHOUT
        # hardware. A monitoring-only vendor returns kind="unsupported" exactly as production.
        vendor = (vendor or "dell").lower()
        if not is_fan_capable(vendor):
            return FanWriteResult(
                False, "unsupported", None,
                f"Fan control not supported for vendor '{vendor}'",
            )
        argvs = build_fan_argv(vendor, "mode", manual=manual)
        # P0-3: return a structured ok result so downstream code (loop/route) reads `.ok`.
        # IBM manual-mode is a no-op ([] argv -> "") — same as production.
        self._fan_manual[host] = manual
        if not manual:
            self._fan_speed.pop(host, None)
        return FanWriteResult(True, "ok", None, _argv_display(argvs))

    async def set_fan_speed(
        self, host: str, user: str, password: str, speed_pct: int, vendor: str = "dell"
    ) -> FanWriteResult:
        # 08-04 (D-17): vendor-aware demo argv echo (see set_fan_mode). Supermicro -> both
        # zones, IBM -> both banks, Dell -> single write; monitoring-only -> unsupported.
        vendor = (vendor or "dell").lower()
        if not is_fan_capable(vendor):
            return FanWriteResult(
                False, "unsupported", None,
                f"Fan speed not supported for vendor '{vendor}'",
            )
        argvs = build_fan_argv(vendor, "speed", duty=speed_pct)
        self._fan_speed[host] = dict.fromkeys(range(1, 8), max(0, min(100, speed_pct)))
        return FanWriteResult(True, "ok", None, _argv_display(argvs))

    async def set_fan_speeds(
        self, host: str, user: str, password: str, speeds: dict[int, int], vendor: str = "dell"
    ) -> FanWriteResult:
        vendor = (vendor or "dell").lower()
        if not has_fan_controls(vendor):
            return FanWriteResult(
                False, "unsupported", None, f"'{vendor}' gives every fan the same speed"
            )
        fans = self._fan_speed.setdefault(host, {})
        argvs = []
        for control, duty in speeds.items():
            if control not in _DEMO_CONTROLS[vendor]:
                return FanWriteResult(False, "rejected", "cc", f"rsp=0xcc: no control {control}")
            argvs += build_fan_argv(vendor, "speed", duty=duty, control=control)
            for fan in _DEMO_CONTROLS[vendor][control]:
                fans[fan] = max(0, min(100, duty))
        return FanWriteResult(True, "ok", None, _argv_display(argvs))

    async def get_sel(self, host: str, user: str, password: str) -> list[dict]:
        return [
            {"event_id": "1", "timestamp": "01/01/2026 00:00:01", "sensor_name": "System Event", "event_type": "System Boot", "description": "System boot initiated", "severity": "info"},
            {"event_id": "2", "timestamp": "01/10/2026 14:20:00", "sensor_name": "PSU1 Status", "event_type": "Presence detected", "description": "Power Supply AC lost", "severity": "warning"},
            {"event_id": "3", "timestamp": "01/10/2026 14:20:30", "sensor_name": "PSU1 Status", "event_type": "Presence detected", "description": "Power Supply AC restored", "severity": "info"},
            {"event_id": "4", "timestamp": "01/15/2026 08:30:00", "sensor_name": "CPU Temp", "event_type": "Upper Critical going high", "description": "Reading 92 > Threshold 85", "severity": "critical"},
            {"event_id": "5", "timestamp": "01/15/2026 08:30:15", "sensor_name": "CPU Temp", "event_type": "Upper Critical going low", "description": "Reading 78 < Threshold 85", "severity": "info"},
        ]

    async def get_sel_info(self, host: str, user: str, password: str) -> dict:
        return {
            "entries": "5",
            "free_space": "15296 bytes",
            "last_add_time": "01/15/2026 08:30:15",
        }

    async def clear_sel(self, host: str, user: str, password: str) -> None:
        pass  # no-op in demo

    async def get_fru(self, host: str, user: str, password: str) -> list[dict]:
        maker, product = _DEMO_PRODUCTS.get(host, ("Dell Inc.", "PowerEdge R720"))
        return [
            {"section": "Board", "field": "Board Mfg", "value": maker},
            {"section": "Board", "field": "Board Product", "value": product},
            {"section": "Board", "field": "Board Serial", "value": "CN000000DEMO00"},
            {"section": "Board", "field": "Board Part Number", "value": "04N3DF"},
            {"section": "Chassis", "field": "Chassis Type", "value": "Rack Mount"},
            {"section": "Chassis", "field": "Chassis Serial", "value": "DEMO123"},
            {"section": "Product", "field": "Product Manufacturer", "value": maker},
            {"section": "Product", "field": "Product Name", "value": product},
            {"section": "Product", "field": "Product Serial", "value": "DEMO123"},
            {"section": "Product", "field": "Product Asset Tag", "value": "DEMO"},
        ]

    async def raw_command(self, host: str, user: str, password: str, args: list[str]) -> str:
        return "Demo mode: raw command simulated"
