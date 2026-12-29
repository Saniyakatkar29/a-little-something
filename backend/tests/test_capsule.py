from datetime import datetime, timedelta, timezone
from bson import ObjectId


def _login(client, username, password):
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200


def _recipient_login(client):
    _login(client, "meera", "friend-password-1")


def _seed(client, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")


def test_create_and_status(client, mock_db, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)

    assert client.get("/api/capsule/status").json()["has_capsule"] is False
    res = client.post("/api/capsule", json={"title": "Dear me", "content": "keep going"})
    assert res.status_code == 200
    body = client.get("/api/capsule/status").json()
    assert body["has_capsule"] is True
    assert body["status"] == "draft"
    assert body["is_unlocked"] is False


def test_single_capsule_per_user(client, mock_db, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "first", "content": "one"})
    # Saving again updates the draft rather than creating a second capsule.
    client.post("/api/capsule", json={"title": "updated", "content": "two"})
    assert mock_db["time_capsules"].count_documents({}) == 1


def test_draft_can_be_edited_but_sealed_cannot(client, mock_db, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    capsule_id = client.post("/api/capsule", json={"title": "t", "content": "words"}).json()["capsule_id"]
    assert client.post("/api/capsule", json={"title": "t2", "content": "more words"}).status_code == 200

    client.post("/api/capsule/seal", json={"password": "friend-password-1", "capsule_id": capsule_id})
    res = client.post("/api/capsule", json={
        "capsule_id": capsule_id,
        "title": "t3",
        "content": "sneaky edit",
    })
    assert res.status_code == 400


def test_seal_requires_correct_password(client, mock_db, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "t", "content": "words"})
    res = client.post("/api/capsule/seal", json={"password": "wrong-password"})
    assert res.status_code == 401


def test_sealing_encrypts_and_removes_plaintext(client, mock_db, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "t", "content": "my brightest hope"})
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    doc = mock_db["time_capsules"].find_one({})
    assert doc["status"] == "sealed"
    assert doc["content_draft"] is None
    assert doc["encrypted_content"]
    blob = doc["encrypted_content"]
    assert "my brightest hope" not in blob  # stored bytes contain no plaintext


def test_user_can_seal_multiple_capsules(client, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    capsule_ids = []
    for title in ("first capsule", "second capsule"):
        saved = client.post("/api/capsule", json={"title": title, "content": title}).json()
        capsule_ids.append(saved["capsule_id"])
        sealed = client.post("/api/capsule/seal", json={
            "capsule_id": saved["capsule_id"],
            "password": f"password-for-{title}",
        })
        assert sealed.status_code == 200

    status = client.get("/api/capsule/status").json()
    assert len(status["capsules"]) == 2
    assert {capsule["capsule_id"] for capsule in status["capsules"]} == set(capsule_ids)
    assert all(capsule["status"] == "sealed" for capsule in status["capsules"])


def test_user_is_limited_to_five_capsules(client, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    for index in range(5):
        response = client.post("/api/capsule", json={
            "title": f"Capsule {index + 1}",
            "content": f"Letter {index + 1}",
        })
        assert response.status_code == 200
        client.post("/api/capsule/seal", json={
            "capsule_id": response.json()["capsule_id"],
            "password": f"capsule-password-{index}",
        })

    response = client.post("/api/capsule", json={"title": "Capsule six", "content": "Too many"})
    assert response.status_code == 400
    assert response.json()["detail"] == "You can create up to 5 Time Capsules."


def test_unlock_countdown_starts_when_capsule_is_sealed(client, mock_db, seed_admin, seed_recipient, monkeypatch):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)

    import app.services.capsule_service as svc
    draft_saved_at = datetime(2026, 1, 1, tzinfo=timezone.utc)
    sealed_at = datetime(2026, 3, 1, tzinfo=timezone.utc)
    monkeypatch.setattr(svc, "now_utc", lambda: draft_saved_at)
    client.post("/api/capsule", json={"title": "t", "content": "words"})

    monkeypatch.setattr(svc, "now_utc", lambda: sealed_at)
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    status = client.get("/api/capsule/status").json()
    unlock_at = datetime.fromisoformat(status["unlock_at"].replace("Z", "+00:00"))
    if unlock_at.tzinfo is None:
        unlock_at = unlock_at.replace(tzinfo=timezone.utc)
    assert unlock_at == sealed_at + timedelta(days=365)


def test_capsule_locked_before_2028(client, mock_db, seed_admin, seed_recipient, monkeypatch):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "t", "content": "words"})
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    res = client.post("/api/capsule/open", json={"password": "friend-password-1"})
    assert res.status_code == 403


def test_capsule_opens_after_unlock_with_password(client, mock_db, seed_admin, seed_recipient, monkeypatch):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "Dear 2028", "content": "you made it"})
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    # Travel past this capsule's unlock date.
    mock_db["time_capsules"].update_one(
        {"capsule_type": "self"},
        {"$set": {"unlock_at": datetime.now(timezone.utc) - timedelta(days=1)}},
    )

    res = client.post("/api/capsule/open", json={"password": "friend-password-1"})
    assert res.status_code == 200
    body = res.json()
    assert body["content"] == "you made it"
    assert body["opened_at"] is not None

    doc = mock_db["time_capsules"].find_one({})
    assert doc["status"] == "opened"
    assert doc["opened_at"] is not None

    # Repeated opens keep working.
    res = client.post("/api/capsule/open", json={"password": "friend-password-1"})
    assert res.status_code == 200


def test_capsule_open_with_wrong_password_fails(client, mock_db, seed_admin, seed_recipient, monkeypatch):
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "t", "content": "secret"})
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    mock_db["time_capsules"].update_one(
        {"capsule_type": "self"},
        {"$set": {"unlock_at": datetime.now(timezone.utc) - timedelta(days=1)}},
    )

    res = client.post("/api/capsule/open", json={"password": "not-the-password"})
    assert res.status_code == 401


def test_password_reset_destroys_capsule_access(client, mock_db, seed_admin, seed_recipient, monkeypatch):
    """Documented trade-off: after an admin reset, decryption is impossible."""
    _seed(client, seed_admin, seed_recipient)
    _recipient_login(client)
    client.post("/api/capsule", json={"title": "t", "content": "secret"})
    client.post("/api/capsule/seal", json={"password": "friend-password-1"})

    # Rotate the stored hash directly (equivalent to an admin reset). The
    # recipient's still-valid session cookie remains usable for the
    # decryption attempt, which must now fail.
    from datetime import datetime, timezone
    from app.utils.security import hash_password
    new_hash = hash_password("brand-new-password")
    mock_db["users"].update_one(
        {"username": "meera"},
        {"$set": {"password_hash": new_hash, "must_change_password": True, "updated_at": datetime.now(timezone.utc)}},
    )
    mock_db["time_capsules"].update_one(
        {"capsule_type": "self"},
        {"$set": {"unlock_at": datetime.now(timezone.utc) - timedelta(days=1)}},
    )

    res = client.post("/api/capsule/open", json={"password": "brand-new-password"})
    assert res.status_code == 401


def test_admin_cannot_seal_or_open_capsules(client, seed_admin, seed_recipient):
    _seed(client, seed_admin, seed_recipient)
    _login(client, "saniya", "admin-password-1")
    assert client.post("/api/capsule", json={"title": "t", "content": "x"}).status_code == 403
    assert client.post("/api/capsule/seal", json={"password": "x"}).status_code == 403
    assert client.post("/api/capsule/open", json={"password": "x"}).status_code == 403
