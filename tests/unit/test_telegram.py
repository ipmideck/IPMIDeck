"""The Telegram calls, against a local server that answers like the Bot API."""

from __future__ import annotations

import logging

import pytest

from backend.core import telegram
from backend.core.telegram import CHAT_RE, TelegramError


def _refusal(status: int, description: str, **extra):
    return status, {"ok": False, "error_code": status, "description": description, **extra}


def test_bot_name_and_send(fake_telegram):
    assert telegram.bot_name(fake_telegram.TOKEN) == "test_deck_bot"
    telegram.send(fake_telegram.TOKEN, "42", "Rack 1 <b>& co</b>")
    method, body = fake_telegram.calls[-1]
    assert method == "sendMessage"
    assert (body["chat_id"], body["text"]) == ("42", "Rack 1 <b>& co</b>")
    assert "parse_mode" not in body  # plain text: nothing to escape


@pytest.mark.parametrize("reply, code", [
    (_refusal(401, "Unauthorized"), "bad_token"),
    (_refusal(404, "Not Found"), "bad_token"),
    (_refusal(400, "Bad Request: chat not found"), "chat_not_found"),
    (_refusal(400, "Bad Request: group chat was upgraded to a supergroup chat"), "chat_not_found"),
    (_refusal(403, "Forbidden: bot was blocked by the user"), "blocked"),
    (_refusal(403, "Forbidden: bot can't initiate conversation with a user"), "blocked"),
    (_refusal(400, "Bad Request: need administrator rights to send messages"), "blocked"),
    (_refusal(409, "Conflict: can't use getUpdates method while webhook is active"), "bot_in_use"),
    (_refusal(502, "Bad Gateway"), "busy"),
    (_refusal(400, "Bad Request: message text is empty"), "refused"),
    ((200, b"<html>Sign in to the network</html>"), "no_connection"),
    ((502, b"<html>Bad gateway</html>"), "no_connection"),
    ((200, {"welcome": "to the hotel"}), "no_connection"),
    ((302, b""), "no_connection"),
])
def test_refusals_have_a_reason(fake_telegram, reply, code):
    fake_telegram.replies["sendMessage"] = reply
    with pytest.raises(TelegramError) as failure:
        telegram.send(fake_telegram.TOKEN, "42", "hello")
    assert failure.value.code == code
    assert len(fake_telegram.calls) == 1


def test_retry_after(fake_telegram):
    fake_telegram.replies["sendMessage"] = _refusal(
        429, "Too Many Requests: retry after 17", parameters={"retry_after": 17}
    )
    with pytest.raises(TelegramError) as failure:
        telegram.send(fake_telegram.TOKEN, "42", "hello")
    assert (failure.value.code, failure.value.retry_after) == ("busy", 17)


@pytest.mark.parametrize("token", ["", "abc", "123:short", "123456789:../../getMe?x=" + "a" * 30])
def test_a_malformed_token_is_never_put_in_an_address(fake_telegram, token):
    with pytest.raises(TelegramError) as failure:
        telegram.bot_name(token)
    assert failure.value.code == "bad_token"
    assert fake_telegram.calls == []


@pytest.mark.parametrize("base", ["http://127.0.0.1:9", "not an address", "http://bad host"])
def test_the_token_is_not_in_a_failure(monkeypatch, caplog, base):
    token = "123456789:" + "S" * 35
    monkeypatch.setattr(telegram, "API_BASE", base)
    with caplog.at_level(logging.DEBUG), pytest.raises(TelegramError) as failure:
        telegram.bot_name(token)
    assert failure.value.code == "no_connection"
    assert failure.value.__context__ is None and failure.value.__cause__ is None
    assert "SSS" not in caplog.text + repr(failure.value)


def test_no_answer_in_time(fake_telegram, monkeypatch):
    import time

    monkeypatch.setattr(telegram, "TIMEOUT_SECONDS", 0.2)
    fake_telegram.replies["sendMessage"] = lambda: time.sleep(1)
    with pytest.raises(TelegramError) as failure:
        telegram.send(fake_telegram.TOKEN, "42", "hello")
    assert failure.value.code == "no_connection"


def test_find_chats(fake_telegram):
    fake_telegram.replies["getUpdates"] = {"ok": True, "result": [
        {"update_id": 1, "message": {"chat": {"id": 7, "type": "private", "first_name": "Sam",
                                              "last_name": "Example"}, "text": "hi"}},
        {"update_id": 2, "my_chat_member": {"chat": {"id": -100123, "type": "supergroup",
                                                     "title": "Homelab"}}},
        {"update_id": 3, "message": {"chat": {"id": 7, "type": "private", "first_name": "Sam",
                                              "last_name": "Example",
                                              "username": "sam_example"}, "text": "again"}},
        {"update_id": 4, "poll": {"id": "9"}},
        "nonsense",
    ]}
    assert telegram.find_chats(fake_telegram.TOKEN) == [
        {"id": "7", "name": "Sam Example", "username": "sam_example", "type": "private"},
        {"id": "-100123", "name": "Homelab", "username": "", "type": "supergroup"},
    ]


def test_chat_numbers():
    for good in ("7", "-100123456789", "@my_channel"):
        assert CHAT_RE.fullmatch(good)
    for bad in ("", "abc", "12 3", "@x", "--1", "7\n"):
        assert not CHAT_RE.fullmatch(bad)
