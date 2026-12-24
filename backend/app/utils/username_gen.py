import re
import secrets
import string
from app import database as db


def _slugify(name: str) -> str:
    """Convert display name to a lowercase alphanumeric slug."""
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9]", "", slug)
    return slug or "friend"


def generate_username(display_name: str) -> str:
    """Generate a unique username from a display name."""
    base = _slugify(display_name)[:12]
    for _ in range(20):
        suffix = secrets.randbelow(9000) + 1000  # 4-digit number
        candidate = f"{base}{suffix}"
        if db.users().find_one({"username": candidate}) is None:
            return candidate
    # Fallback: pure random
    rand = "".join(secrets.choice(string.ascii_lowercase) for _ in range(8))
    return rand


def generate_temp_password(length: int = 14) -> str:
    """Generate a secure temporary password."""
    specials = "!@#$%^&*"
    alphabet = string.ascii_letters + string.digits + specials
    while True:
        pwd = "".join(secrets.choice(alphabet) for _ in range(length))
        has_upper = any(c.isupper() for c in pwd)
        has_lower = any(c.islower() for c in pwd)
        has_digit = any(c.isdigit() for c in pwd)
        has_symbol = any(c in specials for c in pwd)
        if has_upper and has_lower and has_digit and has_symbol:
            return pwd
