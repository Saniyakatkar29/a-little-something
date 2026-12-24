"""Test live login against the deployed backend."""
import httpx

BASE = "https://a-little-something-xpsm.onrender.com"

print("Testing backend...")
r = httpx.get(f"{BASE}/api/health", timeout=30)
print(f"Health: {r.status_code} {r.json()}")

print("\nTesting login...")
r = httpx.post(f"{BASE}/api/auth/login",
    json={"username": "saniya", "password": "SaniyaAdmin-2026!local"},
    timeout=30)
print(f"Status: {r.status_code}")
print(f"Response: {r.text}")
print(f"Cookies: {dict(r.cookies)}")
