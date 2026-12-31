"""IPMIDeck — main application entry point."""

from __future__ import annotations

import argparse
import asyncio
import contextlib
import getpass
import json
import logging
import mimetypes
import os
import signal
import sys
import threading
from contextlib import asynccontextmanager
from dataclasses import replace
from pathlib import Path

from typing import Annotated
from urllib.parse import urlsplit

import uvicorn
from fastapi import (
    Cookie, Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect, status,
)
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from backend.core.auth import AuthManager, require_auth
from backend.core.branding import APP_NAME, VERSION, credits_line, render_banner_safe
from backend.core.certs import resolve_tls_files
from backend.core.config import (
    AppConfig,
    load_config,
    parse_duration_seconds,
    save_default_config,
    update_server_yaml,
)
from backend.core.crypto import _set_secure_permissions
from backend.core.i18n import DEFAULT, t
from backend.core.logging_util import suppress_noisy_loggers
from backend.core.database import Database
from backend.core.ipmitool import find_ipmitool, report_missing
from backend.core.modules import ModuleLoader
from backend.core.notifications import notifier
from backend.core.update_service import UpdateService
from backend.core.updates import CHANGELOG_URL, upgrade_command
from backend.core.websocket import WebSocketManager

logger = logging.getLogger("ipmideck")

# === D-02 (04.1-04 gap-closure r3): big banner is now PERMANENTLY pinned in the console header ===
# The big ANSI Shadow banner used to be printed once on the TTY path immediately before rich
# Live(screen=True) took the alternate screen, with a SPLASH_SECONDS dwell so the operator could
# see it before it was hidden. r3 (user override of D-02 "poi compatto") moves the big banner into
# the pinned console header where it stays visible all session — so the transient pre-Live splash
# print AND the dwell were removed (flash-then-disappear was redundant/confusing). The TTY path
# still sets app.state.host_splash_shown so lifespan (D-21) does NOT double-print the banner. The
# non-TTY/Docker path is unchanged: lifespan emits the banner ONCE to `docker logs` (D-21).

# === D-18: idempotent Windows-proactor ConnectionResetError suppression ===
# On Windows the ProactorEventLoop logs a full ConnectionResetError traceback when a WS/HTTP
# client drops mid-write. _silence_proactor_connreset() wraps the offending transport callback
# to swallow that one exception down to a single debug line. It is a NO-OP off Windows, and the
# module-level _PROACTOR_PATCHED guard makes it idempotent: lifespan runs again on an in-process
# restart (D-15c), so without the guard the method would be wrapped repeatedly (REVIEWS MED).
_PROACTOR_PATCHED = False


def _silence_proactor_connreset() -> None:
    """Tame the Windows proactor ConnectionResetError spam (D-18). No-op off Windows + idempotent."""
    global _PROACTOR_PATCHED
    if sys.platform != "win32" or _PROACTOR_PATCHED:
        return
    from asyncio.proactor_events import _ProactorBasePipeTransport

    orig = _ProactorBasePipeTransport._call_connection_lost

    def _wrap(self, exc):
        try:
            return orig(self, exc)
        except ConnectionResetError:
            logger.debug("WS/HTTP client dropped (ConnectionReset), suppressed")

    _ProactorBasePipeTransport._call_connection_lost = _wrap
    _PROACTOR_PATCHED = True


class _NoSignalServer(uvicorn.Server):
    """Embedded uvicorn server that does NOT touch OS signal handlers (D-08).

    cli() runs this on the main thread via asyncio.run() alongside the interactive console.
    We own SIGINT/SIGTERM in cli() so a Ctrl+C / docker stop flips server.should_exit (lifespan
    shutdown runs → fans restored) instead of uvicorn pre-empting the teardown.

    Two layers are neutralised because uvicorn versions differ in HOW they capture signals:
      • install_signal_handlers() — the legacy hook (RESEARCH Pattern 3). Overridden to a no-op.
        Newer uvicorn (0.42) no longer defines it, so this override is harmless/defensive there.
      • capture_signals() — the contextmanager used by `Server.serve()` in current uvicorn. Its
        default SAVES the live SIGINT/SIGTERM handlers, installs uvicorn's own `handle_exit`, then
        on __exit__ RESTORES the saved handlers AND RE-RAISES the captured signal via
        `signal.raise_signal(...)`. That re-raise landed on cli()'s _emergency_shutdown →
        sys.exit(0) AFTER serve() returned, dumping the ugly `SystemExit: 0` +
        `asyncio.CancelledError` traceback on Ctrl+C (04.1-04 r9). On Windows the cli() graceful
        repoint via loop.add_signal_handler silently failed (ProactorEventLoop doesn't support it),
        so the emergency handler stayed installed and got hit. Overriding capture_signals() to a
        bare yield means uvicorn installs/restores/re-raises NOTHING — cli()'s signal.signal handler
        (cross-platform) owns SIGINT/SIGTERM and flips should_exit for a clean lifespan shutdown.
    """

    def install_signal_handlers(self) -> None:  # noqa: D401 — we own SIGINT/SIGTERM
        pass

    @contextlib.contextmanager
    def capture_signals(self):  # noqa: D401 — cli() owns SIGINT/SIGTERM (no capture/restore/re-raise)
        # Intentionally a plain yield: do NOT let uvicorn capture, restore, or re-raise OS signals.
        # See the class docstring — the default re-raise hit _emergency_shutdown → sys.exit(0) and
        # produced the Ctrl+C SystemExit/CancelledError traceback (r9).
        yield


# === Global app state (set during lifespan) ===
# NOTE: the EventBus was removed in 04-W6-01 (see backend/core/events.py tombstone).
# Module dependency injection now flows through backend.modules.ModuleContext via
# set_ctx()/get_ctx() (Decision J) instead of the former `import backend.modules as ctx`
# mutable-globals pattern.
config: AppConfig = AppConfig()
db: Database = Database("")
auth: AuthManager = AuthManager(db)
ws_manager: WebSocketManager = WebSocketManager()
module_loader: ModuleLoader = ModuleLoader(db)
ipmi_service = None  # Set during startup based on config.demo
update_service = None  # UpdateService — set during startup
# The interactive console's report(), while one is on screen: where a newer version found by the
# unattended check is announced. Held in a list so cli() can set it before the app starts.
_console_report: list = [None]
# How a request can stop or restart the server, while the `ipmideck` command runs it: an update
# installed from the web UI ends with one of them. None when something else runs the app.
_app_control: dict = {"restart": None, "exit": None}


def _setup_logging(level: str) -> None:
    logging.basicConfig(
        level=getattr(logging, level.upper(), logging.INFO),
        format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )


def print_banner_safe(text: str) -> None:
    """Emit a (possibly Unicode-block) banner to stdout WITHOUT crashing on a non-UTF-8 stream.

    The ANSI Shadow splash (backend.core.branding.banner) is drawn from Unicode block/box chars
    (█ ╗ ═ ║ ╝ ╚ ╔). On a REAL interactive Windows console Python writes via WriteConsoleW so those
    print fine, but when stdout is PIPED/redirected on Windows the stream encoding is cp1252 and a
    bare ``print(text)`` raises UnicodeEncodeError. This helper makes the emission encoding-safe:

      1. Fast path — try a normal ``print(text)``. Succeeds on a UTF-8 stream or a real Win console.
      2. On UnicodeEncodeError — re-emit the same bytes as UTF-8 directly to the underlying binary
         buffer (``sys.stdout.buffer``), so the block art survives a cp1252/ascii-encoded pipe.
      3. If even that is unavailable (no .buffer, closed stream, etc.) — degrade to plain ASCII
         (render_banner_safe / APP_NAME) so the process NEVER dies just trying to print a banner.

    Import-safe on Linux (pure stdlib, no platform imports) and does nothing to TTY-gating — callers
    still decide WHEN to emit; this only governs HOW the bytes hit a non-UTF-8 stream.
    """
    try:
        print(text)
        return
    except UnicodeEncodeError:
        pass
    # cp1252/ascii pipe: write UTF-8 bytes straight to the binary buffer (bypasses the text codec).
    try:
        buf = sys.stdout.buffer  # type: ignore[attr-defined]
        buf.write((text + "\n").encode("utf-8"))
        buf.flush()
        return
    except Exception:
        # Last-ditch: a plain-ASCII brand so we still announce ourselves without ever crashing.
        try:
            print(render_banner_safe())
        except Exception:
            print(APP_NAME)


# One synthetic demo server per canonical vendor, and more of the ones that have a 3D drawing.
# RFC5737 documentation hosts + synthetic throwaway creds ONLY. Deterministic `demo-<name>`
# ids make the INSERT OR IGNORE seed idempotent (re-running every restart adds no duplicates).
# fanpilot_enabled is left at its default 0 — demo E2E toggles it per-vendor to exercise the
# routing / monitoring-only loop-skip journeys. (id, name, host, vendor)
_DEMO_SERVERS: list[tuple[str, str, str, str]] = [
    ("demo-dell", "Demo Dell R720", "192.0.2.10", "dell"),
    ("demo-supermicro", "Demo Supermicro 846", "192.0.2.11", "supermicro"),
    ("demo-hpe", "Demo HPE ProLiant", "192.0.2.12", "hpe"),
    ("demo-lenovo", "Demo Lenovo SR650", "192.0.2.13", "lenovo"),
    ("demo-ibm", "Demo IBM x3650 M4", "192.0.2.14", "ibm"),
    ("demo-generic", "Demo Generic BMC", "192.0.2.15", "generic"),
    ("demo-dell-sff", 'Demo Dell R720 2.5"', "192.0.2.16", "dell"),
    ("demo-dell-xd", "Demo Dell R720xd", "192.0.2.17", "dell"),
    ("demo-dell-xd-sff", 'Demo Dell R720xd 2.5"', "192.0.2.18", "dell"),
    ("demo-dell-1u", "Demo Dell R630", "192.0.2.19", "dell"),
    ("demo-dell-old", "Demo Dell R710", "192.0.2.20", "dell"),
    ("demo-supermicro-1u", "Demo Supermicro 5018D", "192.0.2.21", "supermicro"),
    ("demo-dell-new", "Demo Dell R770", "192.0.2.22", "dell"),
]

# The 3D drawings of the demo servers whose product name does not tell the version.
_DEMO_MODELS = {"demo-dell-sff": "poweredge-r720-sff", "demo-dell-xd-sff": "poweredge-r720xd-sff"}


async def _seed_demo_servers(db: Database, auth: AuthManager) -> None:
    """Seed the synthetic servers of demo mode.

    Idempotent: deterministic `demo-<name>` primary keys + `INSERT OR IGNORE` mean
    re-seeding on every restart is a no-op (no duplicate rows, no sentinel needed). Creds
    ("demo"/"demo") are throwaway and encrypted exactly as create_server does, so the rows
    are usable by the (vendor-ignoring) DemoIPMIService without ever touching real hardware.
    """
    from backend.api.server_routes import SERVER_COLORS
    from backend.core.crypto import encrypt

    key = auth.get_encryption_key()
    username_enc = encrypt("demo", key)
    password_enc = encrypt("demo", key)
    for idx, (sid, name, host, vendor) in enumerate(_DEMO_SERVERS):
        color = SERVER_COLORS[idx % len(SERVER_COLORS)]
        await db.execute(
            "INSERT OR IGNORE INTO servers "
            "(id, name, host, port, username_enc, password_enc, vendor, color) "
            "VALUES (?, ?, ?, 623, ?, ?, ?, ?)",
            (sid, name, host, username_enc, password_enc, vendor, color),
        )
    await db.commit()
    if await db.get_config("rack.models") is None:
        await db.set_config("rack.models", json.dumps(_DEMO_MODELS))


def _sync_update_network_routes(app: FastAPI, enabled: bool) -> None:
    """Register the network-capable update routes only when the configuration permits them.

    Called during startup, so the entries it adds are among those the next startup drops
    (see _drop_startup_routes): a restart that switched the check off does not keep serving
    the endpoint that performs it.
    """
    if enabled:
        app.include_router(update_network_router, prefix="/api/updates", tags=["Updates"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown."""
    global config, db, auth, ws_manager, module_loader, ipmi_service, update_service

    # Load config
    config = load_config()
    _setup_logging(config.logging.level)

    # D-04: keep the INFO default clean — tame uvicorn.access etc. at the INFO baseline so
    # "quiet == INFO with noisy loggers suppressed" holds in Docker too (idempotent on restart).
    suppress_noisy_loggers()

    # D-18: install the idempotent Windows-proactor ConnectionReset suppression early, before any
    # WS/HTTP traffic. No-op off Windows; the _PROACTOR_PATCHED guard makes it safe across restarts.
    _silence_proactor_connreset()

    # D-21: emit the branded banner ONCE via a TTY-independent print/log so it shows in
    # `docker logs` (the container runs cli() without a TTY). Gated on app.state.host_splash_shown:
    # cli() sets that flag ONLY on the interactive TTY path, where the rich splash (Task 2)
    # already shows the banner — so the host TTY never double-prints (REVIEWS MED: no-double-banner).
    # On Docker / non-TTY the flag is unset → the operator gets the banner here.
    if not getattr(app.state, "host_splash_shown", False):
        # render_banner_safe() degrades the figlet on a broken pyfiglet install; print_banner_safe()
        # degrades the EMISSION on a cp1252/piped stdout (the ANSI Shadow block chars would otherwise
        # raise UnicodeEncodeError under `docker logs`/redirected non-UTF-8 streams).
        print_banner_safe(render_banner_safe())  # render-safe figlet art; Docker logs capture it
        logger.info("%s", credits_line())  # credits via logger (INFO — visible by default, D-04)

    if config.demo:
        logger.info("*** DEMO MODE: no real hardware ***")

    # Save default config if missing
    data_dir = Path(config.data.db_path).parent
    save_default_config(data_dir / "config.yaml")

    # An already-deployed config.yaml was written under the default umask and holds the
    # session secret, so on a typical host every local account could read it. Writing it
    # owner-only only helps files this version creates; existing ones are repaired here, the
    # same way Database.connect() repairs the database on every start. Restricted to the
    # resolved data dir so a config passed by path — the example file in the test suite —
    # is never chmod'ed.
    _existing_config = data_dir / "config.yaml"
    if _existing_config.exists():
        _set_secure_permissions(_existing_config)

    # 04-W6-03: apply a pending restore (staged by POST /api/system/restore) BEFORE
    # connecting the DB, so the swapped-in ipmideck.db + encryption.key + config.yaml
    # are the ones that get opened this boot. No-op when data/staging/ is absent.
    from backend.api.system_routes import _apply_staging_if_present
    if await _apply_staging_if_present(config):
        # The settings came back too. Address, port and HTTPS are in use already: those count from
        # the next start.
        config = replace(load_config(), server=config.server)
        logger.info("Backup restored. Its address, port and HTTPS settings count from the next start")

    # Connect database
    db = Database(config.data.db_path)
    await db.connect()

    # Initialize auth
    auth = AuthManager(db)
    await auth.initialize()
    # SX0-A: thread the configured session lifetime (config.auth.session_expiry /
    # IPMIDECK_AUTH_SESSION_EXPIRY) into BOTH the token exp and the cookie max_age. This is
    # the single parse point; invalid values fall back to the 24h default without raising.
    # Only consulted when auth is enabled — no change to the is_auth_enabled() gating.
    auth.session_expiry_seconds = parse_duration_seconds(config.auth.session_expiry)

    # Convert any credential still stored in the older unauthenticated format. Must run
    # after the encryption key is loaded and before anything reads a credential — the
    # demo seed below writes rows, and the module background tasks started later read
    # them. Never fatal: both formats stay readable, so an install that fails to convert
    # keeps working exactly as before rather than losing fan control at startup.
    try:
        from backend.core.crypto import migrate_credentials
        await migrate_credentials(db, auth.get_encryption_key(), data_dir)
    except Exception:
        logger.exception("Could not convert stored credentials to the current format")

    # 08-04 (D-16): in demo mode, seed one synthetic server per canonical vendor so the
    # per-vendor journeys (tier badges, monitoring-only warnings, loop-skip, argv routing)
    # are visible + Playwright-testable WITHOUT hardware. Runs AFTER auth.initialize() so the
    # encryption key is ready; idempotent (INSERT OR IGNORE on deterministic demo ids) so it
    # re-runs safely every restart. RFC5737 hosts + throwaway creds only (CLAUDE.md).
    if config.demo:
        await _seed_demo_servers(db, auth)

    # Initialize IPMI service
    if config.demo:
        from backend.core.ipmi_demo import DemoIPMIService
        ipmi_service = DemoIPMIService()
    else:
        from backend.core.ipmi_service import LocalIPMIService
        ipmi_service = LocalIPMIService(timeout=config.ipmi.command_timeout)

    # 04-W6-02 / Decision J: construct the explicit ModuleContext and install it via
    # set_ctx(). Modules look it up FRESH at function-use time via get_ctx() — never
    # bound at import time. Replaces the former mutable-globals injection
    # (modules_pkg.db = db, ...). The EventBus is gone (04-W6-01), so ctx has no
    # `events` field.
    from backend.modules import ModuleContext, set_ctx
    ctx = ModuleContext(db=db, ipmi=ipmi_service, ws=ws_manager, config=config)
    set_ctx(ctx)

    # GAP-05: read persisted per-module enable state (written by ModuleLoader.set_enabled
    # via db.set_config) so a UI-disabled module stays disabled across restarts. No
    # prefix-scan helper exists on Database, so query each built-in id explicitly.
    persisted_enabled: dict[str, bool] = {}
    for mod_id in ModuleLoader.BUILTIN_MODULES:
        raw = await db.get_config(f"modules.{mod_id}.enabled")
        if raw is not None:
            persisted_enabled[mod_id] = raw.strip().lower() != "false"

    # Load modules (discover, run migrations, run setup hooks)
    module_loader = ModuleLoader(db)
    await module_loader.discover_and_load(
        ctx, config.modules, persisted_enabled=persisted_enabled
    )

    # Turn the OpenAPI pages back on for a demo instance or a debug-level run. This MUST
    # happen before the module routes and the SPA catch-all are registered below: the
    # catch-all swallows every path registered after it, so a later setup() would produce
    # routes that never match. The None check is required — lifespan re-enters for every
    # app instance a test builds, and re-running setup() unguarded appends a duplicate set
    # of routes each time.
    if (config.demo or config.logging.level.lower() == "debug") and app.openapi_url is None:
        app.openapi_url = "/openapi.json"
        app.docs_url = "/docs"
        app.redoc_url = "/redoc"
        app.setup()

    # FIX-04: dynamically mount only enabled modules' routes (with auth guard).
    # Disabled modules will never have their routes registered → 404 instead of 200.
    # IMPORTANT: must happen BEFORE the SPA fallback route is registered so FastAPI
    # routes module paths correctly (catch-all "/{full_path:path}" would shadow them).
    #
    # lifespan can run again on the same app object (every TestClient the suite builds does
    # it), so the routes the previous run added are dropped first.
    # include_router also wraps the router's lifespan_context one level deeper on every call;
    # restoring it keeps that chain the same depth, where it would otherwise grow with each
    # start until entering it overflows the stack.
    _drop_startup_routes(app)
    routes_before = {id(route) for route in app.router.routes}
    lifespan_context = app.router.lifespan_context
    module_loader.mount_routes(app, dependencies=[Depends(require_auth)])

    # The update service always exists, so the version history and the cached state are readable
    # in every configuration. Only the routes that can open a socket are conditional: with the
    # config switch off, /api/updates/check and /api/updates/consent are never registered, and
    # nothing in this process can start a request. Registered here, alongside the module routes,
    # because the SPA catch-all below shadows anything mounted after it.
    update_service = UpdateService(db, config)
    if _console_report[0] is not None:
        report = _console_report[0]
        update_service.announce = lambda status: _show_update_available(status, report)
    _sync_update_network_routes(app, config.updates.enabled)
    if not config.updates.enabled:
        logger.info("Update checks are switched off in the configuration")

    # Register SPA fallback AFTER all API routes (including dynamically mounted modules).
    # The catch-all /{full_path:path} must come last or it shadows module routes.
    _mount_spa(app)
    app.router.lifespan_context = lifespan_context
    _startup_routes.extend(
        route for route in app.router.routes if id(route) not in routes_before
    )

    # Before the tasks that report to it. Sends nothing until a bot and a chat are configured.
    try:
        await notifier.start(db, auth.get_encryption_key())
    except Exception:  # the fans matter more
        logger.exception("The Telegram notifications could not start")

    # Start module background tasks
    await module_loader.start_background_tasks()

    # Only starts when the switch is on AND the operator opted in; a no-op otherwise.
    await update_service.start()

    # Prefer effective bind values stashed by cli() (which applies CLI precedence
    # over config). Fall back to config values when uvicorn is launched directly
    # (e.g. from a test harness) without going through cli().
    effective_host = getattr(app.state, "effective_host", None) or config.server.host
    effective_port = getattr(app.state, "effective_port", None) or config.server.port
    # State the scheme: a container operator has no console to read, and "did TLS actually
    # come up?" is otherwise unanswerable from the log alone. It is reported from what the
    # launcher actually handed uvicorn, NOT from the config flag: a certificate can only be
    # supplied when the server object is built, so a process started without one serves
    # cleartext whatever the file says, and printing the flag would announce https over a
    # plaintext socket — the one lie an operator here cannot afford.
    #
    # An environment variable rather than app.state because --reload runs the app in a
    # reloader SUBPROCESS, which inherits the environment but not the parent's app object.
    # Anyone invoking uvicorn directly with --ssl-certfile can set it to say so.
    tls_active = os.environ.get("IPMIDECK_TLS_ACTIVE") == "1"
    logger.info(
        "%s started on %s://%s:%d",
        APP_NAME,
        "https" if tls_active else "http",
        effective_host,
        effective_port,
    )
    if config.server.https and not tls_active:
        logger.warning(
            "https is enabled in the configuration but this process was started without a "
            "certificate, so it is serving CLEARTEXT. Start it through the ipmideck command "
            "(what the container image does) instead of invoking uvicorn directly, or pass "
            "--ssl-certfile/--ssl-keyfile yourself."
        )
    # A bind reachable from the network without TLS puts the session cookie and every BMC
    # password typed into the UI on the wire in clear text. Refusing to start is not right
    # (a trusted LAN is a legitimate choice), but the operator should be told rather than
    # have to infer it.
    if effective_host not in ("127.0.0.1", "::1", "localhost") and not tls_active:
        logger.warning(
            "Listening on %s without TLS: session cookies and BMC credentials are sent "
            "in cleartext. Enable https in config.yaml or terminate TLS at a proxy.",
            effective_host,
        )
    # Until first-run setup completes there is no account, and nothing over HTTP distinguishes
    # the operator from anyone else who can reach the port: whoever answers the setup wizard
    # first owns the instance. The window closes on its own the moment setup is completed, so
    # the fix is to make sure the operator knows it is open rather than to add a mechanism.
    if not await auth.has_user():
        logger.warning(
            "No account configured yet: anyone who can reach %s:%d can complete the setup "
            "wizard and claim this instance. Finish first-run setup now.",
            effective_host, effective_port,
        )
    # Every server is reached through ipmitool, and a pip install cannot bring it along or even
    # look for it, so this is the first point at which its absence can be noticed. Starting
    # anyway keeps the web UI reachable to show the same advice; the warning is not repeated
    # by the poll loops that will now fail.
    if not config.demo and find_ipmitool() is None:
        report_missing()
    # The running version and where to read what changed, in front of anyone who reads the log —
    # including through `docker logs`, where there is no console header. Sends nothing.
    logger.info("Version %s, changelog: %s", VERSION, CHANGELOG_URL)
    if config.demo:
        logger.info("Demo mode active: 6 virtual servers (one per vendor) with simulated data")

    yield

    # Shutdown
    logger.info("Shutting down...")
    await update_service.stop()
    await ipmi_service.stop()
    await module_loader.stop_background_tasks()
    # After the fans are back to their servers: nothing may delay that.
    await notifier.stop()
    await db.close()
    logger.info("Shutdown complete")


# === FastAPI App ===

# The interactive OpenAPI pages are constructed disabled and re-enabled inside lifespan()
# for a demo instance or a debug-level run. They map every route in the app for an
# anonymous caller, which is reconnaissance we don't owe a stranger; in a demo the API is
# the thing being shown, and at debug level the operator asked for the detail.
app = FastAPI(
    title=APP_NAME,
    version=VERSION,
    lifespan=lifespan,
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)


@app.exception_handler(RequestValidationError)
async def _refuse_wrong_shape(_request, exc: RequestValidationError):
    """Say what is wrong with a request without repeating it, as FastAPI does by itself.

    What was sent may be a password, and a NaN in it cannot be written in the answer.
    """
    problems = [{k: e[k] for k in ("type", "loc", "msg")} for e in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": problems})


# Methods that can change state. Safe methods are never blocked: a cross-origin GET
# cannot be turned into a write, and blocking them would break ordinary links.
_STATE_CHANGING_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})


def _split_url(value: str):
    """urlsplit() that answers None for a value it cannot parse.

    Origin, Referer and the trusted_origins entries are all free text; urlsplit raises
    ValueError on some of it (an unclosed IPv6 bracket such as "http://[::1"), and every
    caller here treats an unreadable value as "not this server".
    """
    try:
        return urlsplit(value)
    except ValueError:
        return None


def _same_authority(candidate: str, host_header: str, request_scheme: str) -> bool:
    """Return True if ``candidate`` (an Origin/Referer URL) targets this exact server.

    The comparison is on the AUTHORITY — host AND port. Cookie same-site rules treat
    every port on a host as one site, so another service listening on a different port
    of the same machine can drive authenticated requests here; comparing the port is
    exactly what closes that.

    The scheme is only enforced when the request itself arrived over TLS. Behind a
    TLS-terminating proxy the app sees plain http and cannot know its external scheme,
    so demanding an exact scheme match would reject every proxied deployment.
    """
    parsed = _split_url(candidate)
    if parsed is None or not parsed.netloc:
        return False
    if request_scheme == "https" and parsed.scheme and parsed.scheme != "https":
        return False
    return parsed.netloc.lower() == host_header.lower()


def _is_trusted_origin(candidate: str, trusted: list[str]) -> bool:
    """Return True if ``candidate`` matches an origin the operator declared as this server's.

    Behind a reverse proxy that rewrites Host — nginx does not preserve it unless told to —
    the browser's Origin can never equal the Host this app sees, so the authority comparison
    alone would refuse every state-changing request in an otherwise correct deployment. This
    list is the operator's statement of the address the dashboard is really served at.

    It narrows nothing else: an origin that is neither this server's own authority nor on the
    list is still rejected. An entry written without a scheme matches on authority alone; an
    entry with one requires the scheme to match too, so listing an https origin does not also
    trust its cleartext twin.
    """
    if not trusted:
        return False
    parsed = _split_url(candidate)
    if parsed is None or not parsed.netloc:
        return False
    for entry in trusted:
        # A bare "host:port" has no scheme, and urlsplit would read the host as one. Forcing
        # the netloc form first makes both spellings parse the same way.
        allowed = _split_url(entry if "//" in entry else f"//{entry}")
        if allowed is None or not allowed.netloc or allowed.netloc.lower() != parsed.netloc.lower():
            continue
        if allowed.scheme and allowed.scheme.lower() != parsed.scheme.lower():
            continue
        return True
    return False


@app.middleware("http")
async def _origin_guard(request, call_next):
    """Reject state-changing requests a foreign origin caused the browser to send.

    Several endpoints take no request body, so a browser can submit them cross-origin
    as a simple request — no preflight, cookies attached — and the app had no way to
    tell that apart from a click in its own UI.

    A request with NO Origin and NO Referer is allowed through: command-line clients,
    the container health check and server-to-server callers legitimately send neither,
    and rejecting them would break every non-browser integration to stop an attack only
    a browser can mount. Browsers always attach Origin to a cross-origin state-changing
    request, so "present and pointing elsewhere" is the signal worth acting on.

    Deployments behind a proxy that rewrites Host must list their external address in
    ``server.trusted_origins``; without it the comparison below can never succeed there.
    """
    if request.method in _STATE_CHANGING_METHODS:
        stated = request.headers.get("origin") or request.headers.get("referer")
        host_header = request.headers.get("host")
        if (
            stated
            and host_header
            and not _same_authority(stated, host_header, request.url.scheme)
            and not _is_trusted_origin(stated, config.server.trusted_origins)
        ):
            return JSONResponse(
                status_code=403,
                content={"success": False, "error": "Cross-origin request rejected"},
            )
    return await call_next(request)


# Only the app's own files may run. Styles are allowed inline because the charts and the toasts
# write theirs on the elements.
_CSP = "; ".join((
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
))


# Far more than any page sends. A backup is read by its own route, which wants a login first.
MAX_BODY_BYTES = 2 * 1024 * 1024
_ANY_SIZE = "/api/system/restore"


class _LimitBody:
    """Refuse a large request while it arrives: it is read in memory before the login is checked."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["path"] == _ANY_SIZE:
            return await self.app(scope, receive, send)
        stated = dict(scope["headers"]).get(b"content-length", b"0")
        refusal = JSONResponse(status_code=413, content={"detail": "Request too large"})
        if stated.isdigit() and int(stated) > MAX_BODY_BYTES:
            return await refusal(scope, receive, send)
        arrived, answered = 0, False

        async def counted():
            nonlocal arrived
            message = await receive()
            arrived += len(message.get("body", b""))
            if arrived > MAX_BODY_BYTES:
                raise HTTPException(status_code=413, detail="Request too large")
            return message

        async def noted(message):
            nonlocal answered
            answered = True
            await send(message)

        try:
            await self.app(scope, counted, noted)
        except Exception:
            # A route that reads the body by itself lets the refusal through, and the middleware in
            # between wraps it, so that nothing makes an answer of it.
            if arrived <= MAX_BODY_BYTES or answered:
                raise
            await refusal(scope, receive, send)


app.add_middleware(_LimitBody)


@app.middleware("http")
async def _security_headers(request, call_next):
    """Attach defensive response headers to everything the app serves.

    The content policy lets only the app's own scripts run. Its frame-ancestors (plus the
    legacy X-Frame-Options) keeps the dashboard out of a
    hostile iframe, which is what turns a stolen click into a power-off. nosniff stops a
    stored sensor string from being re-interpreted as script. no-referrer keeps LAN
    hostnames out of Referer headers sent to third parties.

    HSTS is emitted ONLY over an https request: sent over plain http it is ignored by
    browsers, but if it ever were honoured on a LAN name it would strand the operator
    with no way back to http.
    """
    response = await call_next(request)
    # The API pages of the demo and debug modes load their code from a public CDN.
    is_api_page = request.url.path in (app.docs_url, app.redoc_url)
    response.headers.setdefault(
        "Content-Security-Policy", "frame-ancestors 'none'" if is_api_page else _CSP
    )
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    if request.url.scheme == "https":
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000")
    return response


# === WebSocket endpoint ===

# How often an open connection re-checks that its session is still good. This is the
# eviction latency being bought: after a password change or an expiry, a socket opened
# earlier keeps receiving telemetry for at most this long. One row read per connection per
# interval, on a single-user LAN dashboard.
_WS_REVALIDATE_SECONDS = 60


def _ws_origin_allowed(websocket: WebSocket) -> bool:
    """True if this handshake did not come from another site.

    A WebSocket handshake is not subject to the same-origin policy: any page the operator
    visits can open a socket to this app and it will carry their cookie. Comparing the
    stated origin against the Host the request was addressed to needs no configuration and
    survives being reached by address, hostname or any port — which a fixed allow-list
    would not, on a box the operator reaches half a dozen different ways.

    It does consult ``server.trusted_origins`` for the one case the comparison cannot
    handle: behind a proxy that rewrites Host, Origin can never equal it, and rejecting the
    handshake would leave the dashboard loaded but with no live data and nothing in the UI
    to explain why. That is the same setting the HTTP guard uses, so an operator configures
    it once.

    A missing Origin is allowed: command-line clients and health checks send none, and
    browsers always send one for a cross-origin handshake, so "present and pointing
    elsewhere" is the signal worth acting on.
    """
    origin = websocket.headers.get("origin")
    if not origin:
        return True
    host_header = websocket.headers.get("host")
    parsed = _split_url(origin)
    if parsed is None:
        return False
    if host_header and parsed.netloc.lower() == host_header.lower():
        return True
    return _is_trusted_origin(origin, config.server.trusted_origins)


async def _ws_session_valid(session: str | None) -> bool:
    """Whether a session cookie still authorises a connection, right now.

    Both conditions that end a session are covered by this one call: the token carries its
    own expiry, and it is bound to a fingerprint of the stored password hash, so a password
    change invalidates it too.
    """
    if not await auth.is_auth_enabled():
        return True
    username = await auth.verify_session_token_async(session) if session else None
    if not username:
        return False
    # A token signed for an account that has since been replaced must not stay valid,
    # same check the HTTP guard makes.
    return await db.fetchone(
        "SELECT 1 FROM users WHERE username = ? LIMIT 1", (username,)
    ) is not None


@app.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    session: Annotated[str | None, Cookie()] = None,
):
    # Origin first, before the auth gate: it has to apply in open-access mode too, which
    # is exactly when a socket opened by another site costs the most.
    if not _ws_origin_allowed(websocket):
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    if not await _ws_session_valid(session):
        # Closing before accept() makes this a rejected handshake, not a dropped socket.
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await ws_manager.connect(websocket)
    try:
        while True:
            try:
                await asyncio.wait_for(
                    websocket.receive_text(), timeout=_WS_REVALIDATE_SECONDS
                )
            except asyncio.TimeoutError:
                # Nothing arrived, which is the normal case — the client never sends. The
                # timeout is only here to give the check below somewhere to happen.
                pass
            # Authorising once at the handshake would let a connection outlive the session
            # that opened it indefinitely, since a socket can stay open for days.
            if not await _ws_session_valid(session):
                await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
                break
    except WebSocketDisconnect:
        pass
    finally:
        # Also covers the policy close above, which would otherwise leave the connection
        # in the manager's list until a broadcast happened to fail on it.
        ws_manager.disconnect(websocket)


# === Mount API routes (static, at import time) ===

from backend.api.auth_routes import router as auth_router
from backend.api.server_routes import router as server_router
from backend.api.system_routes import router as system_router
from backend.api.dashboard_routes import router as dashboard_router
from backend.api.module_routes import router as module_router
from backend.api.integration_routes import router as integration_router
from backend.api.notification_routes import router as notification_router
from backend.api.update_routes import network_router as update_network_router
from backend.api.update_routes import router as update_router
from backend.integrations.mcp import router as mcp_router
from backend.integrations.rest import refused, router as rest_router
from backend.integrations.servers import Refused

app.include_router(auth_router, prefix="/api/auth", tags=["Auth"])
app.include_router(server_router, prefix="/api/servers", tags=["Servers"], dependencies=[Depends(require_auth)])
app.include_router(system_router, prefix="/api", tags=["System"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["Dashboard"], dependencies=[Depends(require_auth)])
app.include_router(module_router, prefix="/api/admin/modules", tags=["Modules"], dependencies=[Depends(require_auth)])
app.include_router(notification_router, prefix="/api/notifications", tags=["Notifications"], dependencies=[Depends(require_auth)])
app.include_router(integration_router, prefix="/api/integrations", tags=["Integrations"], dependencies=[Depends(require_auth)])
# For other systems. Each route asks for a key instead of the login, which does not count here.
app.include_router(rest_router, prefix="/api/v1", tags=["For other systems"])
app.include_router(mcp_router, tags=["For other systems"])
app.add_exception_handler(Refused, refused)
# Version history and cached state only — neither route can reach the network, so both are
# available unconditionally. The routes that CAN open a socket are registered in lifespan, and
# only when the configuration allows it.
app.include_router(update_router, prefix="/api/updates", tags=["Updates"])


def _resolve_spa_file(full_path: str, root: Path) -> Path | None:
    """Resolve a SPA request path to a contained file under ``root``.

    SEC-01 (F1): the catch-all is the only pre-auth request handler in the app,
    so an escaping path here is an unauthenticated arbitrary-file read. Returns
    the canonicalised file when it is BOTH inside ``root`` and an existing file;
    returns None in every other case, meaning "fall back to index.html".

    None is returned (rather than raising) so the handler never leaks the reason
    a path was refused, and never turns a hostile path into a 500:
    ``Path.resolve()`` raises ValueError on an embedded NUL byte, and an
    over-long / UNC-shaped path can stall resolution on a network lookup.
    """
    if not full_path or len(full_path) > 1024:
        return None
    if "\x00" in full_path:
        return None
    try:
        candidate = (root / full_path).resolve()
    except (ValueError, OSError):
        return None
    if not candidate.is_relative_to(root):
        return None
    if not candidate.is_file():
        return None
    return candidate


# Routes the last lifespan run registered: the enabled modules' routers, /assets and the SPA
# catch-all. Kept so the next run on the same app object can remove exactly these.
_startup_routes: list = []


def _drop_startup_routes(app: FastAPI) -> None:
    """Remove the routes a previous lifespan run registered on this app."""
    if not _startup_routes:
        return
    stale = {id(route) for route in _startup_routes}
    app.router.routes[:] = [route for route in app.router.routes if id(route) not in stale]
    _startup_routes.clear()


def _mount_spa(app: FastAPI) -> None:
    """Register static file serving and SPA fallback route.

    Called at the END of lifespan startup, AFTER all API routes (including
    dynamically mounted module routes) are registered. The catch-all
    /{full_path:path} route must be last — any route registered after it is
    unreachable because FastAPI matches routes in registration order.
    """

    static_dir = Path(__file__).parent / "static"
    if not static_dir.exists():
        return

    from fastapi.responses import FileResponse

    # Serve static assets (JS, CSS, images) directly
    if (static_dir / "assets").exists():
        # Not every Python knows the first, Windows can answer plain text for the others, and
        # browsers refuse all of them with the wrong type.
        for kind, ending in (
            ("image/webp", ".webp"), ("text/javascript", ".js"), ("text/css", ".css"),
        ):
            mimetypes.add_type(kind, ending)
        app.mount("/assets", StaticFiles(directory=str(static_dir / "assets")), name="static-assets")

    spa_root = static_dir.resolve()
    index_file = spa_root / "index.html"
    # The page names its hashed bundles, so a browser that kept an old copy after an upgrade asks
    # for files that no longer exist. "no-cache" still allows caching, but only after the
    # browser has checked with the server, which the ETag makes a cheap 304.
    index_headers = {"Cache-Control": "no-cache"}

    # SPA fallback: non-API routes return index.html for React Router.
    # API paths (/api/*) that don't match a registered route return 404 —
    # this is critical for FIX-04: disabled modules must return 404, not 200.
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        from fastapi import HTTPException

        # Reject unmatched /api/* paths so disabled modules return 404 (not SPA).
        # MUST stay first: this is the FIX-04 disabled-module contract.
        # Programs look for documents under .well-known/ and would take the page for one.
        if full_path.startswith(("api/", ".well-known/")):
            raise HTTPException(status_code=404, detail="Not found")

        # Try to serve the exact file first (favicon.svg, etc.), but only when
        # it is contained under the SPA root (SEC-01 / F1).
        file_path = _resolve_spa_file(full_path, spa_root)
        if file_path is not None and file_path != index_file:
            return FileResponse(file_path)
        # Otherwise return index.html for React Router
        return FileResponse(index_file, headers=index_headers)


# === CLI entry point ===

def _show_update_available(status, show) -> None:
    """The newer version, where to read about it, and the command that installs it."""
    kind = "security release" if status.is_security else "release"
    show(
        f"Version {status.latest_version} is available ({kind}): {status.release_url}",
        "bold red" if status.is_security else "bold green",
    )
    command = upgrade_command(status.install_method, status.latest_version)
    if command:
        show(f"Upgrade with: {command}", "cyan")


def _report_update_status(status, show) -> None:
    """Describe the outcome of a console-requested update check through ``show(line, style)``.

    The console passes its report(), which writes to the body whatever the verbosity. A log record
    would not: at WARNING verbosity, or with ``logging.level: error``, the answer would be filtered
    out while the "Checking…" line above it stayed, and the operator would never hear back. The
    update service keeps its own log records of what it found.
    """
    if status.error:
        show(f"Update check did not complete: {status.error}", "yellow")
    # A failed check keeps the update an earlier one found, so it is still reported.
    if status.update_available:
        _show_update_available(status, show)
    elif not status.error:
        show(f"Version {VERSION} is the latest published release", "green")


async def _run_console_update_check(service, show) -> None:
    """Run the check the console's update key asked for and show its outcome with ``show``."""
    try:
        status = await service.check_now()
    except Exception:
        logger.debug("The console update check raised unexpectedly", exc_info=True)
        show("The update check could not be completed", "yellow")
        return
    _report_update_status(status, show)


def _console_update_callback(early_cfg, callback):
    """What the console's update key is wired to: ``callback``, or None when the switch is off.

    Read from the same configuration the app will load, so the key and the routes agree about what
    is permitted, and with None the key says checks are off instead of scheduling work that would
    be refused. A configuration that could not be read here keeps the key wired: the service reads
    the switch again before every lookup and refuses when it is off.
    """
    if early_cfg is None or early_cfg.updates.enabled:
        return callback
    return None


def _build_arg_parser() -> argparse.ArgumentParser:
    """Build the cli() argument parser (factored out so the subcommand routing is unit-testable).

    Subcommands (r7): `start` is the primary serve command; `serve` is kept as a deprecated alias;
    a bare invocation (no command) also serves. Only `reset-password` short-circuits in cli() (along
    with the --gen-cert / --reload flag early-returns). So `ipmideck start`, `ipmideck`, and
    `ipmideck --host H --port P` all reach the serve path, while `ipmideck reset-password` does not.
    The Docker image runs `ipmideck --host 0.0.0.0 --port 3000 start`, i.e. this same serve path.
    """
    parser = argparse.ArgumentParser(description=f"{APP_NAME}, IPMI management platform")
    # default=None sentinels — lets us detect whether the user explicitly passed
    # --host/--port so config.yaml can supply the value when the flag is absent.
    parser.add_argument("--host", default=None, help="Bind host (default from config.yaml or 0.0.0.0)")
    parser.add_argument("--port", type=int, default=None, help="Bind port (default from config.yaml or 3000)")
    parser.add_argument("--demo", action="store_true", help="Run in demo mode with simulated data")
    parser.add_argument("--config", type=str, help="Path to config.yaml")
    parser.add_argument("--reload", action="store_true", help="Enable auto-reload (dev)")
    parser.add_argument(
        "--gen-cert",
        action="store_true",
        help="Generate a self-signed cert+key pair under data/certs/, write the paths to "
             "config.yaml, and exit. Set server.https=true to enable HTTPS.",
    )

    subparsers = parser.add_subparsers(dest="command")
    # `start` is the primary serve command; bare (no command) also serves.
    subparsers.add_parser("start", help="Start the server (default)")
    # `serve` kept as a deprecated alias of `start` so existing docs/scripts keep working.
    subparsers.add_parser("serve", help="Start the server (deprecated alias of `start`)")
    subparsers.add_parser("reset-password", help="Reset admin password")
    subparsers.add_parser(
        "rotate-session-secret",
        help="Rotate the session signing secret: invalidates every existing "
             "session cookie, including any minted from a stolen/copied database",
    )
    return parser


def _reexec_args(argv: list[str]) -> list[str]:
    """Strip --host/--port (and the -p alias) + their values from argv for the restart re-exec (r10).

    The restart (key 'r') re-execs a FRESH process via `python -m backend.main <args>` so it re-reads
    config.yaml — where the change-bind flow (D-15d) JUST persisted the new host/port. If we passed
    the ORIGINAL --host/--port CLI override through, the new process would re-bind the OLD value and
    the change-bind would never take effect. So this drops the bind flags (and their value tokens),
    letting config.yaml supply the bind, while keeping every OTHER arg verbatim (e.g. `start`,
    `--demo`, `--config <path>`, `--reload`).

    Handles BOTH forms:
      • space-separated  `--host 0.0.0.0`  /  `--port 8080`  /  `-p 8080`  → drop the flag AND the
        following value token.
      • combined equals  `--host=0.0.0.0`  /  `--port=8080`  /  `-p=8080`  → drop just the one token.

    Pure (returns a NEW list, never mutates argv) so it is unit-testable without any process spawn.
    The `-p` short alias is handled defensively: the current parser does not define it, but stripping
    it is harmless if absent and robust if it is ever added as a --port alias.
    """
    # Flags whose VALUE is a separate following token (space-separated form).
    _value_flags = {"--host", "--port", "-p"}
    # Combined `--flag=value` prefixes to drop as a single token.
    _equals_prefixes = ("--host=", "--port=", "-p=")

    out: list[str] = []
    skip_next = False
    for tok in argv:
        if skip_next:
            # This token is the VALUE of a just-dropped space-separated bind flag — drop it too.
            skip_next = False
            continue
        if tok in _value_flags:
            skip_next = True  # drop this flag AND its following value token
            continue
        if tok.startswith(_equals_prefixes):
            continue  # combined form: the value is in this same token, drop the whole thing
        out.append(tok)
    return out


def _do_restart(platform: str, argv_tail: list[str], execv=None, popen=None) -> None:
    """Perform the post-teardown restart action, PLATFORM-SPLIT (04.1-04 gap-closure r11).

    The caller (_serve_forever) has ALREADY run the graceful shutdown (lifespan fan-restore inside
    server.serve() — FIX-03 L1) and torn the console down (rich Live alternate screen restored) before
    calling this. This function only decides HOW to relaunch:

      • POSIX (platform != "win32"):
        os.execv replaces the process IN PLACE (same PID, controlling terminal inherited) — reliable.
        Re-exec `python -m backend.main` + _reexec_args(argv_tail) so the fresh process re-reads
        config.yaml (where change-bind persisted the new host/port) with --host/--port STRIPPED, so the
        persisted bind wins over the old CLI override. If execv raises OSError (rare: bad interpreter
        path / platform quirk), fall back to subprocess + sys.exit(0) so 'r' still restarts.

      • Windows (platform == "win32"):
        Windows has NO true exec(); os.execv is EMULATED as spawn-child + exit-parent, and for an
        INTERACTIVE console app the console/stdin handoff breaks (host UAT: pressing 'r' kept the OLD
        bind and then froze — r/ESC/Ctrl+C dead until the terminal was closed). The reliable path is the
        operator's proven manual flow: do NOT execv and do NOT spawn — print a clear relaunch hint and
        RETURN cleanly so the caller's finally (cache_task cancel, idempotent console.stop/join) runs and
        the process exits normally; the user reruns `ipmideck start` in their shell (a fresh process that
        re-reads config.yaml and binds the new host/port).

    execv/popen are INJECTABLE so this is unit-testable without a real exec or process spawn; they
    default to the real stdlib os.execv / subprocess.Popen used in production.
    """
    if platform == "win32":
        # Windows has no true exec(); emulated exec/subprocess hand the interactive console off
        # unreliably (observed: child froze, old bind retained). The reliable path is the user's
        # manual flow: exit cleanly and let the shell relaunch a fresh process (which re-reads
        # config.yaml and binds the new host/port).
        print()
        print(f"{APP_NAME}: restart required to apply the new bind.")
        print("  Run  ipmideck start  again to restart.")
        print()
        return  # caller's finally runs (teardown) → asyncio.run returns → cli() returns → clean exit

    # POSIX: in-place re-exec a fresh process with the bind flags stripped.
    if execv is None:
        execv = os.execv
    argv = [sys.executable, "-m", "backend.main"] + _reexec_args(argv_tail)
    try:
        execv(sys.executable, argv)
    except OSError as e:
        logger.error("os.execv failed (%s); falling back to subprocess", e)
        import subprocess

        if popen is None:
            popen = subprocess.Popen
        try:
            popen(argv, shell=False)
        except Exception as e2:
            logger.error("subprocess restart fallback failed (%s)", e2)
        sys.exit(0)


def _make_graceful_signal_handler(server_box: list):
    """Build the cross-platform SIGINT/SIGTERM handler used by cli() (factored out so it is unit-testable).

    Returns a ``handler(signum, frame)`` closing over ``server_box`` (a one-element list shared with
    _serve_forever, which sets server_box[0] to the live _NoSignalServer once serving):
      • server_box[0] is a live server  → flip server.should_exit = True. uvicorn exits its serve
        loop, the FastAPI lifespan shutdown runs (fans restored — FIX-03 layer 1), asyncio.run()
        returns and the process exits cleanly. No sys.exit, so no SystemExit traceback (r9).
      • server_box[0] is None (pre-serve Ctrl+C, early boot before the server object exists)
        → sys.exit(0): nothing to flip, exit cleanly (FIX-03 layer 2 — preserved).

    Installed via signal.signal (NOT loop.add_signal_handler) so it works on Windows (ProactorEventLoop
    lacks add_signal_handler) AND POSIX — that mismatch was the r9 root cause.
    """

    def _graceful_signal(signum, _frame):
        srv = server_box[0]
        if srv is not None:
            srv.should_exit = True  # graceful: uvicorn loop exits → lifespan shutdown → fan restore
        else:
            sys.exit(0)  # pre-serve: nothing to flip, exit cleanly

    return _graceful_signal


def _stop_with_the_terminal(stop, stopped: threading.Event) -> None:
    """Closing the terminal stops the app like Ctrl+C: the fans are given back to the servers."""
    if sys.platform != "win32":
        # nohup has it ignored, to keep running without the terminal.
        if signal.getsignal(signal.SIGHUP) != signal.SIG_IGN:
            signal.signal(signal.SIGHUP, stop)
        return

    # Ctrl+Break, and what programs that run the app as a service send to stop it.
    signal.signal(signal.SIGBREAK, stop)

    import ctypes
    from ctypes import wintypes

    @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.DWORD)
    def closing(event: int) -> bool:
        if event not in (2, 6):  # the window closes, or the computer shuts down
            return False
        stop(event, None)
        # Windows ends the process when this returns, or after about 5 seconds.
        stopped.wait()
        return True

    _stop_with_the_terminal.kept = closing  # ctypes does not keep it alive
    ctypes.windll.kernel32.SetConsoleCtrlHandler(closing, True)


def cli():
    parser = _build_arg_parser()
    args = parser.parse_args()

    if args.demo:
        os.environ["IPMIDECK_DEMO"] = "true"

    if args.config:
        os.environ["IPMIDECK_CONFIG_PATH"] = args.config

    if args.command == "reset-password":
        _reset_password()
        return

    if args.command == "rotate-session-secret":
        _rotate_session_secret()
        return

    if args.gen_cert:
        # Generate a pair under data/certs/, persist the paths, then exit. Serving over
        # TLS also generates on demand, so this is only for operators who want the file
        # to exist (to import into a trust store) before flipping the setting.
        from backend.core.certs import generate_self_signed
        cfg = load_config()
        cert_dir = Path(cfg.data.db_path).parent / "certs"
        cert_path, key_path = generate_self_signed(cert_dir)
        update_server_yaml({"cert_file": str(cert_path), "key_file": str(key_path)})
        print(f"Generated: {cert_path}")
        print(f"Generated: {key_path}")
        print("Wrote cert_file/key_file to config.yaml. Set server.https=true and restart "
              "to serve over HTTPS.")
        print("Browsers will warn that the issuer is unknown until you import the "
              "certificate into the system or browser trust store.")
        return

    # === FIX-02 gap closure: load config BEFORE uvicorn.run() ===
    # Without this, uvicorn binds using argparse defaults (or None) before
    # lifespan() ever calls load_config(), so server.host/port from config.yaml
    # (or IPMIDECK_CONFIG_PATH-pointed file) are silently ignored at bind time.
    # lifespan() still calls load_config() again — that is idempotent and
    # intentional (lifespan needs an AppConfig for module setup regardless of
    # how uvicorn was bound, e.g., when running via `uvicorn backend.main:app`).
    try:
        early_cfg = load_config()
    except Exception as e:
        # If config is malformed, fall back to hardcoded defaults so the
        # server can still start and surface the error during lifespan.
        # Logging is not yet configured here, so use print to stderr.
        print(f"WARNING: early config load failed ({e}); using CLI/hardcoded defaults for bind", file=sys.stderr)
        early_cfg = None

    # Precedence: explicit CLI flag > config (which itself = env var > yaml > hardcoded) > hardcoded fallback.
    # argparse default=None means args.host/args.port is None iff the user did NOT pass the flag.
    effective_host = args.host if args.host is not None else (early_cfg.server.host if early_cfg is not None else "0.0.0.0")
    effective_port = args.port if args.port is not None else (early_cfg.server.port if early_cfg is not None else 3000)

    # Stash the resolved bind values on app.state so lifespan() can log them.
    # Without this, the startup log line would print config.server.host/port and
    # lie when CLI flags override config (e.g. --port 8080 with config :9999).
    # lifespan() reads via getattr(..., None) so a direct uvicorn invocation
    # (no cli()) still falls back to config.server.* correctly.
    app.state.effective_host = effective_host
    app.state.effective_port = effective_port

    # ============================================================================
    # BIND PRECEDENCE (documented contract — D-15d correction):
    #   effective_host/port (computed above) = explicit CLI flag > config (env >
    #   yaml > hardcoded). config itself already applies IPMIDECK_SERVER_HOST/PORT
    #   over yaml (see config._apply_env_overrides). So a value persisted to
    #   config.yaml by the menu's change-bind action (D-15d) is OVERRIDDEN by an
    #   env var or a CLI --host/--port on the next boot — env/CLI always win. The
    #   Docker bind is unaffected: the container's CMD passes --host/--port on the
    #   command line, which win over any persisted config value.
    # ============================================================================

    # === --reload dev fast path (REVIEWS MED) ===
    # --reload needs uvicorn's own process supervisor (a reloader parent process),
    # which is incompatible with the embedded uvicorn.Server/Config model below.
    # When --reload is requested we fall back to the ORIGINAL uvicorn.run(reload=True)
    # path and SKIP the console entirely: no port guard rewrite, no _NoSignalServer,
    # no key listener. --reload is dev-only and intentionally bypasses the interactive
    # console + single-instance guard.
    if args.reload:
        uvicorn_kwargs = dict(
            host=effective_host, port=effective_port, reload=True, log_level="info"
        )
        if early_cfg is not None:
            tls = resolve_tls_files(early_cfg)
            if tls is not None:
                uvicorn_kwargs["ssl_certfile"], uvicorn_kwargs["ssl_keyfile"] = tls
                os.environ["IPMIDECK_TLS_ACTIVE"] = "1"
            elif early_cfg.server.https:
                print(
                    "WARNING: https is enabled but no certificate could be set up. "
                    "Starting over plain HTTP.",
                    file=sys.stderr,
                )
        if early_cfg is not None and early_cfg.server.forwarded_allow_ips:
            uvicorn_kwargs["forwarded_allow_ips"] = early_cfg.server.forwarded_allow_ips
        uvicorn.run("backend.main:app", **uvicorn_kwargs)
        return

    # Lazy import (E402-clean): the console module is the high-risk rich/keypress
    # surface; import it only on the serve path, after the TTY-independent fast
    # paths (reset-password / gen-cert / --reload) have already returned.
    from backend.console import (
        ADDRESS_UNAVAILABLE,
        PORT_IN_USE,
        ConsoleUI,
        bind_problem,
        browsable_url,
        is_interactive,
        keep_terminal,
        start_key_listener,
    )

    # === Single-instance guard ===
    # Distinguish "port already in use" (a second backend: refuse, don't fight over the BMC)
    # from "address unavailable / not permitted" (bad host, IPv6-only, privileged port).
    problem = bind_problem(effective_host, effective_port)
    if problem == ADDRESS_UNAVAILABLE:
        print(
            f"ERROR: {APP_NAME} cannot bind {effective_host}:{effective_port}: "
            f"address unavailable or not permitted.",
            file=sys.stderr,
        )
        sys.exit(1)
    if problem == PORT_IN_USE:
        print(
            f"ERROR: {APP_NAME} refused to start: port {effective_port} is already "
            f"in use on {effective_host} (another instance may be running).",
            file=sys.stderr,
        )
        sys.exit(1)

    # === FIX-03 / signal coordination (REVIEWS HIGH-4; r9 cross-platform rewrite) ===
    # ONE cross-platform handler (_make_graceful_signal_handler), installed via signal.signal so it
    # works on BOTH Windows AND POSIX (loop.add_signal_handler is unsupported on the Windows
    # ProactorEventLoop — the r9 root cause: the old repoint silently failed there, so the emergency
    # sys.exit handler stayed installed and got hit by uvicorn's capture_signals re-raise → ugly
    # SystemExit/CancelledError traceback). Three regimes, documented:
    #   1. BEFORE the server object exists (early boot / pre-serve failure): the handler sees
    #      server_box[0] is None and sys.exit(0)s so a Ctrl+C during boot still exits cleanly
    #      (FIX-03 layer 2 — preserved).
    #   2. ONCE serving (server_box[0] is the live _NoSignalServer): the SAME handler flips
    #      server.should_exit = True, so SIGINT/SIGTERM make uvicorn exit its serve loop and run the
    #      FastAPI lifespan shutdown (fans restored — FIX-03 layer 1) instead of a bare sys.exit.
    #      _NoSignalServer.capture_signals() is a no-op (see the class) so uvicorn never restores or
    #      re-raises the signal — no traceback. The KeyboardInterrupt wrapper around asyncio.run()
    #      stays as a backstop.
    #   3. The kill -9 / power-loss backstop stays the fanpilot startup-recovery query
    #      (FIX-03 layer 3) — unchanged.
    # server_box is shared with _serve_forever (it sets server_box[0] once the server is live), so the
    # handler — installed BEFORE the loop starts — flips should_exit on the live server when serving
    # and only sys.exit()s in the pre-serve window. Defined here in cli() so it can see server_box.
    server_box: list[_NoSignalServer | None] = [None]
    _graceful_signal = _make_graceful_signal_handler(server_box)
    signal.signal(signal.SIGTERM, _graceful_signal)
    signal.signal(signal.SIGINT, _graceful_signal)
    stopped = threading.Event()
    _stop_with_the_terminal(_graceful_signal, stopped)

    # SSL kwargs shared by every restart iteration (recomputed below per-iteration so
    # a persisted https flip is picked up on restart, but cert/key paths rarely change).
    interactive = is_interactive()

    async def _serve_forever() -> None:
        """Main-thread asyncio entry: own the loop, run the console on a side thread,
        and run uvicorn via an embedded _NoSignalServer with a should_exit-driven
        exit/restart loop so every teardown flows through the FastAPI lifespan (D-08/D-12/D-15c).
        """
        loop = asyncio.get_running_loop()
        # restart_requested is a one-element list so the closures below can mutate it
        # without `nonlocal` gymnastics across the nested callback scopes.
        restart_requested = [False]
        # server_box is the SAME one-element list cli() closed its signal handler over (r9): the
        # handler reads server_box[0] to decide should_exit-flip (serving) vs sys.exit (pre-serve).
        # We set server_box[0] to the live server inside the serve loop below.

        # --- loop-maintained cached server snapshot (REVIEWS MED, integration_design A) ---
        # get_servers() is called from console.dispatch (which runs ON this loop via
        # call_soon_threadsafe). Calling asyncio.run() there would deadlock, and scheduling
        # a coroutine onto the loop FROM the loop is awkward — so a tiny background task
        # refreshes a plain-list cache and get_servers() returns it read-only.
        servers_cache: list[dict] = []

        async def _refresh_servers_cache() -> None:
            while True:
                try:
                    rows = await db.fetchall(
                        "SELECT name, host, is_online FROM servers ORDER BY name"
                    )
                    servers_cache.clear()
                    for r in rows:
                        servers_cache.append(
                            {
                                "name": r["name"],
                                "host": r["host"],
                                "status": "online" if r["is_online"] else "offline",
                            }
                        )
                except Exception:
                    # DB may not be connected yet on the first ticks — ignore and retry.
                    pass
                await asyncio.sleep(5)

        cache_task = asyncio.create_task(_refresh_servers_cache())

        # --- console callbacks (all run ON the loop thread; never mutate server.* off-loop) ---
        def _request_exit() -> None:
            srv = server_box[0]
            if srv is not None:
                srv.should_exit = True

        def _request_restart() -> None:
            srv = server_box[0]
            restart_requested[0] = True
            if srv is not None:
                srv.should_exit = True

        _app_control["exit"] = lambda: loop.call_soon_threadsafe(_request_exit)
        _app_control["restart"] = lambda: loop.call_soon_threadsafe(_request_restart)

        def _on_check_updates() -> None:
            """Run a real update check off the console's key thread and report the outcome.

            The console calls this from the key thread, which must never block, so the work is
            marshalled onto the event loop. The answer goes into the console body through its
            report(), like the "Checking…" line the key printed, because a log record would be
            hidden whenever the verbosity in force is above its level.
            """
            # Only the console's key calls this, so the console that asked is there to answer.
            show = console.report
            loop.call_soon_threadsafe(
                lambda: asyncio.ensure_future(_run_console_update_check(update_service, show))
            )

        def _on_set_verbosity(level: str) -> None:
            # Apply at runtime (basicConfig is a no-op once handlers exist) AND
            # persist to config.yaml's logging.level. IPMIDECK_LOGGING_LEVEL still wins next
            # boot (env > yaml — see config._apply_env_overrides), documented above.
            from backend.core.logging_util import apply_log_level

            apply_log_level(level)
            try:
                _persist_logging_level(level)
            except Exception:
                logger.warning("Could not persist logging level %s", level)

        def _on_change_bind(host: str, port: int) -> None:
            # D-15d: persist host/port to config.yaml's server block. Applies on the NEXT
            # restart (the console already told the operator "restart required"). env/CLI
            # still override on boot (documented above).
            #
            # r7: guard the persist in try/except + logger.warning, mirroring _on_set_verbosity.
            # A file-write failure (PermissionError/OSError on a read-only/locked config.yaml) was
            # previously swallowed silently — the operator saw "restart required" with no hint the
            # persist failed. The warning is logged (and, while Live owns the screen, rendered into
            # the body via the DequeLogHandler) so a failed persist is surfaced, not lost.
            try:
                update_server_yaml({"host": host, "port": port})
            except Exception as e:
                logger.warning("Failed to persist bind %s:%d: %s", host, port, e)

        console = None
        render_thread = None
        restore_terminal = keep_terminal()
        # Held in a one-element list so the serve loop below can update it: the URL shown by
        # the console is rebuilt on every render, and after a restart with TLS newly enabled
        # a scheme captured once would keep advertising http:// for a server that is no
        # longer reachable that way.
        scheme_box = ["https" if (early_cfg is not None and early_cfg.server.https) else "http"]
        if interactive:
            # D-24/D-07: only on a real TTY. The big ANSI Shadow banner is now PINNED PERMANENTLY
            # in the rich console header (04.1-04 gap-closure r3 — user override of D-02 "poi
            # compatto"), so there is NO transient pre-Live splash print and NO dwell here anymore:
            # the flash-then-disappear was redundant once the banner lives in the header. We STILL
            # set app.state.host_splash_shown so lifespan (D-21) does NOT also print the banner to
            # the TTY — the header already shows it, so the gate prevents a double-banner.
            app.state.host_splash_shown = True

            cur_level = (early_cfg.logging.level.upper() if early_cfg is not None else "INFO")

            # D-04/D-11 (04.1-04 gap-closure r4): ACTUALLY apply the initial verbosity on the
            # interactive path BEFORE the render thread starts. lifespan() does _setup_logging +
            # suppress_noisy_loggers, but that only runs LATER inside server.serve(); until then the
            # console showed "Verbosity: INFO" while DEBUG aiosqlite/uvicorn spam still flooded the
            # body — the displayed level was never enforced. Applying it here (root + handlers via
            # apply_log_level) makes the status real and tames the noise at baseline so the console
            # opens quiet. Idempotent with lifespan's later call; the 'v' toggle re-applies on demand.
            from backend.core.logging_util import apply_log_level

            apply_log_level(cur_level)
            suppress_noisy_loggers()

            console = ConsoleUI(
                ws_manager=ws_manager,
                # D-15a: map a wildcard bind (0.0.0.0/::/"") to a browsable 127.0.0.1 so 'u'
                # surfaces a URL the operator can actually open (not http://0.0.0.0:port).
                get_url=lambda: browsable_url(scheme_box[0], effective_host, effective_port),
                get_servers=lambda: list(servers_cache),  # D-15b — cached snapshot (async-safe)
                on_exit=lambda: loop.call_soon_threadsafe(_request_exit),  # D-12
                on_restart=lambda: loop.call_soon_threadsafe(_request_restart),  # D-15c
                on_set_verbosity=_on_set_verbosity,  # D-11/D-25 (dispatch already on-loop)
                on_change_bind=_on_change_bind,  # D-15d
                verbosity=cur_level,
                # D-15d r5: pre-fill the change-bind editor with the CURRENT raw bind so the
                # operator edits from the value in effect. RAW host (effective_host, e.g. 0.0.0.0)
                # — NOT the browsable 127.0.0.1 get_url mapping — because this is the actual bind
                # being edited. A change-bind+restart starts a new session that recomputes
                # effective_host/port, so this naturally reflects the current bind each run.
                get_bind=lambda: (effective_host, effective_port),
                # None when the configuration forbids the lookup, so the key reports that
                # instead of scheduling work that would be refused anyway.
                on_check_updates=_console_update_callback(early_cfg, _on_check_updates),
            )
            # Unattended checks announce a newer version here, whatever the verbosity.
            _console_report[0] = console.report
            # Render loop on a DEDICATED (non-daemon) thread; key listener on a DAEMON
            # thread that marshals each key onto the loop via call_soon_threadsafe.
            render_thread = threading.Thread(target=console.run, daemon=False)
            render_thread.start()
            start_key_listener(loop, console.dispatch, stop_event=console._stop)
        else:
            # Non-TTY (Docker uvicorn-direct never reaches cli(); piped/headless host):
            # banner already emitted in lifespan (Task 1). No key listener, no rich.Live,
            # no busy-spin (D-07/D-24). Just serve plainly.
            pass

        # r9: NO loop.add_signal_handler repoint here anymore. cli() already installed the
        # cross-platform _make_graceful_signal_handler via signal.signal BEFORE asyncio.run(); it
        # reads the shared server_box and flips should_exit once we set server_box[0] below. The old
        # add_signal_handler repoint silently failed on the Windows ProactorEventLoop (its root
        # cause), leaving the emergency sys.exit handler installed → Ctrl+C traceback.

        try:
            # SINGLE serve, then either a clean exit or a process RE-EXEC restart (r10). uvicorn
            # 0.42's serve() is single-shot and cannot be safely re-awaited in the same loop — the
            # old in-process re-serve loop rebound nothing (site unreachable on BOTH binds) and a
            # failure left the loop dead while the non-daemon render thread kept the process alive →
            # 'r'/'q'/Ctrl+C froze. We now do what the operator did by hand: serve once; on a restart
            # request, tear the console down and re-exec a FRESH process that re-reads config.yaml
            # (the change-bind persisted the new bind there). The while True stays only so the
            # structure/finally is unchanged — there is no second iteration in practice (a clean exit
            # breaks; a restart re-execs the process).
            while True:
                # Re-read config so a persisted host/port (D-15d) applies; the CLI flag still wins
                # (precedence preserved). On a restart the re-exec'd process re-reads it again with
                # the --host/--port override STRIPPED (see _reexec_args), so the persisted bind takes.
                iter_cfg = load_config()
                iter_host = (
                    args.host if args.host is not None else iter_cfg.server.host
                )
                iter_port = (
                    args.port if args.port is not None else iter_cfg.server.port
                )
                app.state.effective_host = iter_host
                app.state.effective_port = iter_port

                cfg_kwargs: dict = {}
                # resolve_tls_files() supersedes the manual cert_file/key_file branch:
                # it already prefers a configured pair and generates one only if there is
                # none. forwarded_allow_ips is independent of TLS and stays.
                tls = resolve_tls_files(iter_cfg)
                if tls is not None:
                    cfg_kwargs["ssl_certfile"], cfg_kwargs["ssl_keyfile"] = tls
                scheme_box[0] = "https" if tls is not None else "http"
                os.environ["IPMIDECK_TLS_ACTIVE"] = "1" if tls is not None else "0"
                if iter_cfg.server.forwarded_allow_ips:
                    cfg_kwargs["forwarded_allow_ips"] = iter_cfg.server.forwarded_allow_ips

                uconfig = uvicorn.Config(
                    "backend.main:app",
                    host=iter_host,
                    port=iter_port,
                    log_level="info",
                    # The fans are given back after the open requests end, and one about a server
                    # that does not answer lasts longer than Docker waits before killing the app.
                    timeout_graceful_shutdown=2,
                    **cfg_kwargs,
                )
                server = _NoSignalServer(uconfig)
                server_box[0] = server
                restart_requested[0] = False

                await server.serve()  # full FastAPI lifespan: startup → serve → shutdown (fan restore)

                if not restart_requested[0]:
                    break  # clean exit; lifespan shutdown already ran (fans restored — FIX-03 L1)

                # RESTART requested: graceful shutdown already happened inside serve() above (the
                # lifespan fan-restore ran — FIX-03 layer 1 NOT regressed); now relaunch (platform
                # split — r11). cache_task is cancelled in finally on the way out; we also stop it here
                # so it does not linger between the teardown and the (POSIX) execv image replacement.
                logger.info("%s performing graceful restart…", APP_NAME)
                cache_task.cancel()
                # 1) Tear down the console FIRST so rich Live(screen=True) exits and the alternate
                #    screen is restored BEFORE the relaunch (otherwise the terminal is left corrupted /
                #    a Windows clean-exit message would be hidden by the Live screen). Idempotent: the
                #    finally below tolerates an already-stopped console.
                if console is not None:
                    console.stop()
                if render_thread is not None:
                    render_thread.join(timeout=5.0)
                    render_thread = None
                console = None
                restore_terminal()
                # 2) Relaunch, PLATFORM-SPLIT (r11): POSIX re-execs in place via os.execv (reliable —
                #    same PID, controlling terminal inherited); Windows has no true exec() so it prints
                #    a clear "run `ipmideck start` again" hint and RETURNS (falls through to break) —
                #    emulated exec/spawn breaks the interactive console handoff (host UAT: child froze,
                #    old bind kept). On POSIX _do_restart never returns (execv replaces the image, or it
                #    exits via the subprocess fallback); on Windows it returns and we break out cleanly.
                _do_restart(platform=sys.platform, argv_tail=sys.argv[1:])
                break  # Windows: relaunch message printed; exit cleanly so the shell can relaunch.
        finally:
            cache_task.cancel()  # idempotent — already cancelled on the restart path
            _console_report[0] = None
            _app_control["exit"] = _app_control["restart"] = None
            if console is not None:
                console.stop()  # set _stop → render loop ends, key daemon returns
            if render_thread is not None:
                render_thread.join(timeout=5.0)
            restore_terminal()

    # asyncio.run() owns the loop on the MAIN thread. The cross-platform _graceful_signal handler
    # (signal.signal, installed above) flips should_exit on Ctrl+C/SIGTERM so serve() returns and the
    # lifespan shutdown runs cleanly. This KeyboardInterrupt except stays as a BACKSTOP for any
    # SIGINT that still surfaces as a Python KeyboardInterrupt before the handler runs (it logs and
    # returns rather than letting a traceback escape) — never a bare sys.exit once serving (r9).
    try:
        asyncio.run(_serve_forever())
    except KeyboardInterrupt:
        logger.info("KeyboardInterrupt, %s exiting", APP_NAME)
    finally:
        stopped.set()


def _persist_logging_level(level: str) -> None:
    """Write logging.level to config.yaml (D-11 persistence). Full read-mutate-dump of the
    logging: block only, mirroring update_server_yaml. IPMIDECK_LOGGING_LEVEL wins on next boot."""
    import yaml

    from backend.core.config import _config_yaml_path

    path = _config_yaml_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    raw: dict = {}
    if path.exists():
        with open(path, encoding="utf-8") as f:
            raw = yaml.safe_load(f) or {}
    log_block = raw.get("logging")
    if not isinstance(log_block, dict):
        log_block = {}
    log_block["level"] = level.lower()
    raw["logging"] = log_block
    with open(path, "w", encoding="utf-8") as f:
        yaml.dump(raw, f, default_flow_style=False, sort_keys=False)


def _reset_password():
    async def _do_reset():
        cfg = load_config()
        _db = Database(cfg.data.db_path)
        await _db.connect()
        am = AuthManager(_db)
        await am.initialize()

        # Run from another folder this can open another database, and seem to work: say which.
        print(f"Database: {Path(cfg.data.db_path).resolve()}")
        accounts = await _db.fetchall("SELECT username FROM users")
        only = accounts[0]["username"] if len(accounts) == 1 else ""
        username = input(f"Username [{only}]: " if only else "Username: ") or only
        password = getpass.getpass("New password: ")
        try:
            if await am.has_user():
                # F17: update_password reports whether a row actually changed. A
                # mistyped username matches zero rows, and printing success there
                # tells an operator mid-incident that a password changed when it
                # did not.
                if await am.update_password(username, password):
                    print(f"Password updated for {username}")
                else:
                    print(f"No user named {username} exists. Nothing was updated.")
            else:
                await am.create_user(username, password)
                print(f"User {username} created")
        except ValueError as why:  # empty, or too long
            print(f"{t(str(why), DEFAULT)}. Nothing was updated.")
        finally:
            await _db.close()

    asyncio.run(_do_reset())


def _rotate_session_secret():
    """SEC-02 (F2): rotate the session signing secret from the CLI.

    Incident-response action, deliberately CLI-only: it is typically run with
    the app stopped, and a UI control or banner would also be visible to whoever
    holds a forged session.
    """
    async def _do_rotate():
        cfg = load_config()
        _db = Database(cfg.data.db_path)
        await _db.connect()
        am = AuthManager(_db)
        await am.initialize()
        await am.rotate_session_secret()
        await _db.close()
        print(
            "Session signing secret rotated.\n"
            "Every existing session cookie is now invalid, including any minted "
            "offline from a copied database.\n"
            "All operators must log in again. Restart IPMIDeck if it is running."
        )

    asyncio.run(_do_rotate())


if __name__ == "__main__":
    # The server imports this file again as backend.main. Start from that copy, or what cli() leaves
    # on the app (the address and port it listens on) stays on one nobody serves.
    from backend import main as served

    served.cli()
