"""Test the full signed upload flow end to end against the live server."""
import httpx, base64, os

BASE = "https://a-little-something-xpsm.onrender.com"

# 1. Login as admin
r = httpx.post(f"{BASE}/api/auth/login",
    json={"username": "saniya", "password": "SaniyaAdmin-2026!local"}, timeout=30)
print("Login:", r.status_code)
session = r.cookies.get("session")
csrf = r.json().get("csrf_token", "")

# 2. Get upload signature
sig_r = httpx.post(f"{BASE}/api/admin/upload",
    cookies={"session": session},
    headers={"X-CSRF-Token": csrf},
    json={}, timeout=30)
print("Signature status:", sig_r.status_code)
sig = sig_r.json()
print("Signature response:", sig)

# 3. Upload a tiny test image directly to Cloudinary
tiny_png = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)
with open("D:/kiro-temp/test_1px.png", "wb") as f:
    f.write(tiny_png)

import requests
files = {"file": ("test.png", open("D:/kiro-temp/test_1px.png", "rb"), "image/png")}
data = {
    "api_key": sig["api_key"],
    "timestamp": str(sig["timestamp"]),
    "signature": sig["signature"],
    "folder": sig["folder"],
}
print("\nUploading to Cloudinary with params:", data)
upload_url = f"https://api.cloudinary.com/v1_1/{sig['cloud_name']}/image/upload"
print("Upload URL:", upload_url)
cr = requests.post(upload_url, files=files, data=data)
print("Cloudinary status:", cr.status_code)
print("Cloudinary response:", cr.text[:500])
