"""Version history, install-method detection and published-version lookup.

Three properties this module has to keep, in priority order:

1. **The version history reads with no network at all.** The changelog is a file that ships
   inside the package, not something fetched at display time. An air-gapped install shows the
   same history as a connected one.
2. **No HTTP client outside the standard library.** Every outbound request here goes through
   ``urllib.request``. The runtime dependency list is a public, checkable claim: adding a
   requests/httpx-class package would falsify it.
3. **Nothing leaves the machine that the operator cannot see or switch off.** This module never
   starts a request on its own: every fetch comes from an explicit operator action or from the
   unattended check, which is on unless the operator turned it off, and ``updates.enabled:
   false`` removes every path that could open a socket.

Importing this module performs no I/O.
"""

from __future__ import annotations

import http.client
import json
import logging
import os
import re
import socket
import ssl
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from importlib.metadata import PackageNotFoundError, version as _dist_version
from pathlib import Path

from backend.core.branding import APP_NAME, VERSION

logger = logging.getLogger("ipmideck.updates")

# The packaged copy of the version history. It lives next to this package (not at the repository
# root) because only files inside the import package are guaranteed to land in the wheel; a copy
# outside it would be missing from every pip and Docker install, which is exactly the case that
# must keep working offline.
_CHANGELOG_PATH = Path(__file__).resolve().parent.parent / "CHANGELOG.md"

# A version history is prose written by hand; anything past this size is a corrupt or hostile file
# rather than a changelog, and reading it whole would hand an attacker a memory-exhaustion lever.
_MAX_CHANGELOG_BYTES = 512 * 1024

# Bound on any response we read from the network, for the same reason: a remote endpoint we do not
# control must not be able to decide how much memory this process allocates.
_MAX_RESPONSE_BYTES = 256 * 1024

# Short by design. A version check is never worth stalling a request or a console keypress on, and
# on an air-gapped box the socket fails fast instead of hanging the caller.
DEFAULT_TIMEOUT = 6.0

# Sent verbatim on every outbound request. It carries the product name and the running version and
# nothing else — no install identifier, no hostname, no counter. The endpoint still sees the
# caller's IP address, as with any request.
USER_AGENT = f"{APP_NAME}/{VERSION}"

PYPI_URL = "https://pypi.org/simple/ipmideck/"
DOCKERHUB_URL = (
    "https://hub.docker.com/v2/repositories/devluigi06/ipmideck/tags"
    "?page_size=25&ordering=last_updated"
)
GITHUB_URL = "https://api.github.com/repos/ipmideck/IPMIDeck/releases/latest"
# One named release, by tag. Asked only after an index or registry lookup found a newer version,
# because those two channels carry no release notes and so cannot tell a security release apart.
GITHUB_TAG_URL = "https://api.github.com/repos/ipmideck/IPMIDeck/releases/tags/{tag}"
RELEASES_URL = "https://github.com/ipmideck/IPMIDeck/releases"
CHANGELOG_URL = "https://github.com/ipmideck/IPMIDeck/blob/main/CHANGELOG.md"


# --- install method ---------------------------------------------------------------------------

DOCKER = "docker"
PIP = "pip"
GIT = "git"
UNKNOWN = "unknown"

INSTALL_METHODS = (DOCKER, PIP, GIT, UNKNOWN)


def upgrade_command(method: str, version: str) -> str | None:
    """The command that moves this install to ``version``, or None when there is no single one.

    Shown to the operator, never run: the image is replaced from outside the container, and a
    checkout or an environment is the operator's to change. The Python-index command names the
    interpreter this process runs on, so it upgrades the environment that is actually running.
    """
    if method == DOCKER:
        return "docker compose pull && docker compose up -d"
    if method == GIT:
        return f"git fetch --tags && git checkout v{version}"
    if method == PIP:
        python = sys.executable or "python"
        if " " in python:
            python = f'"{python}"'
        return f"{python} -m pip install --upgrade ipmideck=={version}"
    return None


# Values an application-container runtime puts in PID 1's ``container`` variable. LXC and
# systemd-nspawn set the same variable for a whole-system container, which boots its own init and
# gets this app by pip or a clone like any host does, so those values must not count.
_APP_CONTAINER_RUNTIMES = frozenset({b"docker", b"podman", b"oci"})


def _marker_present(path: str) -> bool:
    """True when a marker file exists. A probe the host refuses to answer counts as absent.

    ``Path.exists`` only absorbs "no such file"; a permission error on the stat (a hardened host,
    a restricted /run) is raised. Install detection runs on every lookup and every status read,
    so a marker nobody can see must not become an exception there.
    """
    try:
        return Path(path).exists()
    except OSError:
        return False


def _in_container() -> bool:
    """True when this process is running inside an application container built from an image.

    Several markers because no single one is reliable: Docker writes /.dockerenv and Podman
    writes /run/.containerenv, while other rootless runtimes write neither and instead set
    ``container=`` in PID 1's environment. That variable is only trusted for the runtimes in
    ``_APP_CONTAINER_RUNTIMES``; an LXC or systemd-nspawn system container sets it too, but is
    updated like a host, not by pulling a new image. Any marker that cannot be read (non-Linux,
    restricted /proc, a denied stat) is not an error — it just means that marker is unavailable.
    """
    if _marker_present("/.dockerenv") or _marker_present("/run/.containerenv"):
        return True
    try:
        with open("/proc/1/environ", "rb") as fh:
            environ = fh.read(4096)
    except OSError:
        return False
    for entry in environ.split(b"\0"):
        key, _, value = entry.partition(b"=")
        if key == b"container":
            return value in _APP_CONTAINER_RUNTIMES
    return False


def detect_install_method() -> str:
    """Resolve how this instance was installed, which decides where its updates come from.

    Order matters, and it is not the order the markers suggest.

    The container check comes first because an image is built by installing the package, so the
    distribution metadata is present inside it too — checking that first would report every
    Docker install as a Python-index install and point it at the wrong source.

    The working-tree check comes before the distribution check for the same class of reason: a
    checkout that has also been installed in editable mode carries distribution metadata, but it
    is updated with a pull, not by reinstalling from the index. The tree it sits in is the
    stronger signal about how a new version actually arrives. A container image never carries a
    working tree (the build context excludes it), so the two cases cannot collide.

    Never raises: a probe that cannot be answered counts as that marker being absent, and the
    answer falls through to the next one.
    """
    if _in_container():
        return DOCKER
    if _in_working_tree():
        return GIT
    try:
        _dist_version("ipmideck")
    except PackageNotFoundError:
        return UNKNOWN
    except Exception as exc:  # noqa: BLE001 — metadata too broken to read is no distribution
        logger.debug("Could not read the installed distribution's metadata: %r", exc)
        return UNKNOWN
    return PIP


def _in_working_tree() -> bool:
    """True when the package sits in a git working tree. Unanswerable counts as no tree."""
    try:
        return (Path(__file__).resolve().parent.parent.parent / ".git").exists()
    except (OSError, RuntimeError):
        # RuntimeError is what a symlink loop raises from resolve() before Python 3.13.
        return False


# --- version comparison -----------------------------------------------------------------------

# MAJOR.MINOR.PATCH with an optional suffix. Deliberately strict: a moving tag such as `latest` or
# `2.0`, or a commit tag such as `sha-eb8452f`, carries no ordering information, and guessing one
# would let a rolling tag masquerade as a release.
#
# Every string parsed here comes from a remote answer, so the pattern must fail fast on hostile
# input. Each number is at most nine digits, which int() always accepts and no release will need.
# The suffix has to start with a separator or a letter, so there is exactly one place where the
# patch number can end; were a digit allowed there, a long run of digits could be split between
# the two in every possible way, and a failing match would try them all.
_VERSION_RE = re.compile(r"v?([0-9]{1,9})\.([0-9]{1,9})\.([0-9]{1,9})([-.A-Za-z][-.0-9A-Za-z]*)?")

# Longer than any real version tag. Refused before the pattern runs, so a remote answer padded
# with a megabyte of digits costs a length check rather than a scan.
_MAX_VERSION_LENGTH = 64

# One release phase and its optional number, in the PEP 440 spellings the index publishes (`rc1`,
# `.dev2`, `.post1`) and the semantic-versioning ones a tag may use (`-rc.1`, `-beta`).
_SUFFIX_RE = re.compile(r"[-.]?([a-z]+)[-.]?([0-9]{1,9})?")

# How a suffix ranks against the final release of the same number, in PEP 440's phase order:
# development < alpha < beta < release candidate < final < post-release. A suffix of any other
# kind ranks below all of them: nobody can say where it belongs, so it is treated as the least
# finished thing there is, and an install running a final release is never offered it.
_UNKNOWN_PHASE = 0
_PRERELEASE_PHASES = {
    "dev": 1,
    "a": 2,
    "alpha": 2,
    "b": 3,
    "beta": 3,
    "c": 4,
    "rc": 4,
    "pre": 4,
    "preview": 4,
}
_FINAL = 5
# A post-release republishes a final release with a packaging or documentation fix. It is a final
# release itself, ordered after the one it follows.
_POST_PHASES = frozenset({"post", "rev", "r"})


def _release_phase(suffix: str | None) -> tuple[int, int]:
    """Rank a version suffix as (phase, number), so plain tuple comparison orders it correctly.

    A final release is (_FINAL, -1): its post-releases, numbered from 0, follow it, and every
    pre-release phase precedes it whatever its number, so rc10 > rc9 and a1 > dev1 > anything
    unrecognised.
    """
    if not suffix:
        return (_FINAL, -1)
    match = _SUFFIX_RE.fullmatch(suffix.lower())
    if not match:
        return (_UNKNOWN_PHASE, 0)
    phase, number = match.groups()
    count = int(number) if number else 0
    if phase in _POST_PHASES:
        return (_FINAL, count)
    if phase in _PRERELEASE_PHASES:
        return (_PRERELEASE_PHASES[phase], count)
    return (_UNKNOWN_PHASE, 0)


def parse_version(raw: str | None) -> tuple | None:
    """Parse a strict version into a comparable tuple, or None if it is not one. Never raises.

    The fourth element is the release phase (see ``_release_phase``), which orders pre-releases
    below the matching final release and post-releases above it: 2.1.0rc1 < 2.1.0 < 2.1.0.post1,
    without special-casing callers.
    """
    if not isinstance(raw, str) or len(raw) > _MAX_VERSION_LENGTH:
        return None
    match = _VERSION_RE.fullmatch(raw.strip())
    if not match:
        return None
    major, minor, patch, suffix = match.groups()
    return (int(major), int(minor), int(patch), _release_phase(suffix))


def _is_prerelease(parsed: tuple) -> bool:
    """True for a parsed version that ranks below a final release (see ``parse_version``)."""
    return parsed[3][0] < _FINAL


def is_newer(candidate: str | None, current: str | None) -> bool:
    """True only when both sides parse and candidate is strictly greater.

    Unparseable input on either side returns False. Announcing an update on the strength of a
    version string nobody could order would be worse than staying quiet.
    """
    left = parse_version(candidate)
    right = parse_version(current)
    if left is None or right is None:
        return False
    return left > right


# --- changelog --------------------------------------------------------------------------------


@dataclass
class ChangelogEntry:
    """One released (or unreleased) section of the version history."""

    version: str
    date: str | None = None
    is_security: bool = False
    is_unreleased: bool = False
    body: str = ""

    def as_dict(self) -> dict:
        return {
            "version": self.version,
            "date": self.date,
            "is_security": self.is_security,
            "is_unreleased": self.is_unreleased,
            "body": self.body,
        }


_HEADING_RE = re.compile(r"^##\s+\[([^\]]+)\](?:\s*-\s*(\d{4}-\d{2}-\d{2}))?\s*$")
# The "### Security" grouping is what marks a release as a security release. It is the same
# grouping the release workflow relies on, so one convention drives both the release body and the
# badge shown in the interface.
_SECURITY_RE = re.compile(r"^###\s+Security\s*$", re.MULTILINE)
# Reference-link definitions at the foot of the file ("[2.0.1]: https://…"). They belong to the
# markdown source, not to any release's prose.
_LINK_DEF_RE = re.compile(r"^\[[^\]]+\]:\s+\S+\s*$")


def read_changelog_text(path: Path | None = None) -> str:
    """Return the packaged version history as text, or "" when it is unreadable.

    A missing or oversized file degrades to an empty history rather than raising: the interface
    has an empty state, and a broken read here must not take down the page that shows it.
    """
    target = path or _CHANGELOG_PATH
    try:
        if target.stat().st_size > _MAX_CHANGELOG_BYTES:
            logger.warning("Version history at %s is larger than expected, so it was not read", target)
            return ""
        return target.read_text(encoding="utf-8")
    except OSError as exc:
        logger.warning("Could not read the packaged version history: %s", exc)
        return ""


def parse_changelog(text: str) -> list[ChangelogEntry]:
    """Split the version history into entries, newest first (source order is preserved).

    Everything before the first version heading is the file's own preamble and is dropped; so are
    the trailing reference-link definitions. Each entry keeps its raw body so the interface can
    render the groups and bullets the file already uses without a markdown dependency.
    """
    entries: list[ChangelogEntry] = []
    current: ChangelogEntry | None = None
    body_lines: list[str] = []

    def flush() -> None:
        if current is None:
            return
        current.body = "\n".join(body_lines).strip()
        current.is_security = bool(_SECURITY_RE.search(current.body))
        entries.append(current)

    for line in text.splitlines():
        heading = _HEADING_RE.match(line)
        if heading:
            flush()
            raw_version, date = heading.groups()
            current = ChangelogEntry(
                version=raw_version.strip(),
                date=date,
                is_unreleased=raw_version.strip().lower() == "unreleased",
            )
            body_lines = []
            continue
        if current is not None and not _LINK_DEF_RE.match(line):
            body_lines.append(line)

    flush()
    return entries


# --- published version lookup -------------------------------------------------------------------

# The only hosts a lookup may reach, redirects included.
_ALLOWED_HOSTS = frozenset({"pypi.org", "hub.docker.com", "api.github.com"})


def safe_release_url(candidate) -> str:
    """A release link from an endpoint's answer, or the releases page if it is anything else.

    The link is stored and rendered as an anchor, so only a page of this project's releases is
    accepted; a ``javascript:`` or foreign URL in a response never reaches the interface.
    """
    if isinstance(candidate, str) and candidate.startswith(RELEASES_URL + "/"):
        return candidate
    return RELEASES_URL


# Release notes are shown in the update dialog; a body larger than this is cut, not trusted.
_MAX_NOTES = 32 * 1024


def release_notes(body) -> str | None:
    """A release body as text the interface may show, or None when there is none."""
    if not isinstance(body, str) or not body.strip():
        return None
    return body[:_MAX_NOTES]


def _is_security_body(body) -> bool:
    """A release body marks a security release only through its ``### Security`` grouping.

    That is the rule the version history uses and the heading the release workflow writes. A
    phrase found in the prose would mark "this is not a security release" as one.
    """
    return isinstance(body, str) and bool(_SECURITY_RE.search(body))


@dataclass
class UpdateProbe:
    """The outcome of one lookup. ``error`` set means nothing else on it is meaningful."""

    source: str
    latest_version: str | None = None
    release_url: str | None = None
    is_security: bool = False
    # A newer version was found but its release notes could not be read, so whether it is a
    # security release is unknown, which is not the same as known to be an ordinary one.
    security_unresolved: bool = False
    error: str | None = None
    checked_at: str | None = None
    # The published release notes of ``latest_version``, when a lookup read them.
    notes: str | None = None
    extra: dict = field(default_factory=dict)

    def as_dict(self) -> dict:
        return {
            "source": self.source,
            "latest_version": self.latest_version,
            "release_url": self.release_url,
            "is_security": self.is_security,
            "security_unresolved": self.security_unresolved,
            "error": self.error,
            "checked_at": self.checked_at,
        }


def _check_target(url: str) -> None:
    target = urllib.parse.urlsplit(url)
    if target.scheme != "https" or target.hostname not in _ALLOWED_HOSTS:
        raise ValueError(f"refusing to contact {url}")


class _Cancelled(Exception):
    """The caller withdrew the lookup, so the next request was not made."""


def _raise_if_cancelled(cancel: threading.Event | None) -> None:
    if cancel is not None and cancel.is_set():
        raise _Cancelled()


class _UpdateEndpointRedirects(urllib.request.HTTPRedirectHandler):
    """Follow a redirect only to https on one of the update endpoints, and log it like a request.

    The default handler follows up to ten redirects to http, https or ftp, which would let a
    redirecting endpoint move the request, version string included, to a cleartext host.
    """

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        _check_target(newurl)
        # Following a redirect opens another socket, so a withdrawn lookup stops here as well.
        # The event travels on the request, and is handed on to the next one for a chain.
        cancel = getattr(req, "update_cancel", None)
        _raise_if_cancelled(cancel)
        logger.info("Update check: following a redirect to %s", newurl)
        followed = super().redirect_request(req, fp, code, msg, headers, newurl)
        if followed is not None:
            followed.update_cancel = cancel
        return followed


_OPENER = urllib.request.build_opener(_UpdateEndpointRedirects)


def _urlopen(request: urllib.request.Request, timeout: float):
    """The single place a socket is opened. Tests replace it to forbid or fake the network."""
    return _OPENER.open(request, timeout=timeout)


def _fetch(url: str, accept: str, timeout: float, cancel: threading.Event | None = None) -> dict:
    """GET a JSON document with the standard library only.

    Logged verbatim before the socket opens so an operator auditing their own logs can see every
    address this process contacts, without having to run a packet capture to trust the claim.
    ``cancel`` is read first, so a withdrawn lookup neither opens the socket nor logs a request
    that was never made.
    """
    _check_target(url)
    _raise_if_cancelled(cancel)
    logger.info("Update check: requesting %s", url)
    request = urllib.request.Request(  # noqa: S310 — https on an allow-listed host, checked above
        url,
        headers={"Accept": accept, "User-Agent": USER_AGENT},
        method="GET",
    )
    # Carried on the request so the redirect handler, which sees only the request, can read it.
    request.update_cancel = cancel
    with _urlopen(request, timeout) as response:
        raw = response.read(_MAX_RESPONSE_BYTES + 1)
    if len(raw) > _MAX_RESPONSE_BYTES:
        raise ValueError("response larger than expected")
    data = json.loads(raw.decode("utf-8"))
    # Every endpoint asked here answers with an object. Anything else is a broken or hostile
    # answer, and refusing it once here spares each channel from guarding against it.
    if not isinstance(data, dict):
        raise ValueError("response is not a JSON object")
    return data


def _newest(versions, include_prereleases: bool = False) -> str | None:
    """Highest strictly-semantic version in an iterable; anything unparseable is discarded.

    Pre-releases are discarded too unless asked for: an install running a final release must not
    be told to move to a release candidate just because the index already lists one.
    """
    parsed = [(parse_version(v), v) for v in versions]
    ranked = [
        (key, raw)
        for key, raw in parsed
        if key is not None and (include_prereleases or not _is_prerelease(key))
    ]
    if not ranked:
        return None
    ranked.sort(key=lambda item: item[0])
    return ranked[-1][1]


def _running_prerelease() -> bool:
    """True when this build is itself a pre-release, so its operator has already opted into them."""
    running = parse_version(VERSION)
    return running is not None and _is_prerelease(running)


def _latest_from_pypi(timeout: float, cancel: threading.Event | None = None) -> UpdateProbe:
    """The index API returns the file list; the simple JSON form is an order of magnitude
    smaller than the project JSON route for the same answer."""
    data = _fetch(
        timeout=timeout,
        url=PYPI_URL,
        accept="application/vnd.pypi.simple.v1+json",
        cancel=cancel,
    )
    versions = data.get("versions")
    latest = _newest(
        versions if isinstance(versions, list) else [],
        include_prereleases=_running_prerelease(),
    )
    return UpdateProbe(source=PIP, latest_version=latest, release_url=RELEASES_URL)


def _latest_from_dockerhub(timeout: float, cancel: threading.Event | None = None) -> UpdateProbe:
    """Tags come back newest-first, but the newest is usually a moving tag (`latest`, `2.0`) or a
    commit tag (`sha-…`). Only strictly semantic tags are ordered; the rest are discarded."""
    data = _fetch(timeout=timeout, url=DOCKERHUB_URL, accept="application/json", cancel=cancel)
    results = data.get("results")
    entries = results if isinstance(results, list) else []
    names = [entry.get("name") for entry in entries if isinstance(entry, dict)]
    latest = _newest(names, include_prereleases=_running_prerelease())
    return UpdateProbe(source=DOCKER, latest_version=latest, release_url=RELEASES_URL)


def _latest_from_github(timeout: float, cancel: threading.Event | None = None) -> UpdateProbe:
    """The releases endpoint carries the release body as well as the tag, which is the only
    channel that can tell a security release from an ordinary one.

    The tag is held to the same rules as a version from the index or the registry: one that does
    not parse carries no ordering and counts as absent, and a pre-release is offered only to an
    install that already runs one.
    """
    data = _fetch(
        timeout=timeout, url=GITHUB_URL, accept="application/vnd.github+json", cancel=cancel
    )
    tag = data.get("tag_name")
    parsed = parse_version(tag)
    if parsed is None:
        return UpdateProbe(source=GIT, release_url=RELEASES_URL)
    if _is_prerelease(parsed) and not _running_prerelease():
        # Nothing this install should move to was published after it. That is an answer, not a
        # failed lookup: reported as a failure it would show "the check could not be completed"
        # and drive the retry backoff for as long as the candidate stays the latest release.
        return UpdateProbe(source=GIT, latest_version=VERSION, release_url=RELEASES_URL)
    return UpdateProbe(
        source=GIT,
        latest_version=tag,
        release_url=safe_release_url(data.get("html_url")),
        is_security=_is_security_body(data.get("body")),
        notes=release_notes(data.get("body")),
    )


def _mark_security_from_release(
    probe: UpdateProbe, timeout: float, cancel: threading.Event | None = None
) -> None:
    """Ask the published release of a newer version found on the index or registry whether it
    is a security release. Those two channels carry no release notes of their own.

    Best effort: a failed lookup keeps the found version and leaves ``error`` unset, because a
    missing badge is better than turning a found update into an error. It does record that the
    answer is unknown. The release workflow publishes to the index and the registry first and
    leaves the GitHub release as a draft until it is published by hand, and anonymous callers get
    a 404 for a draft, so this window is ordinary rather than exceptional.
    """
    tag = "v" + probe.latest_version.lstrip("v")
    url = GITHUB_TAG_URL.format(tag=urllib.parse.quote(tag, safe=""))
    try:
        data = _fetch(
            timeout=timeout, url=url, accept="application/vnd.github+json", cancel=cancel
        )
    except _Cancelled:
        # Withdrawn rather than failed. The caller asked for no further request, and the answer
        # has to say so instead of passing off a half-finished lookup as a complete one.
        raise
    except Exception as exc:  # noqa: BLE001 — see docstring
        logger.debug("Could not read the release notes of %s: %s", tag, exc)
        probe.security_unresolved = True
        return
    if not isinstance(data, dict):
        probe.security_unresolved = True
        return
    probe.security_unresolved = False
    probe.is_security = _is_security_body(data.get("body"))
    probe.release_url = safe_release_url(data.get("html_url"))
    probe.notes = release_notes(data.get("body"))


_CHANNELS = {
    PIP: _latest_from_pypi,
    DOCKER: _latest_from_dockerhub,
    GIT: _latest_from_github,
    # A source tree that is neither a container, an installed distribution nor a checkout still
    # has a meaningful answer: the published releases.
    UNKNOWN: _latest_from_github,
}


def fetch_latest(
    method: str | None = None,
    timeout: float = DEFAULT_TIMEOUT,
    *,
    cancel: threading.Event | None = None,
) -> UpdateProbe:
    """Look up the newest published version for this install's channel.

    Never raises. Every failure — no route to host, DNS failure, rate limit, malformed payload —
    comes back as ``error`` on the probe, because the failure modes here are ordinary on an
    air-gapped or firewalled box and must not produce recurring tracebacks in an operator's log.

    ``cancel`` lets a caller withdraw a lookup running in a worker thread, which cannot be
    interrupted from outside. It is read immediately before every request, so once it is set no
    further socket is opened and the probe comes back with ``error="cancelled"``; a request
    already under way is not cut short, and ends within ``timeout``.
    """
    # Named before anything can fail, so every outcome below can say which channel it was for.
    channel = method or UNKNOWN
    try:
        channel = method or detect_install_method()
        fetcher = _CHANNELS.get(channel, _latest_from_github)
        probe = fetcher(timeout, cancel)
        if probe.latest_version is None:
            probe.error = "no_release_found"
        elif probe.source in (PIP, DOCKER) and is_newer(probe.latest_version, VERSION):
            _mark_security_from_release(probe, timeout, cancel)
        return probe
    except _Cancelled:
        logger.debug("Update check withdrawn before its next request")
        return UpdateProbe(source=channel, error="cancelled")
    except urllib.error.HTTPError as exc:
        # 403 from the releases API is nearly always the anonymous hourly budget, which is a
        # different situation for the operator than the endpoint being broken.
        reason = "rate_limited" if exc.code in (403, 429) else f"http_{exc.code}"
        return UpdateProbe(source=channel, error=reason)
    except (
        urllib.error.URLError,
        socket.timeout,
        TimeoutError,
        http.client.HTTPException,
        ConnectionError,
        ssl.SSLError,
    ):
        # Failures while reading the body are raised where urllib no longer wraps errors: a body
        # cut short (IncompleteRead) is an HTTPException rather than an OSError, and a reset
        # connection or a TLS session torn down mid-body arrives as a bare ConnectionError or
        # SSLError. All of them say the network failed, not that the answer was malformed.
        return UpdateProbe(source=channel, error="unreachable")
    except (ValueError, OSError) as exc:
        logger.debug("Update check failed: %s", exc)
        return UpdateProbe(source=channel, error="invalid_response")
    except Exception as exc:  # noqa: BLE001 — see docstring: a lookup must never raise
        logger.debug("Update check failed unexpectedly: %r", exc)
        return UpdateProbe(source=channel, error="invalid_response")


def env_flag(name: str, default: bool) -> bool:
    """Read a boolean environment override using the repo's existing truthy spellings."""
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in ("true", "1", "yes")
