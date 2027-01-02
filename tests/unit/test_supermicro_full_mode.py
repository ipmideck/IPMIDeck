"""A Supermicro that is put in Full mode sets its fans to 100% once more, a moment later.

Measured on an H11SSL-i: a speed sent up to 2 seconds after the Full mode is accepted, can even be
read back, and is then replaced by 100%. It happens each time the mode is sent, also when the board
is in Full mode already. The fake BMC below does the same, on a clock that only sleeping moves.
"""

from __future__ import annotations

import asyncio
from pathlib import Path

import pytest

from backend.core import ipmi_service
from backend.core.ipmi_service import FULL_MODE_SECONDS, LocalIPMIService

LOGIN = ("192.0.2.10", "u", "p")
FULL, OPTIMAL = "01", "02"
SEND_FULL = "raw 0x30 0x45 0x01 0x01"


class _Board:
    def __init__(self, monkeypatch, resets_after: float = 2.0):
        self.now = 1000.0
        self.mode = OPTIMAL
        self.duty = {0: 20, 1: 20}
        self.resets_after = resets_after
        self.reset_at: float | None = None
        self.reads_mode = True
        self.sent: list[str] = []
        self.slept = 0.0

        async def create(*argv, **_kwargs):
            args = list(argv[argv.index("-E") + 1:])
            lines = Path(args[1]).read_text().splitlines() if args[0] == "exec" else [" ".join(args)]
            return _Run(*self.run(lines))

        async def sleep(seconds, *_):
            self.now += seconds
            self.slept += seconds

        monkeypatch.setattr(asyncio, "create_subprocess_exec", create)
        monkeypatch.setattr(ipmi_service.asyncio, "sleep", sleep)
        monkeypatch.setattr(ipmi_service.time, "monotonic", lambda: self.now)

    def settle(self) -> None:
        if self.reset_at is not None and self.now >= self.reset_at:
            self.duty = dict.fromkeys(self.duty, 100)
            self.reset_at = None

    def run(self, lines: list[str]) -> tuple[str, str]:
        out = []
        for line in lines:
            self.settle()
            self.sent.append(line)
            data = [int(byte, 16) for byte in line.split()[1:]]
            if data[:3] == [0x30, 0x45, 0x00]:
                if not self.reads_mode:
                    return "", "Unable to send RAW command (channel=0x0 netfn=0x30 rsp=0xc1): Invalid"
                out.append(f" {self.mode}")
            elif data[:3] == [0x30, 0x45, 0x01]:
                self.mode = f"{data[3]:02x}"
                if self.mode == FULL:
                    self.duty = dict.fromkeys(self.duty, 100)
                    self.reset_at = self.now + self.resets_after
            elif data[:4] == [0x30, 0x70, 0x66, 0x00]:
                out.append(f" {self.duty[data[4]]:02x}")
            elif data[:4] == [0x30, 0x70, 0x66, 0x01]:
                self.duty[data[4]] = data[5]
        return "\n".join(out), ""

    def later(self) -> dict[int, int]:
        """The speeds once the board has done all it was going to do by itself."""
        self.now += 60
        self.settle()
        return self.duty


class _Run:
    def __init__(self, out: str, err: str):
        self.out, self.err, self.returncode = out, err, None

    async def communicate(self):
        self.returncode = 1 if self.err else 0
        return self.out.encode(), self.err.encode()


@pytest.fixture
def board(monkeypatch):
    return _Board(monkeypatch)


async def _set(svc, every, each=None):
    return await svc.set_fans(*LOGIN, every, each, vendor="supermicro")


async def test_the_speed_outlasts_the_change_of_mode(board):
    result = await _set(LocalIPMIService(), 30)
    assert result.ok and board.mode == FULL
    assert board.later() == {0: 30, 1: 30}


async def test_a_board_in_full_mode_is_not_sent_it_again(board):
    """The curve sends its speed every 30 seconds: each time, the fans went to 100%."""
    svc = LocalIPMIService()
    await _set(svc, 30)
    board.now += 30
    board.sent.clear()
    board.slept = 0.0
    assert (await _set(svc, 40)).ok
    assert SEND_FULL not in board.sent and board.slept == 0
    assert board.later() == {0: 40, 1: 40}


async def test_a_board_that_went_back_to_its_own_mode_is_taken_again(board):
    svc = LocalIPMIService()
    await _set(svc, 30)
    board.now += 30
    board.mode = OPTIMAL
    assert (await _set(svc, 30)).ok and board.mode == FULL
    assert board.later() == {0: 30, 1: 30}


async def test_full_speed_does_not_wait(board):
    """The fail-safe and the safety limit ask for 100%, which is what the mode gives."""
    assert (await _set(LocalIPMIService(), 100)).ok
    assert board.slept == 0 and board.sent[0] == SEND_FULL
    assert board.later() == {0: 100, 1: 100}


async def test_a_speed_soon_after_full_speed_waits_for_it(board):
    svc = LocalIPMIService()
    await _set(svc, 100)
    assert (await _set(svc, 30)).ok
    assert board.later() == {0: 30, 1: 30}


async def test_zones_with_their_own_speed(board):
    assert (await _set(LocalIPMIService(), None, {0: 30, 1: 100})).ok
    assert board.later() == {0: 30, 1: 100}


@pytest.mark.parametrize("one_zone", [False, True])
async def test_the_mode_and_the_speed_sent_apart(board, one_zone):
    """The recognition of the fans sends them so."""
    svc = LocalIPMIService()
    await svc.set_fan_mode(*LOGIN, manual=True, vendor="supermicro")
    if one_zone:
        await svc.set_fan_speeds(*LOGIN, {0: 30, 1: 30}, vendor="supermicro")
    else:
        await svc.set_fan_speed(*LOGIN, 30, vendor="supermicro")
    assert board.later() == {0: 30, 1: 30}


async def test_a_slower_board_gets_the_speed_once_more(board):
    board.resets_after = FULL_MODE_SECONDS + 1
    assert (await _set(LocalIPMIService(), 30)).ok
    assert board.later() == {0: 30, 1: 30}


async def test_a_board_that_keeps_full_speed_is_not_called_a_success(board, monkeypatch):
    svc = LocalIPMIService()
    run = board.run

    def stubborn(lines):
        answer = run(lines)
        if not any(line.startswith("raw 0x30 0x70 0x66 0x00") for line in lines):
            board.duty = dict.fromkeys(board.duty, 100)
        return answer

    monkeypatch.setattr(board, "run", stubborn)
    result = await _set(svc, 30)
    assert (result.ok, result.kind) == (False, "rejected") and "full speed" in result.detail


async def test_a_board_that_does_not_say_its_mode_is_sent_it_once(board):
    board.reads_mode = False
    svc = LocalIPMIService()
    assert (await _set(svc, 30)).ok
    board.now += 30
    assert (await _set(svc, 40)).ok
    assert board.sent.count(SEND_FULL) == 1 and board.later() == {0: 40, 1: 40}


async def test_after_automatic_the_mode_is_sent_again_without_asking_the_board(board):
    board.reads_mode = False
    svc = LocalIPMIService()
    await _set(svc, 30)
    await svc.set_fan_mode(*LOGIN, manual=False, vendor="supermicro")
    assert (await _set(svc, 30)).ok and board.mode == FULL


async def test_the_recognition_finds_the_zones_of_this_board(board, monkeypatch):
    """It used to compare fans that were at 100% all along, and find nothing."""
    from backend.modules.fanpilot import groups

    wiring = {"FAN2": 0, "FANA": 1}

    async def read(*_login):
        board.settle()
        fans = [{"name": f, "type": "fan", "value": board.duty[z] * 70.0} for f, z in wiring.items()]
        return [*fans, {"name": "CPU Temp", "type": "temperature", "value": 30.0}]

    svc = LocalIPMIService()
    monkeypatch.setattr(svc, "get_sensor_readings", read)
    assert await groups.detect_controls(svc, LOGIN, "supermicro", {}) == [
        {"id": 0, "fans": ["FAN2"]}, {"id": 1, "fans": ["FANA"]}
    ]


async def test_another_vendor_does_not_wait(board):
    assert (await LocalIPMIService().set_fans(*LOGIN, 30, vendor="dell")).ok
    assert board.slept == 0 and len(board.sent) == 2
