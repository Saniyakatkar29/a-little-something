"""
APScheduler with MongoDBJobStore for persistent scheduled letter releases.
Jobs survive server restarts. Missed jobs are caught on startup.
"""

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.jobstores.mongodb import MongoDBJobStore
from apscheduler.executors.pool import ThreadPoolExecutor
from datetime import datetime, timezone
from app.config import get_settings

_scheduler: BackgroundScheduler | None = None


def _get_scheduler() -> BackgroundScheduler:
    global _scheduler
    if _scheduler is None:
        settings = get_settings()
        from pymongo import MongoClient
        client = MongoClient(settings.mongodb_uri)
        jobstores = {
            "default": MongoDBJobStore(
                database=settings.mongodb_db_name,
                collection="apscheduler_jobs",
                client=client,
            )
        }
        executors = {"default": ThreadPoolExecutor(5)}
        _scheduler = BackgroundScheduler(jobstores=jobstores, executors=executors)
    return _scheduler


def release_letter_job(letter_id: str) -> None:
    """Called by APScheduler at scheduled_at time."""
    from app.services.letter_service import release_letter
    try:
        release_letter(letter_id)
    except Exception as e:
        print(f"[scheduler] Failed to release letter {letter_id}: {e}")


def schedule_letter_job(letter_id: str, run_at: datetime) -> None:
    scheduler = _get_scheduler()
    job_id = f"letter_release_{letter_id}"
    # Remove existing job if rescheduling
    if scheduler.get_job(job_id):
        scheduler.remove_job(job_id)
    scheduler.add_job(
        release_letter_job,
        trigger="date",
        run_date=run_at,
        args=[letter_id],
        id=job_id,
        replace_existing=True,
    )


def cancel_letter_job(letter_id: str) -> None:
    scheduler = _get_scheduler()
    job_id = f"letter_release_{letter_id}"
    if scheduler.get_job(job_id):
        scheduler.remove_job(job_id)


def recover_missed_jobs() -> None:
    """On startup, release any scheduled letters whose time has passed."""
    from app import database as db_module
    from app.services.letter_service import release_letter
    now = datetime.now(timezone.utc)
    missed = db_module.letters().find(
        {"status": "scheduled", "scheduled_at": {"$lte": now}}
    )
    for letter in missed:
        letter_id = str(letter["_id"])
        print(f"[scheduler] Recovering missed release for letter {letter_id}")
        try:
            release_letter(letter_id)
        except Exception as e:
            print(f"[scheduler] Recovery failed for {letter_id}: {e}")


def start_scheduler() -> None:
    scheduler = _get_scheduler()
    if not scheduler.running:
        scheduler.start()
    recover_missed_jobs()


def shutdown_scheduler() -> None:
    global _scheduler
    if _scheduler and _scheduler.running:
        _scheduler.shutdown(wait=False)
