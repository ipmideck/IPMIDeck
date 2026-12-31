from __future__ import annotations

"""Shared pytest fixtures for the IPMIDeck backend test suite.

Strategy A (lifespan-driven TestClient) for the integration fixtures, plus a Strategy C
(:memory: + manual globals) `auth_manager` fixture for focused crypto/auth unit tests.

WHY env vars are set BEFORE importing `backend.main` (RESEARCH Pitfall 3):
  backend.main.lifespan() calls load_config(), which defaults IPMIDECK_DATA_DIR to ./data on
  Windows and would open the REAL data/ipmideck.db and (non-demo) shell out to ipmitool. Setting
  the temp-DB + demo env via monkeypatch.setenv BEFORE the `from backend.main import app` import
  reroutes the DB into tmp_path and selects DemoIPMIService (no ipmitool, no real BMC).

WHY auth-OFF is done via set_auth_enabled(False) and not an environment variable:
  Whether authentication is on is stored in the DB key `auth_enabled` (auth.py), which DEFAULTS
  to "true" on a fresh temp DB, and the runtime gate require_auth -> AuthManager.is_auth_enabled()
  reads it from there. There is deliberately no config-file or environment override for it, so
  that write access to the configuration cannot turn the login off. To genuinely open routes the
  `client` fixture writes the DB config via `bm.auth.set_auth_enabled(False)` AFTER the
  TestClient lifespan has entered (so bm.auth + bm.db are live).

NOTE (lifespan re-mount): each `with TestClient(app)` re-enters lifespan, which re-runs
  module_loader.mount_routes(app, ...) and _mount_spa(app). lifespan first drops the routes the
  previous run registered and restores the router's lifespan_context afterwards, so the route
  table stays the same size across clients (tests/unit/test_restart_route_table.py). A
  session-scoped app is not required: demo mode + tmp DB make each lifespan cheap.
"""

import asyncio
import json
import threading
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import backend.main as bm
from backend.core import telegram, updates

FIXTURES_DIR = Path(__file__).parent / "fixtures"
IPMI_FIXTURES_DIR = FIXTURES_DIR / "ipmi"


@pytest.fixture(scope="session", autouse=True)
def _update_lookups_never_reach_the_network():
    """Backstop: no test opens a socket to an update endpoint, stubbed or not.

    Tests that exercise a lookup replace the opener themselves, and get this refusal back once
    they finish. Anything that reaches it without doing so (a check started by an unstubbed route
    call, say) fails as an unreachable endpoint instead of making a real request. Session-wide
    rather than per test, because the unattended check is a background task that can outlive the
    test that started it, and would otherwise find the real opener restored under it.
    """

    def refuse(request, timeout):
        raise urllib.error.URLError("network disabled in tests")

    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(updates, "_urlopen", refuse)
        yield


@pytest.fixture(scope="session", autouse=True)
def _telegram_is_never_contacted():
    """Same backstop: outside ``fake_telegram`` the address is a local port nobody listens on."""
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(telegram, "API_BASE", "http://127.0.0.1:9")
        yield


class FakeTelegram:
    """Answers like the Bot API, from this machine. ``replies`` replaces the answer of a method
    with a (status, body) pair, a raw bytes body or a function called before answering."""

    TOKEN = "123456789:" + "Fake-token_for-the-tests-0123456789"

    def __init__(self):
        self.calls: list[tuple[str, dict]] = []
        self.replies: dict[str, object] = {}

    @property
    def sent(self) -> list[str]:
        return [body["text"] for method, body in self.calls if method == "sendMessage"]

    def answer(self, path: str, body: dict) -> tuple[int, object]:
        token, _, method = path.removeprefix("/bot").partition("/")
        self.calls.append((method, body))
        reply = self.replies.get(method)
        if callable(reply):
            reply = reply()
        if reply is not None:
            return reply if isinstance(reply, tuple) else (200, reply)
        if token != self.TOKEN:
            return 401, {"ok": False, "error_code": 401, "description": "Unauthorized"}
        result = {"getMe": {"id": 1, "username": "test_deck_bot"}, "getUpdates": []}
        return 200, {"ok": True, "result": result.get(method, {"message_id": 1})}


@pytest.fixture
def fake_telegram(monkeypatch):
    fake = FakeTelegram()

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            status, answer = fake.answer(self.path, body)
            raw = answer if isinstance(answer, bytes) else json.dumps(answer).encode()
            try:
                self.send_response(status)
                if status == 302:
                    self.send_header("Location", "http://127.0.0.1:9/elsewhere")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            except OSError:
                pass  # the caller did not wait for the answer

        def log_message(self, *args):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    monkeypatch.setattr(telegram, "API_BASE", f"http://127.0.0.1:{server.server_port}")
    yield fake
    server.shutdown()
    server.server_close()


def _set_temp_env(tmp_path, monkeypatch) -> None:
    """Reroute the SQLite DB + config.yaml into a tmp dir and select DemoIPMIService.

    Must be called BEFORE importing/booting the app (Pitfall 3).
    """
    monkeypatch.setenv("IPMIDECK_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("IPMIDECK_DEMO", "true")
    monkeypatch.setenv("IPMIDECK_DATA_DB_PATH", str(tmp_path / "ipmideck.db"))


@pytest.fixture
def client_auth(tmp_path, monkeypatch):
    """Auth-ON TestClient. auth_enabled defaults to "true" in the fresh temp DB, so guarded
    routes stay protected. This is the genuine guarded-route fixture (401 -> setup -> 200 flow,
    localized login-failure tests) consumed by the integration suite (03-03).
    """
    _set_temp_env(tmp_path, monkeypatch)
    from backend.main import app  # import AFTER env is set (Pitfall 3)

    with TestClient(app) as c:  # __enter__ runs lifespan -> auth initialized, auth_enabled="true"
        yield c


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Auth-OFF TestClient. Auth is disabled by writing the DB config via
    bm.auth.set_auth_enabled(False) AFTER the lifespan has entered — whether auth is on lives
    in the DB and has no config/env override, so that is the only way to open the routes.
    After this fixture, GET /api/servers returns 200 (not 401).
    """
    _set_temp_env(tmp_path, monkeypatch)
    from backend.main import app  # import AFTER env is set (Pitfall 3)

    with TestClient(app) as c:  # lifespan has run; bm.auth + bm.db are live
        # set_auth_enabled is async and this fixture is sync; drive the coroutine on the loop.
        try:
            loop = asyncio.get_event_loop()
            if loop.is_closed():
                raise RuntimeError("event loop closed")
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
        loop.run_until_complete(bm.auth.set_auth_enabled(False))
        yield c


@pytest.fixture
def write_db(client):
    """Changes the database behind the API, with the app's own connection: while that one is
    reading, it does not see yet what another connection wrote."""

    def write(statement: str, params: tuple = ()) -> None:
        async def run() -> None:
            await bm.db.execute(statement, params)
            await bm.db.commit()

        client.portal.call(run)

    return write


@pytest.fixture
async def auth_manager(tmp_path):
    """Strategy C: a tmp-dir AuthManager + Database for focused auth/crypto unit tests.

    No lifespan, no module loading, no background tasks — just a connected on-disk DB inside
    pytest's per-test tmp_path and an initialized AuthManager. Yields (am, db); closes on teardown.

    NOTE (04-W4-04): the DB lives in tmp_path (NOT ":memory:") on purpose —
    AuthManager.initialize() derives its data_dir from Path(db.db_path).parent and writes the
    file-based encryption.key there. A ":memory:" DB would resolve the parent to the repo root and
    leak the key file into the working tree. tmp_path keeps it isolated and auto-cleaned.
    """
    from backend.core.auth import AuthManager
    from backend.core.database import Database

    db = Database(str(tmp_path / "ipmideck.db"))
    await db.connect()
    am = AuthManager(db)
    await am.initialize()
    try:
        yield am, db
    finally:
        await db.close()
