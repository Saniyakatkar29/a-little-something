from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database import create_indexes
from app.middleware.rate_limit import limiter
from app.middleware.csrf import csrf_protect
from app.routes import auth, admin_users, admin_letters, recipient_letters, messages, time_capsules, memories


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        create_indexes()
    except Exception as e:
        print(f"[startup] DB index creation skipped: {e}")
    try:
        from app.services.scheduler_service import start_scheduler
        start_scheduler()
    except Exception as e:
        print(f"[startup] Scheduler skipped: {e}")
    yield
    # Shutdown
    try:
        from app.services.scheduler_service import shutdown_scheduler
        shutdown_scheduler()
    except Exception:
        pass


app = FastAPI(
    title="A Little Something",
    description="A private scrapbook, year-end letter and time capsule platform.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs" if get_settings().environment != "production" else None,
    redoc_url=None,
)

# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CSRF
app.middleware("http")(csrf_protect)

# CORS
settings = get_settings()
origins = [settings.frontend_url]
# Also allow the vercel preview URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(admin_users.router)
app.include_router(admin_letters.router)
app.include_router(recipient_letters.router)
app.include_router(messages.router)
app.include_router(time_capsules.router)
app.include_router(memories.router)


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "A Little Something"}
