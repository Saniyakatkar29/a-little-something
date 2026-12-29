from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.collection import Collection
from pymongo.database import Database
from app.config import get_settings

_client: MongoClient | None = None
_db: Database | None = None


def get_client() -> MongoClient:
    global _client
    if _client is None:
        settings = get_settings()
        _client = MongoClient(settings.mongodb_uri)
    return _client


def get_db() -> Database:
    global _db
    if _db is None:
        settings = get_settings()
        _db = get_client()[settings.mongodb_db_name]
    return _db


# ─── Collection accessors ────────────────────────────────────────────────────

def users() -> Collection:
    return get_db()["users"]


def letters() -> Collection:
    return get_db()["letters"]


def messages() -> Collection:
    return get_db()["messages"]


def reactions() -> Collection:
    return get_db()["reactions"]


def reading_activity() -> Collection:
    return get_db()["reading_activity"]


def time_capsules() -> Collection:
    return get_db()["time_capsules"]


# ─── Index creation (call once at startup) ───────────────────────────────────

def create_indexes() -> None:
    db = get_db()

    db["users"].create_index("username", unique=True)
    db["users"].create_index("email", sparse=True)  # Allow null, but unique when set
    db["users"].create_index("role")

    db["letters"].create_index("recipient_id")
    db["letters"].create_index("status")
    db["letters"].create_index("scheduled_at")

    db["messages"].create_index(
        [("conversation_id", ASCENDING), ("created_at", ASCENDING)]
    )

    db["reactions"].create_index(
        [("letter_id", ASCENDING), ("user_id", ASCENDING)], unique=True
    )

    db["reading_activity"].create_index(
        [("letter_id", ASCENDING), ("user_id", ASCENDING)], unique=True
    )

    capsule_indexes = db["time_capsules"].index_information()
    user_id_index = capsule_indexes.get("user_id_1")
    if user_id_index and user_id_index.get("unique"):
        db["time_capsules"].drop_index("user_id_1")
    db["time_capsules"].create_index("user_id")
