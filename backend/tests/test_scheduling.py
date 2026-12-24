from datetime import datetime, timedelta, timezone
from bson import ObjectId

from tests.conftest import create_letter_for


def _release_letter(letter_id):
    from app.services.letter_service import release_letter
    return release_letter(letter_id)


def _recipient_id(mock_db):
    return str(mock_db["users"].find_one({"role": "recipient"})["_id"])


def _login(client, username, password):
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200


def test_manual_release_is_idempotent(admin_client, mock_db):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Om"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    lid = letter["letter_id"]

    first = _release_letter(lid)
    assert first.status == "released"
    assert first.released_at is not None

    second = _release_letter(lid)
    assert second.status == "released"
    assert mock_db["letters"].count_documents({"status": "released"}) == 1


def test_letter_locked_before_release_time(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    _login(client, "saniya", "admin-password-1")
    uid = _recipient_id(mock_db)
    letter_id = create_letter_for(client, uid, title="Sealed")["letter_id"]

    mock_db["letters"].update_one(
        {"_id": ObjectId(letter_id)},
        {"$set": {"status": "scheduled", "scheduled_at": datetime.now(timezone.utc) + timedelta(days=1)}},
    )

    # Switch to the recipient session and ask for the letter.
    _login(client, "meera", "friend-password-1")
    res = client.get("/api/recipient/letter")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "scheduled"
    assert body["is_released"] is False
    assert body["content"] is None
    assert body["attachments"] == []


def test_letter_available_after_release(client, mock_db, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    _login(client, "saniya", "admin-password-1")
    uid = _recipient_id(mock_db)
    letter_id = create_letter_for(client, uid, title="Open Me")["letter_id"]
    _release_letter(letter_id)

    _login(client, "meera", "friend-password-1")
    body = client.get("/api/recipient/letter").json()
    assert body["is_released"] is True
    assert "Dear friend" in body["content"]


def test_missed_scheduled_jobs_are_recovered(admin_client, mock_db, scheduled_letters):
    from app.services.scheduler_service import recover_missed_jobs
    uid = admin_client.post("/api/admin/users", json={"display_name": "Vivaan"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)

    # A letter whose release time already passed while the server was down.
    mock_db["letters"].update_one(
        {"_id": ObjectId(letter["letter_id"])},
        {"$set": {
            "status": "scheduled",
            "scheduled_at": datetime.now(timezone.utc) - timedelta(minutes=30),
        }},
    )
    recover_missed_jobs()  # restart path
    stored = mock_db["letters"].find_one({"_id": ObjectId(letter["letter_id"])})
    assert stored["status"] == "released"
    assert stored["released_at"] is not None


def test_scheduler_job_registered_per_schedule(admin_client, scheduled_letters):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Anvi"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    future = datetime.now(timezone.utc) + timedelta(days=1)

    admin_client.post(
        f"/api/admin/letters/{letter['letter_id']}/schedule",
        json={"scheduled_at": future.isoformat()},
    )
    rescheduled = future.replace(hour=12)
    admin_client.post(
        f"/api/admin/letters/{letter['letter_id']}/schedule",
        json={"scheduled_at": rescheduled.isoformat()},
    )
    assert len(scheduled_letters) == 2
    assert scheduled_letters[-1][1] == rescheduled
