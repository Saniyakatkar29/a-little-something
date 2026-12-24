from datetime import datetime, timedelta, timezone

from tests.conftest import create_letter_for


def test_create_draft(admin_client, mock_db):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Meera"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    assert letter["status"] == "draft"
    assert letter["recipient_name"] == "Meera"
    assert mock_db["letters"].count_documents({}) == 1


def test_one_active_letter_per_recipient(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Dev"}).json()["user_id"]
    create_letter_for(admin_client, uid)
    res = admin_client.post(
        "/api/admin/letters",
        json={"recipient_id": uid, "title": "Second", "content": "<p>x</p>", "attachments": []},
    )
    assert res.status_code == 409


def test_html_is_sanitised_on_write(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Ishan"}).json()["user_id"]
    dirty = '<p onclick="evil()">hello <script>alert(1)</script><strong>friend</strong></p>'
    letter = create_letter_for(admin_client, uid, content=dirty)
    assert "script" not in letter["content"]
    assert "onclick" not in letter["content"]
    assert "<strong>friend</strong>" in letter["content"]


def test_edit_and_delete_draft(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Rhea"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    res = admin_client.patch(f"/api/admin/letters/{letter['letter_id']}", json={"title": "Edited"})
    assert res.status_code == 200 and res.json()["title"] == "Edited"
    res = admin_client.delete(f"/api/admin/letters/{letter['letter_id']}")
    assert res.status_code == 204


def test_schedule_and_cancel(admin_client, scheduled_letters):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Kabir"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    future = datetime.now(timezone.utc) + timedelta(days=2)
    res = admin_client.post(
        f"/api/admin/letters/{letter['letter_id']}/schedule",
        json={"scheduled_at": future.isoformat()},
    )
    assert res.status_code == 200
    assert res.json()["status"] == "scheduled"
    assert res.json()["scheduled_at"] is not None
    # A scheduler job was registered exactly once for this letter.
    assert [lid for lid, _ in scheduled_letters] == [letter["letter_id"]]

    res = admin_client.post(f"/api/admin/letters/{letter['letter_id']}/cancel")
    assert res.status_code == 200 and res.json()["status"] == "cancelled"


def test_past_schedule_time_rejected(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Nikhil"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    past = datetime.now(timezone.utc) - timedelta(hours=1)
    res = admin_client.post(
        f"/api/admin/letters/{letter['letter_id']}/schedule",
        json={"scheduled_at": past.isoformat()},
    )
    assert res.status_code == 400


def test_released_letter_cannot_be_edited(admin_client):
    uid = admin_client.post("/api/admin/users", json={"display_name": "Anaya"}).json()["user_id"]
    letter = create_letter_for(admin_client, uid)
    admin_client.post(f"/api/admin/letters/{letter['letter_id']}/release")
    res = admin_client.patch(
        f"/api/admin/letters/{letter['letter_id']}", json={"title": "Sneaky edit"}
    )
    assert res.status_code == 400
