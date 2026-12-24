"""
Pytest fixtures: an in-process FastAPI test client backed by mongomock,
so the suite runs without a live MongoDB.

- app.database collections resolve to a mongomock database.
- APScheduler is neutralised (schedule_letter_job becomes a no-op recorder).
"""

import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ.setdefault("JWT_SECRET", "test_secret_test_secret_test_secret_1234")
os.environ.setdefault("ADMIN_USERNAME", "saniya")
os.environ.setdefault("ADMIN_PASSWORD", "admin-password-1")
os.environ.setdefault("FRONTEND_URL", "http://localhost:5173")
os.environ.setdefault("ENVIRONMENT", "test")

import mongomock
import pytest

from app import database as db_module
from app.services import scheduler_service
from app.middleware.rate_limit import limiter
from app.utils.security import hash_password

# The suite logs in dozens of times from a single client IP; the production
# login rate limit is exercised implicitly and would only mask real failures.
limiter.enabled = False


@pytest.fixture()
def mock_db(monkeypatch):
    client = mongomock.MongoClient()
    db = client["a_little_something_test"]
    monkeypatch.setattr(db_module, "_db", db)
    monkeypatch.setattr(db_module, "_client", client)
    yield db


@pytest.fixture()
def scheduled_letters(monkeypatch):
    """Record scheduler job registrations instead of talking to APScheduler/Mongo."""
    recorded = []
    monkeypatch.setattr(
        scheduler_service, "schedule_letter_job",
        lambda letter_id, run_at: recorded.append((letter_id, run_at)),
    )
    monkeypatch.setattr(scheduler_service, "cancel_letter_job", lambda letter_id: None)
    return recorded


@pytest.fixture()
def seed_admin(mock_db):
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    doc = {
        "display_name": "Saniya",
        "username": "saniya",
        "password_hash": hash_password("admin-password-1"),
        "role": "admin",
        "is_active": True,
        "must_change_password": False,
        "created_at": now,
        "updated_at": now,
    }
    result = mock_db["users"].insert_one(doc)
    return str(result.inserted_id)


@pytest.fixture()
def seed_recipient(mock_db):
    def _seed(name="Meera", password="friend-password-1"):
        from datetime import datetime, timezone
        now = datetime.now(timezone.utc)
        doc = {
            "display_name": name,
            "username": name.lower(),
            "password_hash": hash_password(password),
            "role": "recipient",
            "is_active": True,
            "must_change_password": False,
            "created_at": now,
            "updated_at": now,
        }
        result = mock_db["users"].insert_one(doc)
        return str(result.inserted_id)

    return _seed


@pytest.fixture()
def client(mock_db):
    from fastapi.testclient import TestClient
    from app.main import app
    # Instantiate without entering the lifespan context: startup hooks
    # (index creation, APScheduler) are unnecessary for these tests.
    return CsrfEchoClient(TestClient(app))


class CsrfEchoClient:
    """TestClient wrapper that echoes the double-submit cookie as a header,
    mirroring what the axios layer does in the browser."""

    def __init__(self, inner):
        self._inner = inner

    def _token(self):
        try:
            return self._inner.cookies.get("csrftoken")
        except Exception:
            return None

    def _with_csrf(self, kwargs):
        token = self._token()
        headers = dict(kwargs.get("headers") or {})
        if token:
            headers.setdefault("X-CSRF-Token", token)
        kwargs["headers"] = headers
        return kwargs

    def post(self, *args, **kwargs):
        return self._inner.post(*args, **self._with_csrf(kwargs))

    def patch(self, *args, **kwargs):
        return self._inner.patch(*args, **self._with_csrf(kwargs))

    def put(self, *args, **kwargs):
        return self._inner.put(*args, **self._with_csrf(kwargs))

    def delete(self, *args, **kwargs):
        return self._inner.delete(*args, **self._with_csrf(kwargs))

    def __getattr__(self, name):
        return getattr(self._inner, name)


@pytest.fixture()
def admin_client(client, seed_admin):
    response = client.post("/api/auth/login", json={"username": "saniya", "password": "admin-password-1"})
    assert response.status_code == 200
    return client


@pytest.fixture()
def recipient_client(client, seed_admin, seed_recipient):
    seed_recipient("Meera", "friend-password-1")
    response = client.post("/api/auth/login", json={"username": "meera", "password": "friend-password-1"})
    assert response.status_code == 200
    return client


def create_letter_for(client, recipient_id, title="For You", content="<p>Dear friend, you matter.</p>"):
    response = client.post(
        "/api/admin/letters",
        json={"recipient_id": recipient_id, "title": title, "content": content, "attachments": []},
    )
    assert response.status_code == 201, response.text
    return response.json()
