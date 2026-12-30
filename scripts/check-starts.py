"""Start the installed IPMIDeck, open its page, and stop it: in demo mode and in normal mode.

Install the wheel first, then run this with the same Python:

    python -m build --wheel
    python -m pip install dist/ipmideck-*.whl
    python scripts/check-starts.py

It uses a free port and an empty data folder that is deleted at the end, so it never touches an
IPMIDeck that is already running. Works on Windows, Linux and macOS.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import signal
import socket
import subprocess
import sys
import sysconfig
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

WINDOWS = os.name == "nt"
START_SECONDS = 60
STOP_SECONDS = 30


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _get(url: str) -> tuple[int, str]:
    try:
        with urllib.request.urlopen(url, timeout=5) as answer:
            return answer.status, answer.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def _check(home: Path, demo: bool) -> None:
    # A folder with a space in its name: common on Windows and macOS.
    data = home / ("demo data" if demo else "my data")
    data.mkdir()
    scripts = sysconfig.get_path("scripts")  # on Windows it is not the folder of python.exe
    command = shutil.which("ipmideck", path=scripts)
    assert command, f"no ipmideck command in {scripts}: install the wheel first"
    port = _free_port()
    env = {k: v for k, v in os.environ.items() if not k.startswith("IPMIDECK_")}
    env.update(IPMIDECK_DATA_DIR=str(data), PYTHONUTF8="1", NO_COLOR="1")
    args = [command, "--host", "127.0.0.1", "--port", str(port), *(["--demo"] if demo else [])]
    log = home / f"{data.name}.log"
    with log.open("wb") as out:
        app = subprocess.Popen(
            [*args, "start"], cwd=home, env=env, stdin=subprocess.DEVNULL, stdout=out,
            stderr=subprocess.STDOUT,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if WINDOWS else 0,
        )
    try:
        base, began = f"http://127.0.0.1:{port}", time.monotonic()
        while True:
            assert app.poll() is None, f"it ended by itself with code {app.returncode}"
            assert time.monotonic() - began < START_SECONDS, "it did not answer in time"
            try:
                if _get(f"{base}/api/health")[0] == 200:
                    break
            except OSError:
                pass
            time.sleep(0.2)
        ready = time.monotonic() - began

        status, page = _get(f"{base}/")
        script = re.search(r'src="(/assets/[^"]+\.js)"', page)
        assert status == 200 and script, "the page is not served"
        assert _get(f"{base}{script[1]}")[0] == 200, "the code of the page is not served"
        assert isinstance(json.loads(_get(f"{base}/api/auth/status")[1]), dict)
        assert (data / "ipmideck.db").is_file(), "the database is not in the data folder"

        app.send_signal(signal.CTRL_BREAK_EVENT if WINDOWS else signal.SIGTERM)
        code = app.wait(STOP_SECONDS)
        assert code == 0, f"it stopped with code {code}"
        said = log.read_text("utf-8", "replace")
        assert "Traceback" not in said, "there is an error in what it printed"
        print(f"{'demo' if demo else 'normal'} mode: ready in {ready:.1f} s, stopped cleanly")
    except BaseException:
        print(log.read_text("utf-8", "replace"), file=sys.stderr)
        raise
    finally:
        if app.poll() is None:
            app.kill()
            app.wait()


def main() -> None:
    home = Path(tempfile.mkdtemp(prefix="ipmideck starts "))
    try:
        for demo in (True, False):
            _check(home, demo)
    finally:
        shutil.rmtree(home, ignore_errors=True)


if __name__ == "__main__":
    main()
