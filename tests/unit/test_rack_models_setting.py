"""The 3D drawing chosen for each server is stored as a checked JSON object."""

from __future__ import annotations

import json

import pytest

URL = "/api/system/app-config/rack.models"


def _put(client, value):
    return client.put(URL, json={"value": value}).json()


def test_the_choice_is_stored_as_canonical_json(client):
    body = _put(client, '{ "server-b": "model.two", "server-a": "model-one" }')
    assert body == {
        "success": True, "key": "rack.models",
        "value": '{"server-a":"model-one","server-b":"model.two"}',
    }
    assert client.get(URL).json()["value"] == body["value"]
    assert _put(client, "{}")["success"] is True


@pytest.mark.parametrize("pick", [
    {"name": "PowerEdge T440", "units": 5}, {"name": "", "units": 1}, {"name": "サーバー ü", "units": 4},
])
def test_a_server_without_a_drawing_is_stored_by_name_and_height(client, pick):
    assert _put(client, json.dumps({"a": pick, "b": "model-one"}))["success"] is True
    assert json.loads(client.get(URL).json()["value"]) == {"a": pick, "b": "model-one"}


@pytest.mark.parametrize("value", [
    None, 5, "", "not json", "[]", '"x"', '{"a": 1}', '{"a": null}', '{"a": {"b": "c"}}',
    '{"a": "../secret"}', '{"<b>": "x"}', '{"a": ""}',
    '{"a": {"name": "x"}}', '{"a": {"name": "x", "units": 0}}', '{"a": {"name": "x", "units": 6}}',
    '{"a": {"name": "x", "units": true}}', '{"a": {"name": "x", "units": 2.5}}',
    '{"a": {"name": 5, "units": 2}}', '{"a": {"name": "x\\n", "units": 2}}',
    '{"a": {"name": "x", "units": 2, "more": 1}}',
    pytest.param(json.dumps({"a": {"name": "x" * 65, "units": 2}}), id="long name"),
    pytest.param("[" * 60000, id="deep"),
    pytest.param(json.dumps({"a" * 65: "x"}), id="long id"),
    pytest.param(json.dumps({f"s{i}": "x" * 60 for i in range(2000)}), id="too many"),
])
def test_anything_else_is_refused(client, value):
    before = client.get(URL).json()["value"]
    assert _put(client, value) == {"success": False, "error": "invalid_value"}
    assert client.get(URL).json()["value"] == before
