from bson import ObjectId

from tests.conftest import create_letter_for


def _setup(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    uid = str(mock_db["users"].find_one({"role": "recipient"})["_id"])
    letter_id = create_letter_for(client, uid)["letter_id"]
    from app.services.letter_service import release_letter
    release_letter(letter_id)
    client.post("/api/auth/logout")
    client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"})
    return uid, letter_id


def test_favourite_toggles(client, mock_db, seed_admin, seed_recipient):
    _setup(client, mock_db, seed_admin, seed_recipient)
    first = client.post("/api/recipient/letter/favourite").json()
    assert first["is_favourite"] is True
    second = client.post("/api/recipient/letter/favourite").json()
    assert second["is_favourite"] is False
    # Persisted in MongoDB
    assert mock_db["reactions"].count_documents({"is_favourite": True}) == 0


def test_reaction_set_and_change(client, mock_db, seed_admin, seed_recipient):
    _setup(client, mock_db, seed_admin, seed_recipient)
    heart = "\u2764\uFE0F"
    plead = "\U0001F97A"

    res = client.post("/api/recipient/letter/reaction", json={"reaction": heart})
    assert res.status_code == 200
    assert client.get("/api/recipient/letter").json()["reaction"] == heart

    res = client.post("/api/recipient/letter/reaction", json={"reaction": plead})
    assert res.status_code == 200
    assert client.get("/api/recipient/letter").json()["reaction"] == plead
    assert mock_db["reactions"].count_documents({}) == 1  # changed, not duplicated


def test_any_emoji_reaction_is_accepted_and_text_is_rejected(client, mock_db, seed_admin, seed_recipient):
    _setup(client, mock_db, seed_admin, seed_recipient)
    res = client.post("/api/recipient/letter/reaction", json={"reaction": "🎉"})
    assert res.status_code == 200
    res = client.post("/api/recipient/letter/reaction", json={"reaction": "👩‍👩‍👧‍👦"})
    assert res.status_code == 200
    res = client.post("/api/recipient/letter/reaction", json={"reaction": "great"})
    assert res.status_code == 422


def test_open_tracking_with_debounce(client, mock_db, seed_admin, seed_recipient):
    _setup(client, mock_db, seed_admin, seed_recipient)
    client.post("/api/recipient/letter/open")
    client.post("/api/recipient/letter/open")  # refresh within 60s: not double-counted
    body = client.get("/api/recipient/letter").json()
    assert body["read_count"] == 1
    assert body["first_opened_at"] is not None

    # Simulate a later session (> 60 s ago).
    from datetime import datetime, timedelta, timezone
    mock_db["reading_activity"].update_one(
        {},
        {"$set": {"last_session_at": datetime.now(timezone.utc) - timedelta(minutes=5)}},
    )
    client.post("/api/recipient/letter/open")
    assert client.get("/api/recipient/letter").json()["read_count"] == 2


def test_admin_sees_letter_stats(client, mock_db, seed_admin, seed_recipient):
    uid, letter_id = _setup(client, mock_db, seed_admin, seed_recipient)
    client.post("/api/auth/logout")
    client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"})
    client.post("/api/recipient/letter/open")
    client.post("/api/recipient/letter/reaction", json={"reaction": "\U0001F602"})
    client.post("/api/recipient/letter/favourite")

    client.post("/api/auth/logout")
    client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    stats = client.get(f"/api/admin/letters/{letter_id}/stats").json()
    assert stats["read_count"] == 1
    assert stats["reaction"] == "\U0001F602"
    assert stats["is_favourite"] is True
    assert stats["first_opened_at"] is not None


def test_pdf_download(client, mock_db, seed_admin, seed_recipient):
    _setup(client, mock_db, seed_admin, seed_recipient)
    res = client.get("/api/recipient/letter/pdf")
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content[:5] == b"%PDF-"


def test_pdf_wraps_long_text_and_long_words():
    from app.services.pdf_service import generate_letter_pdf

    content = "<p>" + ("This is a very long letter paragraph. " * 120) + ("unbrokenword" * 40) + "</p>"
    pdf = generate_letter_pdf("Meera", "A very long letter title " * 8, content, None)

    assert pdf.startswith(b"%PDF-")
    assert b"/Count 2" in pdf or b"/Count 3" in pdf or b"/Count 4" in pdf


def test_pdf_requires_released_letter(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    uid = str(mock_db["users"].find_one({"role": "recipient"})["_id"])
    create_letter_for(client, uid)  # still a draft
    client.post("/api/auth/logout")
    client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"})
    assert client.get("/api/recipient/letter/pdf").status_code == 404
