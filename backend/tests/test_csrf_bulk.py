"""CSRF double-submit enforcement and bulk friend import."""


def _raw_client(mock_db):
    from fastapi.testclient import TestClient
    from app.main import app
    return TestClient(app)


def _login(client):
    res = client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    assert res.status_code == 200


def test_mutating_request_without_csrf_header_rejected(client, mock_db, seed_admin):
    raw = _raw_client(mock_db)
    _login(raw)  # login itself is exempt; it also drops a csrftoken cookie
    assert raw.cookies.get("csrftoken")

    res = raw.post("/api/admin/users", json={"display_name": "Nope"})
    assert res.status_code == 403
    assert res.json()["detail"] == "CSRF token missing or invalid"


def test_mutating_request_with_matching_header_accepted(client, mock_db, seed_admin):
    raw = _raw_client(mock_db)
    _login(raw)
    token = raw.cookies.get("csrftoken")
    res = raw.post(
        "/api/admin/users",
        json={"display_name": "Yep"},
        headers={"X-CSRF-Token": token},
    )
    assert res.status_code == 201
    assert res.json()["username"].startswith("yep")


def test_csrf_token_mismatch_rejected(client, mock_db, seed_admin):
    raw = _raw_client(mock_db)
    _login(raw)
    res = raw.post(
        "/api/admin/users",
        json={"display_name": "Nope2"},
        headers={"X-CSRF-Token": "forged-token"},
    )
    assert res.status_code == 403


def test_safe_methods_do_not_require_csrf(client, mock_db, seed_admin):
    raw = _raw_client(mock_db)
    assert raw.get("/api/health").status_code == 200


def test_login_is_exempt_from_csrf(client, mock_db, seed_admin):
    raw = _raw_client(mock_db)
    assert raw.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"}).status_code == 200


def test_bulk_import_creates_unique_accounts(admin_client, mock_db):
    res = admin_client.post(
        "/api/admin/users/bulk",
        json={"friends": ["Sana", "Tara", "  ", "Sana", "Ira"]},
    )
    assert res.status_code == 201
    created = res.json()
    # Blank and duplicate entries are skipped; unique names each get an account.
    assert [c["display_name"] for c in created] == ["Sana", "Tara", "Ira"]
    usernames = [c["username"] for c in created]
    assert len(set(usernames)) == 3
    for c in created:
        assert c["temp_password"]
        stored = mock_db["users"].find_one({"username": c["username"]})
        assert stored["password_hash"].startswith("$argon2")
        assert stored["password_hash"] != c["temp_password"]


def test_bulk_import_validates_payload(admin_client):
    assert admin_client.post("/api/admin/users/bulk", json={"friends": []}).status_code == 422
    assert admin_client.post("/api/admin/users/bulk", json={}).status_code == 422


def test_bulk_import_blocked_for_recipients(recipient_client):
    res = recipient_client.post("/api/admin/users/bulk", json={"friends": ["X"]})
    assert res.status_code == 403
