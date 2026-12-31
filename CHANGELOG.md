# Changelog

All notable changes to IPMIDeck are recorded here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

At release time the release workflow slices the `## [<version>]` section out of this file and uses
it as the GitHub Release body. Before tagging a version, promote the relevant `[Unreleased]` items
into a new dated `## [<version>] - YYYY-MM-DD` section.

Each release uses only these groups, in this order: `Upgrade notes` (at most 2, only for what an
operator must do), `Security`, `Added`, `Changed`, `Fixed`, `Deprecated`, `Removed`. Each entry is
one bullet: a bold headline ending in a full stop (at most 80 characters), then at most 250
characters of detail. At most 8 entries per group; internal changes (tests, CI, refactors) are
left out. `tests/unit/test_changelog_format.py` enforces this.

## [Unreleased]

### Upgrade notes

- **The first start logs everyone out and converts stored credentials.** Each operator logs in
  again once; nothing is lost. Stored BMC credentials are re-encrypted automatically, and
  `ipmideck.db` and `encryption.key` are first copied to `*.pre-authenc-<timestamp>.bak`. Those
  copies hold your BMC passwords: delete them once the upgrade looks good, or move them back over
  the live files to downgrade.
- **Behind a reverse proxy, set `trusted_origins` before upgrading.** Saves from a foreign origin
  are now refused. If the proxy does not pass the browser's `Host` (nginx needs
  `proxy_set_header Host $host;`), list the external address in `server.trusted_origins`, or every
  save fails with `Cross-origin request rejected`. Also list the proxy in
  `server.forwarded_allow_ips`. See **Behind a reverse proxy** in the README.

### Security

- **Fixed a pre-authentication path traversal that could read any file.** An escaping path sent
  to the web UI catch-all, encoded spellings included, could read the database and the encryption
  key. Paths must now resolve inside the web root.
- **Sessions are bound to the account, and the signing secret can be rotated.** A password change
  ends every session, `ipmideck rotate-session-secret` evicts cookies minted from a copied
  database, and rewriting the account needs the current password. That password alone turns the
  login back on.
- **Setup always leaves the login on, and nothing is shown before it.** Finishing first-run setup
  re-enables a switched-off login. The API no longer returns the session secret, the pages load no
  data before the login, and `/docs`, `/redoc` and the build version need it too.
- **Login attempts are limited without locking the operator out.** A failed login answers 401,
  credential checks are capped per address (`IPMIDECK_ATTEMPT_LIMIT`, `IPMIDECK_ATTEMPT_WINDOW`),
  a guessed username no longer locks out the real one, and `reset-password` offers your name and
  rejects unknown ones.
- **Stored BMC credentials use authenticated encryption (AES-256-GCM).** A modified value is now
  detected, and an undecryptable credential answers like an unreachable BMC, so probing cannot
  tell the two apart. The conversion is automatic; see the upgrade notes.
- **Requests from other sites are refused.** State-changing requests and the telemetry WebSocket
  check the origin, security headers go out on every response, and the session cookie is
  `SameSite=Strict`, with a correct `Secure` flag behind a TLS proxy.
- **BMC input is validated and bounded.** Host addresses must pass an allow-list (a crafted value
  could switch off IPMI authentication), requests and BMC responses are size-limited, and changing
  a server's address requires re-entering its credentials.
- **Files, exports and backups are locked down.** The container runs unprivileged (uid 1000,
  volumes adopted on start), the database and `config.yaml` are owner-only, CSV cells cannot run as
  formulas, and a restore refuses a damaged archive and keeps the files it replaces.

### Added

- **HTTPS with no manual certificate step.** Set `https: true` (or use the Network card in
  Settings) and restart: a certificate for this machine is generated under `<data_dir>/certs/`.
  If that fails the app starts over plain HTTP and logs why.
- **See what changed, in the app and in the console.** The version in the sidebar opens the
  release history, which ships inside the package and marks security releases. The console and the
  log name the running version, and announce a newer one once, with the upgrade command.
- **Telegram notifications.** Add your bot in **Settings → Notifications** and choose what to hear
  about: temperatures, fans, silent servers, new log entries, power changes. One message when a
  problem starts and one when it ends. Off until you set it up.
- **Home Assistant, scripts and AI assistants can use your servers (MCP).** In **Settings →
  Integrations**, make a key for each: it reads state, sensors and events and, if you allow it,
  turns servers on or off and picks a fan profile. Off until you turn it on. Works over a VPN
  such as Tailscale.
- **Update checks, on by default, and updates installed from the web UI.** Once a day IPMIDeck
  asks whether a newer version exists, sending only its name and version. An Upgrade button backs
  up the data and installs it; Docker needs Watchtower. Turn it off with `updates.enabled: false`.
- **ipmitool can be installed from the web UI.** The missing-ipmitool notice has an Install
  button: it runs the package manager when `ipmi.auto_install_ipmitool` is on and IPMIDeck is
  privileged. On Windows it unpacks Dell's ipmitool.exe into the data folder, with no admin rights.
- **Dates and times can follow your own time zone and format.** Under **Settings → Appearance →
  Date and time**, pick an IANA time zone, a 24- or 12-hour clock, seconds, and ISO `YYYY-MM-DD`
  dates, whatever the interface language or the container's `TZ`. Nothing changes until you do.
  ([#16](https://github.com/ipmideck/IPMIDeck/issues/16))
- **Fan groups, and fan profiles that follow several sensors.** On Dell and Supermicro, split the
  fans into groups, each with its own colour, speed or profile and processor to follow. The app
  finds out which fans it can set apart. Profiles can follow up to eight sensors. Too much heat
  still means 100%.
  ([#19](https://github.com/ipmideck/IPMIDeck/issues/19))

### Changed

- **A server port other than 623 is refused.** It was stored and silently ignored, since nothing
  ever passed it to `ipmitool`.
- **`config.example.yaml` matches the real defaults.** Polling intervals are 30s, and the
  example's `command_timeout: 10` is gone: a real BMC's sensor listing can take about 16 seconds.
- **The interface is easier to read, and to use by touch or keyboard.** Text and buttons are
  larger, and deleting asks first. FanPilot fits one screen, shows what each profile would do now,
  and starts a new one from a curve you pick. The side menu lists your servers by their front.
  Numbers use one font in every language.
- **The command palette's actions do something.** In Ctrl+K, power on, power off, power cycle and
  the built-in fan profiles now act on the current server, whose name is shown. Power off is a
  clean shutdown, and it and the power cycle ask first.
- **The dashboard shows the inside of a server, voltages, events and all servers.** Every
  processor, fan and power supply has its reading and colour. All servers sorts by column and adds
  up the power draw. New widgets are dragged from a panel that shows them live. A dashboard you
  arranged stays as it is.
- **A new Servers page shows and controls every server, also in a 3D rack.** Act on several at once,
  with a clean or forced shutdown. In the rack, full screen if you like, open a server to look
  inside, group its fans, put its bezel on. 25 models from Dell, HPE, IBM and Supermicro are
  drawn; pick yours by its front.
- **The event log fills by itself, newest first, and its alerts arrive.** It was empty until you
  pressed Refresh, showed the time in place of the sensor, and most new events raised no
  notification. Alerts name the server, speak your language, and announce a high temperature once.
- **Fan and power commands act at once, and Manual waits for your speed.** They stop a long
  reading instead of queueing behind it, which took over ten seconds on a slow BMC. Choosing Manual
  only opens the slider until you press Apply. A server takes one power command at a time.

### Fixed

- **A missing `ipmitool` is named, with the command that installs it.** The raw OS error and the
  traceback on every poll are replaced by one warning, a web UI notice with the install command
  and a *Check again* button, and a localized error on every action.
  ([#14](https://github.com/ipmideck/IPMIDeck/issues/14))
- **Times stored by the server no longer show UTC as local time.** Inventory "last updated", the
  oldest reading and the command log were off by the UTC offset; history chart tooltips showed raw
  UTC, and some browsers wrote midnight as 24:xx.
  ([#16](https://github.com/ipmideck/IPMIDeck/issues/16))
- **The container serves HTTPS, restarts cleanly and reports its health.** `https` was silently
  ignored in Docker. Restarting under host networking no longer trips the single-instance check,
  and the health check follows the port and the scheme really in use.
- **Charts, sensor states and fan status show what really happened.** The 1H, 24H and 7D charts were
  empty for sensors with a space in their name, readings past a BMC's limits looked normal, a
  refused fan command was announced as done, and FanPilot could look active after it had stopped.
- **A problem on one server stays on that server.** One that does not answer no longer delays the
  others, and two that save at once no longer lose a reading. An unusable fan curve, including
  `NaN` or `Infinity` points, runs that server's fans at 100% and says why.
- **FanPilot never overrules you, and lets go of the fans when it should.** A mode chosen while it
  writes, or on a server just added, stays. The BMC gets the fans back when you delete a server,
  change its address or vendor, close the window or press Ctrl+Break. Safety limits stop at
  105 °C. Extra Supermicro zones follow too.
- **An upgrade or a failed load no longer breaks an open page.** An open tab gets the new version
  instead of "Failed to fetch dynamically imported module", and a dashboard that did not load can
  no longer be overwritten by the one widget you add to it.
- **Bad input gets a clear error instead of HTTP 500.** Over-long passwords, malformed durations,
  malformed `Origin` or `Referer` headers and undecryptable stored credentials now produce a
  readable message.

### Removed

- **Three config keys that nothing read.** `auth.enabled` (and `IPMIDECK_AUTH_ENABLED`),
  `auth.max_login_attempts` and `auth.lockout_duration`. The login is switched on or off in the
  Security settings, so `config.yaml` cannot turn it off. Existing files keep loading.

## [2.0.1] - 2026-07-25

### Fixed

- Session expiry is now honored. `IPMIDECK_AUTH_SESSION_EXPIRY` (and the `auth.session_expiry`
  config key) now set the session token and cookie lifetime; previously the setting had no effect
  and the lifetime was always 24 hours.
- FanPilot status no longer reports "active" for monitoring-only vendors (HPE, Lenovo, and unknown
  BMCs). Their fans stay under the BMC's own control, and the dashboard now shows that instead of a
  false "FanPilot active" state.

## [2.0.0] - 2026-07-13

Complete rewrite. v1 was a single-page app that pushed fan commands at one Dell PowerEdge; v2 is a
self-hosted IPMI platform — a Python/FastAPI backend serving a React dashboard, talking to any
number of BMCs over ipmitool. Everything runs locally: SQLite on disk, no cloud, no telemetry.

### Added

- Multi-server dashboard with live sensors (temperature, fan RPM, voltage, power) over a WebSocket,
  history charts, and a drag-and-drop widget grid.
- FanPilot: a backend fan-curve engine with hysteresis, a non-negotiable safety override at the
  critical threshold, and fail-safe handling when a BMC becomes unreachable.
- Power control (on, soft off, hard off, reset, cycle) with an audit log and per-server energy-cost
  tracking.
- Hardware event log (SEL) and FRU inventory, both browsable, searchable, and exportable to CSV/JSON.
- 12 languages, dark and light themes, optional local authentication, HTTPS with self-signed
  certificates, and one-click backup/restore.
- Ships as a multi-arch Docker image (`devluigi06/ipmideck`) and the `ipmideck` package on PyPI.

### Notes

- Fan control is vendor-specific: Dell is tested on real hardware; Supermicro and IBM are
  experimental; HPE, Lenovo, and unknown BMCs are monitoring-only (full sensors, power, SEL, and
  FRU, but no fan writes).

[Unreleased]: https://github.com/ipmideck/IPMIDeck/compare/v2.0.1...HEAD
[2.0.1]: https://github.com/ipmideck/IPMIDeck/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/ipmideck/IPMIDeck/compare/84df472...v2.0.0
