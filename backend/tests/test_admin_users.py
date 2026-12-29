def test_create_user_returns_credentials(admin_client, mock_db):
    res = admin_client.post("/api/admin/users", json={"display_name": "Aarav"})
    assert res.status_code == 201
    body = res.json()
    assert body["username"].startswith("aarav")
    assert body["temp_password"]
    # The stored document contains only a hash, never the plaintext password.
    stored = mock_db["users"].find_one({"username": body["username"]})
    assert stored["password_hash"] != body["temp_password"]
    assert stored["password_hash"].startswith("$argon2")


def test_new_account_credentials_work_for_login(admin_client):
    created = admin_client.post("/api/admin/users", json={"display_name": "Aarav"}).json()
    login = admin_client.post(
        "/api/auth/login",
        json={"username": created["username"].upper(), "password": created["temp_password"]},
    )
    assert login.status_code == 200
    assert login.json()["must_change_password"] is True
    assert "session" in login.cookies


def test_username_uniqueness_across_creations(admin_client):
    names = []
    for i in range(3):
        res = admin_client.post("/api/admin/users", json={"display_name": "Same Name"})
        assert res.status_code == 201
        names.append(res.json()["username"])
    assert len(set(names)) == 3


def test_list_and_update_users(admin_client, mock_db):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Zoya"}).json()["user_id"]
    res = admin_client.get("/api/admin/users")
    assert res.status_code == 200
    assert any(u["display_name"] == "Zoya" for u in res.json())

    res = admin_client.patch(f"/api/admin/users/{uid}", json={"display_name": "Zoya R."})
    assert res.status_code == 200
    assert res.json()["display_name"] == "Zoya R."


def test_duplicate_username_rejected(admin_client, mock_db):
    uid1 = admin_client.post("/api/admin/users", json={"display_name": "Kabir"}).json()["user_id"]
    admin_client.patch(f"/api/admin/users/{uid1}", json={"username": "kabir1234"})
    uid2 = admin_client.post("/api/admin/users", json={"display_name": "Other"}).json()["user_id"]
    res = admin_client.patch(f"/api/admin/users/{uid2}", json={"username": "kabir1234"})
    assert res.status_code == 409


def test_changing_username_preserves_existing_password(admin_client, mock_db):
    created = admin_client.post("/api/admin/users", json={"display_name": "Meera"}).json()
    user_id = created["user_id"]
    before = mock_db["users"].find_one({"_id": _oid(user_id)})

    res = admin_client.patch(
        f"/api/admin/users/{user_id}",
        json={"username": "meera-new"},
    )

    after = mock_db["users"].find_one({"_id": _oid(user_id)})
    assert res.status_code == 200
    assert after["username"] == "meera-new"
    assert after["password_hash"] == before["password_hash"]
    assert after["must_change_password"] == before["must_change_password"]


def test_reset_password_rotates_hash(admin_client, mock_db):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Naina"}).json()["user_id"]
    before = mock_db["users"].find_one({"_id": _oid(uid)})["password_hash"]
    res = admin_client.post(f"/api/admin/users/{uid}/reset-password")
    assert res.status_code == 200
    temp = res.json()["temp_password"]
    after = mock_db["users"].find_one({"_id": _oid(uid)})["password_hash"]
    assert before != after
    assert after.startswith("$argon2")
    # The returned temporary password actually verifies against the stored hash.
    from app.utils.security import verify_password
    assert verify_password(temp, after)
    assert mock_db["users"].find_one({"_id": _oid(uid)})["must_change_password"] is True


def test_deactivate_and_reactivate(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Tara"}).json()["user_id"]
    res = admin_client.post(f"/api/admin/users/{uid}/deactivate?active=false")
    assert res.status_code == 200 and res.json()["is_active"] is False
    res = admin_client.post(f"/api/admin/users/{uid}/deactivate?active=true")
    assert res.status_code == 200 and res.json()["is_active"] is True


def test_csv_export_contains_no_hashes(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Ira"}).json()["user_id"]
    res = admin_client.get("/api/admin/users/export-csv")
    assert res.status_code == 200
    text = res.content.decode("utf-8")
    assert "Ira" in text
    assert "argon2" not in text
    assert "(password not shown)" in text


def _oid(s):
    from bson import ObjectId
    return ObjectId(s)
