"""A stored credential that cannot be decrypted answers with the localized message.

The routes used to return str(e) from the cryptography library, which told the operator
nothing and was not translated. The answer keeps the same 200 + success:false shape as a
BMC failure, so an unreadable credential is still not distinguishable by status code.
"""

from __future__ import annotations

import pytest

from backend.core.i18n import t


@pytest.fixture
def server_id(client, write_db) -> str:
    """A server whose stored password cannot be decrypted."""
    server_id = client.get("/api/servers").json()["servers"][0]["id"]
    write_db(
        "UPDATE servers SET password_enc = ? WHERE id = ?", ("v2:not-a-credential", server_id)
    )
    return server_id


def test_connection_test_reports_an_unreadable_credential(client, server_id):
    resp = client.post(f"/api/servers/{server_id}/test")
    assert resp.status_code == 200
    assert resp.json() == {"success": False, "error": t("credentials_unreadable", "en")}


def test_power_command_reports_an_unreadable_credential(client, server_id):
    resp = client.post(f"/api/modules/power/{server_id}/command", json={"action": "on"})
    assert resp.status_code == 200
    assert resp.json() == {"success": False, "error": t("credentials_unreadable", "en")}
