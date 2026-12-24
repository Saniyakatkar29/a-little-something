"""
Double-submit-cookie CSRF protection.

The backend issues a readable `csrftoken` cookie on every response that lacks
one. Every state-changing request (POST/PATCH/PUT/DELETE) other than login
must echo that token in the `X-CSRF-Token` header; mismatches are rejected.

Safe methods and the login endpoint are exempt. Combined with SameSite
cookies, this closes cross-site request forgery without storing tokens in
localStorage.
"""

import secrets
from fastapi import Request
from fastapi.responses import JSONResponse

COOKIE_NAME = "csrftoken"
HEADER_NAME = "X-CSRF-Token"
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
EXEMPT_PATHS = {"/api/auth/login"}

def _cookie_flags(settings):
    return dict(
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
        httponly=False,  # the SPA must read this token to echo it back
    )


async def csrf_protect(request: Request, call_next):
    method = request.method.upper()
    path = request.url.path

    if method not in SAFE_METHODS and path not in EXEMPT_PATHS:
        cookie_token = request.cookies.get(COOKIE_NAME)
        header_token = request.headers.get(HEADER_NAME)
        if not cookie_token or not header_token or cookie_token != header_token:
            return JSONResponse({"detail": "CSRF token missing or invalid"}, status_code=403)

    response = await call_next(request)

    if COOKIE_NAME not in request.cookies:
        from app.config import get_settings
        response.set_cookie(COOKIE_NAME, secrets.token_urlsafe(32), **_cookie_flags(get_settings()))

    return response
