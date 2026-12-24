"""
Seed the admin account from environment variables.
Run once: python scripts/seed_admin.py

Safe to run multiple times — will not duplicate the admin.
"""

import sys
import os
from pathlib import Path

# Add backend root to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from dotenv import load_dotenv
load_dotenv()

from datetime import datetime, timezone
from app.config import get_settings
from app.database import get_db, create_indexes
from app.utils.security import hash_password


def seed():
    settings = get_settings()
    db = get_db()
    create_indexes()

    existing = db["users"].find_one({"role": "admin"})
    if existing:
        print(f"Admin already exists: {existing['username']}")
        return

    now = datetime.now(timezone.utc)
    doc = {
        "display_name": "Saniya",
        "username": settings.admin_username,
        "password_hash": hash_password(settings.admin_password),
        "role": "admin",
        "is_active": True,
        "must_change_password": False,
        "created_at": now,
        "updated_at": now,
    }
    db["users"].insert_one(doc)
    print(f"Admin account created: {settings.admin_username}")


if __name__ == "__main__":
    seed()
