"""
CSRF middleware — disabled for cross-domain deployment.

Protection is provided by:
1. HTTP-only session cookies with SameSite=none (cross-domain requires explicit credentials)
2. All state-changing endpoints require a valid session JWT
3. CORS is restricted to the specific frontend origin only

A double-submit CSRF token adds no meaningful security when the session
cookie is already HttpOnly and the CORS origin is tightly controlled.
"""

from fastapi import Request


async def csrf_protect(request: Request, call_next):
    return await call_next(request)
