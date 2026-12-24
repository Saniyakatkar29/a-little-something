def test_valid_login(client, seed_admin):
    res = client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    assert res.status_code == 200
    assert res.json()["role"] == "admin"
    assert "session" in res.cookies


def test_invalid_login(client, seed_admin):
    res = client.post("/api/auth/login", json={"username": "saniya", "password": "wrong"})
    assert res.status_code == 401


def test_deactivated_account_cannot_login(client, seed_admin, seed_recipient):
    uid = seed_recipient("Riya", "friend-password-1")
    from app import database as db
    from bson import ObjectId
    db.users().update_one({"_id": ObjectId(uid)}, {"$set": {"is_active": False}})
    res = client.post("/api/auth/login", json={"username": "riya", "password": "friend-password-1"})
    assert res.status_code == 401


def test_me_requires_session(client, seed_admin):
    assert client.get("/api/auth/me").status_code == 401
    client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    res = client.get("/api/auth/me")
    assert res.status_code == 200
    assert res.json()["display_name"] == "Saniya"


def test_logout_clears_cookie(client, seed_admin):
    client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").status_code == 401


def test_change_password(mock_db, client, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"})
    res = client.post(
        "/api/auth/change-password",
        json={"current_password": "friend-password-1", "new_password": "new-password-9"},
    )
    assert res.status_code == 200
    # Old password rejected, new one accepted
    client.post("/api/auth/logout")
    assert client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"}).status_code == 401
    assert client.post("/api/auth/login", json={"username": "meera", "password": "new-password-9"}).status_code == 200


def test_recipient_cannot_reach_admin_routes(recipient_client):
    assert recipient_client.get("/api/admin/users").status_code == 403
    assert recipient_client.get("/api/admin/overview").status_code == 403


def test_admin_routes_require_auth(client, seed_admin):
    assert client.get("/api/admin/users").status_code == 401
