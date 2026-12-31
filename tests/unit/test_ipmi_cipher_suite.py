"""A BMC can list cipher suite 17 and then refuse to open a session with it."""

from __future__ import annotations

import asyncio

import pytest

from backend.core.ipmi_service import LocalIPMIService

LOGIN = ("192.0.2.10", "u", "p")
REFUSED = (
    "Error in open session response message : invalid role\n\n"
    "Error: Unable to establish IPMI v2 / RMCP+ session"
)
WRONG_PASSWORD = (
    "RAKP 2 HMAC is invalid\nError: Unable to establish IPMI v2 / RMCP+ session"
)


class _BMC:
    """Stands in for ipmitool. `suites` are the cipher suites a session can be opened with;
    ipmitool picks 17 when it is not told which one to use."""

    def __init__(self, monkeypatch, suites: set[str], says: str = REFUSED):
        self.suites = suites
        self.says = says
        self.asked: list[str] = []  # the suite of each run

        async def create(*argv, **_kwargs):
            suite = argv[argv.index("-C") + 1] if "-C" in argv else "17"
            self.asked.append(suite)
            return _Run(suite in self.suites, self.says)

        monkeypatch.setattr(asyncio, "create_subprocess_exec", create)


class _Run:
    def __init__(self, opened: bool, says: str):
        self.opened, self.says, self.returncode = opened, says, None

    async def communicate(self):
        self.returncode = 0 if self.opened else 1
        if self.opened:
            return b"Chassis Power is on", b""
        return b"", self.says.encode()


async def test_ipmitool_chooses_the_suite_when_the_bmc_accepts_it(monkeypatch):
    bmc = _BMC(monkeypatch, {"17", "3"})
    assert await LocalIPMIService().get_power_status(*LOGIN)
    assert bmc.asked == ["17"]


async def test_a_refused_suite_is_replaced_by_suite_3_and_remembered(monkeypatch):
    bmc = _BMC(monkeypatch, {"3"})
    svc = LocalIPMIService()
    assert await svc.get_power_status(*LOGIN)
    assert await svc.get_power_status(*LOGIN)
    assert bmc.asked == ["17", "3", "3"]


async def test_the_suite_is_remembered_for_that_bmc_only(monkeypatch):
    bmc = _BMC(monkeypatch, {"3"})
    svc = LocalIPMIService()
    await svc.get_power_status(*LOGIN)
    bmc.suites = {"17"}
    bmc.asked.clear()
    await svc.get_power_status("192.0.2.11", "u", "p")
    assert bmc.asked == ["17"]


async def test_a_bmc_that_refuses_suite_3_too_is_an_error(monkeypatch):
    bmc = _BMC(monkeypatch, set())
    with pytest.raises(RuntimeError, match="invalid role"):
        await LocalIPMIService()._exec(*LOGIN, ["chassis", "power", "status"])
    assert bmc.asked == ["17", "3"]


async def test_another_error_does_not_change_the_suite(monkeypatch):
    bmc = _BMC(monkeypatch, set(), says=WRONG_PASSWORD)
    with pytest.raises(RuntimeError, match="HMAC"):
        await LocalIPMIService()._exec(*LOGIN, ["chassis", "power", "status"])
    assert bmc.asked == ["17"]


async def test_a_bmc_that_stops_accepting_suite_3_gets_the_default_again(monkeypatch):
    bmc = _BMC(monkeypatch, {"3"})
    svc = LocalIPMIService()
    await svc.get_power_status(*LOGIN)
    bmc.suites = {"17"}
    with pytest.raises(RuntimeError):
        await svc._exec(*LOGIN, ["chassis", "power", "status"])
    bmc.asked.clear()
    await svc.get_power_status(*LOGIN)
    assert bmc.asked == ["17"]


async def test_a_forgotten_host_starts_with_the_default(monkeypatch):
    bmc = _BMC(monkeypatch, {"3"})
    svc = LocalIPMIService()
    await svc.get_power_status(*LOGIN)
    svc.forget_host(LOGIN[0])
    bmc.asked.clear()
    await svc.get_power_status(*LOGIN)
    assert bmc.asked == ["17", "3"]
