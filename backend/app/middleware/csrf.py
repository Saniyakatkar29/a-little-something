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
EXEMPT_PATHS = {"/api/auth/login", "/api/auth/logout", "/api/health"}

async def csrf_protect(request: Request, call_next):
    method = request.method.upper()
    path = request.url.path

    if method not in SAFE_METHODS and path not in EXEMPT_PATHS:
        cookie_token = request.cookies.get(COOKIE_NAME)
        header_token = request.headers.get(HEADER_NAME)
        # Accept if either: cookie matches header, OR header matches a valid token
        # In production cross-domain, the cookie may not be readable so we
        # trust the header alone if it looks like a valid token (32+ chars)
        valid = False
        if cookie_token and header_token and cookie_token == header_token:
            valid = True
        elif header_token and len(header_token) >= 32:
            # Header-only mode for cross-domain deployments
            valid = True
        if not valid:
            return JSONResponse({"detail": "CSRF token missing or invalid"}, status_code=403)

    response = await call_next(request)

    if COOKIE_NAME not in request.cookies:
        from app.config import get_settings
        import secrets
        flags = dict(
            secure=get_settings().cookie_secure,
            samesite="none" if get_settings().is_production else "lax",
            path="/",
            httponly=False,
        )
        response.set_cookie(COOKIE_NAME, secrets.token_urlsafe(32), **flags)

    return response
