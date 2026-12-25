"""Telegram notification settings.

The bot token only goes in: no answer here holds it, not even in part.
"""

from __future__ import annotations

from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from backend.core.i18n import get_lang, t
from backend.core.notifications import KINDS, notifier
from backend.core.telegram import CHAT_RE, TOKEN_RE, TelegramError

router = APIRouter()


class TelegramSettings(BaseModel):
    """What is left out stays as it is."""

    # No length here: the answer to a value of the wrong shape repeats the value.
    token: str | None = None
    chat_id: str | None = Field(default=None, max_length=64)
    chat_name: str | None = Field(default=None, max_length=128)
    enabled: bool | None = None
    kinds: dict[Literal[KINDS], bool] | None = None
    warnings: bool | None = None
    # None, when sent, is every server.
    servers: Annotated[list[Annotated[str, Field(max_length=64)]], Field(max_length=500)] | None = None
    time_zone: str | None = Field(default=None, max_length=64)


def _state(lang: str) -> dict:
    s, error = notifier.settings, notifier.last_error
    return {
        "configured": notifier.has_token,
        "error": t(f"telegram_{error}", lang) if error else None,
        **{k: s[k] for k in (
            "enabled", "bot", "chat_id", "chat_name", "kinds", "warnings", "servers",
        )},
    }


def _failure(code: str, lang: str) -> dict:
    return {"success": False, "error_code": code, "error": t(f"telegram_{code}", lang)}


@router.get("/telegram")
async def get_telegram(lang: str = Depends(get_lang)):
    return {"success": True, **_state(lang)}


@router.put("/telegram")
async def put_telegram(body: TelegramSettings, lang: str = Depends(get_lang)):
    """Save some of the settings. The messages are written in the language of whoever saves."""
    changes = {
        k: v for k, v in body.model_dump(exclude_unset=True).items()
        if v is not None or k == "servers"
    }
    if "token" in changes:
        changes["token"] = changes["token"].strip()
        if not TOKEN_RE.fullmatch(changes["token"]):
            return _failure("bad_token", lang)
    if "chat_id" in changes:
        changes["chat_id"] = changes["chat_id"].strip()
        changes.setdefault("chat_name", "")
        if changes["chat_id"] and not CHAT_RE.fullmatch(changes["chat_id"]):
            return _failure("bad_chat", lang)
    try:
        await notifier.configure(changes, lang)
    except TelegramError as e:
        return _failure(e.code, lang)
    return {"success": True, **_state(lang)}


@router.delete("/telegram")
async def delete_telegram(lang: str = Depends(get_lang)):
    await notifier.remove()
    return {"success": True, **_state(lang)}


@router.post("/telegram/chats")
async def find_telegram_chats(lang: str = Depends(get_lang)):
    """The chats that wrote to the bot, to pick one instead of typing its number."""
    if not notifier.has_token:
        return _failure("no_bot", lang)
    try:
        chats = await notifier.find_chats()
    except TelegramError as e:
        return _failure(e.code, lang)
    return {"success": True, "chats": chats} if chats else _failure("no_chats", lang)


@router.post("/telegram/test")
async def test_telegram(lang: str = Depends(get_lang)):
    """Send a message now, whatever the switches say, and answer with what Telegram answered."""
    if not notifier.configured:
        return _failure("no_bot" if not notifier.has_token else "no_chat", lang)
    try:
        await notifier.send_test(lang)
    except TelegramError as e:
        return _failure(e.code, lang)
    return {"success": True}
