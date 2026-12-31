"""WebSocket connection manager for broadcasting sensor data to clients."""

from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import WebSocket

logger = logging.getLogger("ipmideck.websocket")


class WebSocketManager:
    """Manages WebSocket connections and broadcasts messages."""

    def __init__(self):
        self._connections: list[WebSocket] = []
        # Last broadcast message per server for each replayable channel. Sent to
        # new WS clients on connect so a page refresh shows the last known state
        # immediately instead of waiting up to one poll cycle (~30s) for the next
        # sensor/power/fanpilot broadcast. Alerts are intentionally NOT cached —
        # they're one-shot events, replaying would be misleading.
        self._last_sensor: dict[str, dict[str, Any]] = {}
        self._last_power: dict[str, dict[str, Any]] = {}
        self._last_fanpilot: dict[str, dict[str, Any]] = {}
        self._last_reachable: dict[str, dict[str, Any]] = {}
        # Per-connection metadata (D-19): remote IP + connect timestamp (+ handshake
        # User-Agent) keyed by the ws object. Feeds the console pinned-header client
        # count and the connected-sessions sub-view. Console-only — no web route.
        self._session_meta: dict[WebSocket, dict[str, Any]] = {}

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self._connections.append(ws)
        # Capture per-connection metadata (D-19). ws.client is a starlette Address
        # (.host/.port) but may be None on some transports — guard the host read.
        client = getattr(ws, "client", None)
        ip = getattr(client, "host", None) or "unknown"
        ua = ""
        try:
            ua = ws.headers.get("user-agent", "") or ""
        except Exception:
            ua = ""
        self._session_meta[ws] = {
            "ip": ip,
            "connected_at": datetime.now(timezone.utc),
            "user_agent": ua,
        }
        logger.info("WebSocket connected (%d total)", len(self._connections))
        await self._send_snapshot(ws)

    async def _send_snapshot(self, ws: WebSocket) -> None:
        """Replay the most recent sensor/power/fanpilot state to one client."""
        cached: list[dict[str, Any]] = [
            *self._last_sensor.values(),
            *self._last_power.values(),
            *self._last_fanpilot.values(),
            *self._last_reachable.values(),
        ]
        if not cached:
            return
        try:
            for msg in cached:
                await ws.send_text(json.dumps(msg))
            logger.debug("Replayed %d cached state messages to new WS", len(cached))
        except Exception:
            logger.exception("Failed to replay snapshot to new WS")

    def disconnect(self, ws: WebSocket) -> None:
        if ws in self._connections:
            self._connections.remove(ws)
        self._session_meta.pop(ws, None)
        logger.info("WebSocket disconnected (%d remaining)", len(self._connections))

    def sessions(self) -> list[dict]:
        """Console-only snapshot of live WS clients (D-19): IP + connected-since + UA.

        Returns fresh dicts (never the internal _session_meta entries — REVIEWS LOW) so
        a caller mutating a row cannot corrupt manager state. Ordered to match the live
        connection order so the sub-view is stable.
        """
        out: list[dict] = []
        for ws in self._connections:
            meta = self._session_meta.get(ws)
            if not meta:
                continue
            out.append({
                "ip": meta["ip"],
                "connected_since": meta["connected_at"].isoformat(),
                "user_agent": meta["user_agent"],
            })
        return out

    async def broadcast(self, message: dict[str, Any]) -> None:
        if not self._connections:
            return
        data = json.dumps(message)
        dead: list[WebSocket] = []
        for ws in self._connections:
            try:
                await ws.send_text(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)

    async def broadcast_sensor_update(
        self, server_id: str, sensors: dict[str, Any], timestamp: str
    ) -> None:
        msg = {
            "type": "sensor_update",
            "server_id": server_id,
            "timestamp": timestamp,
            "sensors": sensors,
        }
        self._last_sensor[server_id] = msg
        await self.broadcast(msg)

    async def broadcast_power_status(self, server_id: str, status: str) -> None:
        msg = {
            "type": "power_status",
            "server_id": server_id,
            "status": status,
        }
        self._last_power[server_id] = msg
        await self.broadcast(msg)

    async def broadcast_server_status(self, server_id: str, online: bool) -> None:
        """Tell the browsers whether a server's BMC answers, so its marker is never stale."""
        msg = {"type": "server_status", "server_id": server_id, "is_online": online}
        self._last_reachable[server_id] = msg
        await self.broadcast(msg)

    async def broadcast_fanpilot_status(
        self,
        server_id: str,
        mode: str,
        profile: str | None,
        speed_pct: int | None,
        source_temp: float | None,
        groups: list[dict] | None = None,
        hot: bool = False,
    ) -> None:
        msg = {
            "type": "fanpilot_status",
            "server_id": server_id,
            "mode": mode,
            "active_profile": profile,
            "current_speed_pct": speed_pct,
            "source_temp": source_temp,
            "groups": groups or [],
            "hot": hot,
        }
        self._last_fanpilot[server_id] = msg
        await self.broadcast(msg)

    def last_known(self, server_id: str) -> dict[str, Any]:
        """The last readings and power state of a server, as the browsers have them."""
        sensors = self._last_sensor.get(server_id, {})
        return {
            "sensors": sensors.get("sensors", {}),
            "read_at": sensors.get("timestamp"),
            "power": self._last_power.get(server_id, {}).get("status"),
        }

    def clear_server(self, server_id: str) -> None:
        """Drop cached state for a server (call when a server is deleted)."""
        self._last_sensor.pop(server_id, None)
        self._last_power.pop(server_id, None)
        self._last_fanpilot.pop(server_id, None)
        self._last_reachable.pop(server_id, None)

    async def broadcast_alert(
        self, server_id: str, severity: str, sensor: str, message: str, value: float | None,
        code: str = "", **words,
    ) -> None:
        """Show an alert in the open browsers.

        ``code``: the page has this text in the language of each reader (``alert.text.<code>``),
        filled in with ``words``. ``message`` is the same in English; the events of a server's log
        have only that, in the BMC's own words.
        """
        await self.broadcast({
            "type": "alert",
            "server_id": server_id,
            "severity": severity,
            "sensor": sensor,
            "message": message,
            "value": value,
            "code": code,
            "words": words,
        })

    @property
    def connection_count(self) -> int:
        return len(self._connections)
