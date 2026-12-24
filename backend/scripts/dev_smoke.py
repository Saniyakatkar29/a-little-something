"""
Full-stack smoke test against a LIVE uvicorn server + real mongod.

Unlike the pytest suite (mongomock, in-process), this exercises the real
application process: HTTP-only session cookies, CSRF double-submit echo,
the APScheduler MongoDB job store, and an actual timed letter release.

Run while the backend is listening on :8000:

    python scripts/dev_smoke.py

Exits non-zero on the first failed expectation.
"""

import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import httpx

BASE = "http://127.0.0.1:8000"

passed = []
def check(label, condition):
    if not condition:
        print(f"FAIL  {label}")
        sys.exit(1)
    passed.append(label)
    print(f"ok    {label}")


def reset_local_database():
    """Wipe this throwaway local database and re-seed the admin, so every run
    is deterministic. Never pointed at anything but the local smoke instance."""
    from app.config import get_settings
    from app.database import get_db
    from app.utils.security import hash_password

    settings = get_settings()
    uri = settings.mongodb_uri
    if "127.0.0.1" not in uri and "localhost" not in uri:
        raise SystemExit("Refusing to reset a non-local database")

    db = get_db()
    for name in ("users", "letters", "messages", "reactions",
                 "reading_activity", "time_capsules", "apscheduler_jobs"):
        db[name].delete_many({})

    now = datetime.now(timezone.utc)
    db["users"].insert_one({
        "display_name": "Saniya",
        "username": settings.admin_username,
        "password_hash": hash_password(settings.admin_password),
        "role": "admin",
        "is_active": True,
        "must_change_password": False,
        "created_at": now,
        "updated_at": now,
    })


def csrf_headers(client):
    token = client.cookies.get("csrftoken")
    return {"X-CSRF-Token": token} if token else {}


def main():
    reset_local_database()
    client = httpx.Client(base_url=BASE, timeout=30)

    # 1. Health
    check("health endpoint", client.get("/api/health").json()["status"] == "ok")

    # 2. Admin login (exempt from CSRF) drops session + csrftoken cookies
    res = client.post("/api/auth/login", json={
        "username": "saniya", "password": "SaniyaAdmin-2026!local"})
    check("admin login", res.status_code == 200 and res.json()["role"] == "admin")
    check("csrf token issued", bool(client.cookies.get("csrftoken")))

    # 3. Mutating request WITHOUT the CSRF header must be rejected
    res = client.post("/api/admin/users", json={"display_name": "Blocked"})
    check("csrf enforced on mutating routes", res.status_code == 403)

    # 4. Friend accounts (single + bulk), credentials returned once
    hdr = csrf_headers(client)
    creds = []
    for name in ("Meera", "Riya"):
        res = client.post("/api/admin/users", json={"display_name": name}, headers=hdr)
        check(f"create account for {name}", res.status_code == 201)
        creds.append(res.json())
    res = client.post("/api/admin/users/bulk",
                      json={"friends": ["Aarav", "Zoya", "Aarav"]}, headers=hdr)
    check("bulk import dedupes", res.status_code == 201
          and [c["display_name"] for c in res.json()] == ["Aarav", "Zoya"])

    meera = creds[0]

    # 5. Letter draft -> schedule a REAL release a few seconds out
    res = client.post("/api/admin/letters", json={
        "recipient_id": meera["user_id"],
        "title": "For Meera, with love",
        "content": "<p>Dear Meera, this year was softer because of you.</p>",
        "attachments": [],
    }, headers=hdr)
    check("letter draft created", res.status_code == 201)
    letter_id = res.json()["letter_id"]

    # Recipient logs in and must see a sealed letter, no content
    meera_client = httpx.Client(base_url=BASE, timeout=30)
    meera_client.post("/api/auth/login", json={
        "username": meera["username"], "password": meera["temp_password"]})
    body = meera_client.get("/api/recipient/letter").json()
    check("letter sealed before release", body["status"] in ("draft", "scheduled")
          and body["content"] is None and body["attachments"] == [])

    run_at = datetime.now(timezone.utc) + timedelta(seconds=6)
    res = client.post(f"/api/admin/letters/{letter_id}/schedule",
                      json={"scheduled_at": run_at.isoformat()}, headers=hdr)
    check("letter scheduled", res.status_code == 200
          and res.json()["status"] == "scheduled")

    # 6. Wait for the live APScheduler job to fire, then verify release
    released = False
    for _ in range(40):
        time.sleep(1)
        body = meera_client.get("/api/recipient/letter").json()
        if body.get("is_released"):
            released = True
            break
    check("scheduler auto-released the letter", released)

    # 7. Recipient interactions: open, reaction, favourite, PDF
    hdr_m = csrf_headers(meera_client)
    check("open recorded", meera_client.post(
        "/api/recipient/letter/open", headers=hdr_m).status_code == 200)
    check("reaction saved", meera_client.post(
        "/api/recipient/letter/reaction", json={"reaction": "\u2764\ufe0f"},
        headers=hdr_m).status_code == 200)
    check("favourited", meera_client.post(
        "/api/recipient/letter/favourite", headers=hdr_m).json()["is_favourite"] is True)
    pdf = meera_client.get("/api/recipient/letter/pdf")
    check("pdf downloads", pdf.status_code == 200
          and pdf.content[:5] == b"%PDF-")

    # 8. Messaging both directions
    check("friend -> saniya", meera_client.post(
        "/api/messages", json={"content": "I read it twice ♡"}, headers=hdr_m).status_code == 200)
    check("saniya -> friend", client.post(
        "/api/messages", params={"recipient_id": meera["user_id"]},
        json={"content": "so glad it reached you"}, headers=hdr).status_code == 200)
    history = meera_client.get("/api/messages").json()
    check("thread visible to friend", len(history["messages"]) == 2)

    # 9. Time capsule: seal, confirm locked, verify admin blindness
    caps_hdr = hdr_m
    check("capsule draft saved", meera_client.post(
        "/api/capsule", json={"title": "Dear 2028 me", "content": "keep going"},
        headers=caps_hdr).status_code == 200)
    check("capsule sealed", meera_client.post(
        "/api/capsule/seal", json={"password": meera["temp_password"]},
        headers=caps_hdr).status_code == 200)
    check("capsule locked until 2028", meera_client.post(
        "/api/capsule/open", json={"password": meera["temp_password"]},
        headers=caps_hdr).status_code == 403)
    for path in ("/api/capsule", "/api/capsule/status", "/api/capsule/seal", "/api/capsule/open"):
        probe = {"GET": client.get, "POST": client.post}
        code_get = client.get(path).status_code
        code_post = client.post(path, json={}, headers=hdr).status_code
        check(f"admin blocked from {path}", code_get in (403, 405) or code_post in (403, 405))

    # 10. Reading statistics surface everything the admin needs
    stats = client.get(f"/api/admin/letters/{letter_id}/stats").json()
    check("reading stats", stats["read_count"] >= 1
          and stats["reaction"] == "\u2764\ufe0f" and stats["is_favourite"] is True)

    overview = client.get("/api/admin/overview").json()
    check("overview counts", overview["total_friends"] == 4
          and overview["released"] == 1 and overview["unread_messages"] >= 0)

    print(f"\nSMOKE PASS — {len(passed)} checks green")


if __name__ == "__main__":
    main()
