"""
Quick end-to-end verification that the backend is talking to Atlas.
Run while uvicorn is up: python scripts/atlas_verify.py
"""

import httpx, sys

BASE = "http://127.0.0.1:8000"
ADMIN_PASS = "SaniyaAdmin-2026!local"

ok = []

def check(label, cond, detail=""):
    if not cond:
        print(f"FAIL  {label}  {detail}")
        sys.exit(1)
    ok.append(label)
    print(f"ok    {label}")

client = httpx.Client(base_url=BASE, timeout=20)

# 1. Health
r = client.get("/api/health")
check("health endpoint", r.json().get("status") == "ok")

# 2. Admin login against real Atlas
r = client.post("/api/auth/login", json={"username": "saniya", "password": ADMIN_PASS})
check("admin login", r.status_code == 200, r.text)
me = r.json()
check("admin role confirmed", me["role"] == "admin")
check("session cookie set", "session" in r.cookies)

# 3. CSRF token issued
token = client.cookies.get("csrftoken")
check("csrf token issued", bool(token))
hdr = {"X-CSRF-Token": token}

# 4. /me
r = client.get("/api/auth/me")
check("/me returns admin identity", r.json()["role"] == "admin")

# 5. Create a friend (written to Atlas)
r = client.post("/api/admin/users", json={"display_name": "Meera"}, headers=hdr)
check("friend account created in Atlas", r.status_code == 201, r.text)
friend = r.json()
print(f"      username={friend['username']}  temp_password={friend['temp_password']}")

# 6. Friend visible in list
r = client.get("/api/admin/users")
names = [u["display_name"] for u in r.json()]
check("friend visible in Atlas users list", "Meera" in names)
print(f"      total friends in Atlas: {len(r.json())}")

# 7. Overview counts live Atlas data
r = client.get("/api/admin/overview")
o = r.json()
check("overview reflects Atlas data", o["total_friends"] >= 1)
print(f"      friends={o['total_friends']}  drafts={o['drafts']}  released={o['released']}")

# 8. Friend login works
fc = httpx.Client(base_url=BASE, timeout=20)
r = fc.post("/api/auth/login", json={
    "username": friend["username"],
    "password": friend["temp_password"],
})
check("friend login succeeds", r.status_code == 200, r.text)
print(f"      must_change_password={r.json()['must_change_password']}")

print(f"\nALL {len(ok)} CHECKS PASSED — backend talking to Atlas end to end")
