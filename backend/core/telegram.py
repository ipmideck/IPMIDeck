"""The few Telegram Bot API calls IPMIDeck makes, with the standard library only.

The bot token is part of every address. So nothing here logs an address, and a failure leaves this
file as a TelegramError with a code: the text of the original error may hold the address.

The calls block: run them in a thread.
"""

from __future__ import annotations

import json
import logging
import re
import urllib.error
import urllib.request

from backend.core.branding import APP_NAME

logger = logging.getLogger("ipmideck.telegram")

# Not a setting: only the tests replace it.
API_BASE = "https://api.telegram.org"
TIMEOUT_SECONDS = 10
_MAX_RESPONSE_BYTES = 4 * 1024 * 1024
# Telegram refuses a longer message.
MAX_MESSAGE_CHARS = 4096

TOKEN_RE = re.compile(r"[0-9]{5,20}:[A-Za-z0-9_-]{30,64}")
# The number of a chat (negative for a group), or the @name of a public channel.
CHAT_RE = re.compile(r"-?[0-9]{1,20}|@[A-Za-z][A-Za-z0-9_]{3,31}")


class TelegramError(Exception):
    """A call that failed. The code is the end of a ``telegram_...`` message in i18n.py."""

    def __init__(self, code: str, retry_after: float | None = None):
        super().__init__(code)
        self.code = code
        self.retry_after = retry_after


class _NoRedirects(urllib.request.HTTPRedirectHandler):
    """api.telegram.org is the only host contacted, wherever it might point to."""

    def redirect_request(self, *args, **kwargs):
        return None


_OPENER = urllib.request.build_opener(_NoRedirects)


def _call(token: str, method: str, **params):
    if not TOKEN_RE.fullmatch(token):
        raise TelegramError("bad_token")
    status, raw = 200, b""
    try:
        request = urllib.request.Request(
            f"{API_BASE}/bot{token}/{method}",
            data=json.dumps(params).encode(),
            headers={"Content-Type": "application/json", "User-Agent": APP_NAME},
        )
        try:
            with _OPENER.open(request, timeout=TIMEOUT_SECONDS) as response:
                raw = response.read(_MAX_RESPONSE_BYTES)
        except urllib.error.HTTPError as refusal:
            # The body says why.
            with refusal:
                status, raw = refusal.code, refusal.read(_MAX_RESPONSE_BYTES)
        answer = json.loads(raw)
    except Exception as e:
        # The kind of failure alone, never its text.
        logger.debug("Telegram call failed: %s", type(getattr(e, "reason", e)).__name__)
        answer = None
    # Anything else than Telegram's own kind of answer comes from something in between: a proxy,
    # or the login page of a network.
    if not isinstance(answer, dict) or "ok" not in answer:
        raise TelegramError("no_connection")
    if answer["ok"] is True:
        return answer.get("result")
    raise _refusal(status, answer)


def _refusal(status: int, answer: dict) -> TelegramError:
    text = str(answer.get("description") or "").lower()
    if status in (401, 404):
        return TelegramError("bad_token")
    if status == 403 or "rights to send" in text:
        return TelegramError("blocked")
    if status == 409:
        return TelegramError("bot_in_use")
    if status == 429 or status >= 500:
        extra = answer.get("parameters")
        wait = extra.get("retry_after") if isinstance(extra, dict) else None
        return TelegramError("busy", wait if isinstance(wait, (int, float)) else None)
    if "chat not found" in text or "peer_id_invalid" in text or "upgraded to a supergroup" in text:
        return TelegramError("chat_not_found")
    return TelegramError("refused")


def bot_name(token: str) -> str:
    """The username of the bot this token belongs to."""
    me = _call(token, "getMe")
    return str(me.get("username") or "") if isinstance(me, dict) else ""


def find_chats(token: str) -> list[dict]:
    """The chats that wrote to the bot or added it in the last day, newest first."""
    # A negative offset starts from the end: without it Telegram gives the oldest hundred.
    updates = _call(token, "getUpdates", offset=-100, limit=100, timeout=0)
    chats: dict[str, dict] = {}
    for update in reversed(updates if isinstance(updates, list) else []):
        for part in update.values() if isinstance(update, dict) else ():
            chat = part.get("chat") if isinstance(part, dict) else None
            if not isinstance(chat, dict) or "id" not in chat:
                continue
            name = chat.get("title") or " ".join(
                str(chat[k]) for k in ("first_name", "last_name") if chat.get(k)
            )
            chats.setdefault(str(chat["id"]), {
                "id": str(chat["id"]),
                "name": str(name or chat.get("username") or chat["id"])[:128],
                "username": str(chat.get("username") or "")[:64],
                "type": str(chat.get("type") or ""),
            })
    return list(chats.values())


def send(token: str, chat_id: str, text: str) -> None:
    """Send a message. It goes as plain text, so nothing in it can be taken for markup."""
    _call(
        token, "sendMessage",
        chat_id=chat_id, text=text[:MAX_MESSAGE_CHARS], link_preview_options={"is_disabled": True},
    )
