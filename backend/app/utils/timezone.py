from datetime import datetime, timezone
import pytz

IST = pytz.timezone("Asia/Kolkata")

# Key project timestamps (stored as UTC)
LETTER_RELEASE_UTC = datetime(2026, 12, 30, 18, 30, 0, tzinfo=timezone.utc)   # 31 Dec 2026 00:00 IST
CAPSULE_UNLOCK_UTC = datetime(2027, 12, 31, 18, 30, 0, tzinfo=timezone.utc)   # 01 Jan 2028 00:00 IST


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def to_ist(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST)


def from_ist(dt: datetime) -> datetime:
    """Convert a naive or IST datetime to UTC."""
    if dt.tzinfo is None:
        dt = IST.localize(dt)
    return dt.astimezone(timezone.utc)


def is_letter_released() -> bool:
    return now_utc() >= LETTER_RELEASE_UTC


def is_capsule_unlocked() -> bool:
    return now_utc() >= CAPSULE_UNLOCK_UTC
