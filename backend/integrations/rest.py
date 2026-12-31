"""Plain web requests for systems that do not speak MCP: Home Assistant's REST sensors, scripts."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from backend.integrations import servers
from backend.integrations.keys import Key, require_key

router = APIRouter()


class PowerBody(BaseModel):
    action: Literal[tuple(servers.POWER_ACTIONS)]


class FansBody(BaseModel):
    profile: str = Field(max_length=200)


async def refused(_request: Request, exc: servers.Refused) -> JSONResponse:
    return JSONResponse(status_code=exc.status, content={"error": str(exc)})


@router.get("/servers")
async def list_servers(key: Key = Depends(require_key)):
    return await servers.list_servers(key)


@router.get("/servers/{server}")
async def get_server(server: str, key: Key = Depends(require_key)):
    return await servers.get_server(key, server)


@router.get("/servers/{server}/events")
async def get_events(
    server: str,
    limit: int = Query(20, ge=1, le=200),
    severity: Literal[servers.SEVERITIES] | None = None,
    key: Key = Depends(require_key),
):
    return await servers.get_events(key, server, limit, severity)


@router.get("/servers/{server}/history")
async def get_history(
    server: str,
    sensor: str,
    range: Literal[servers.HISTORY_RANGES] = "24h",
    key: Key = Depends(require_key),
):
    return await servers.get_history(key, server, sensor, range)


@router.post("/servers/{server}/power")
async def set_power(server: str, body: PowerBody, key: Key = Depends(require_key)):
    return await servers.set_power(key, server, body.action)


@router.post("/servers/{server}/fans")
async def set_fans(server: str, body: FansBody, key: Key = Depends(require_key)):
    return await servers.set_fans(key, server, body.profile)


@router.get("/fan-profiles")
async def list_profiles(key: Key = Depends(require_key)):
    return await servers.list_profiles(key)
