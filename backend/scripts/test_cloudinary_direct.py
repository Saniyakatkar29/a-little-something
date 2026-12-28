"""Test Cloudinary signed upload directly — no server needed."""
import cloudinary, cloudinary.utils, cloudinary.uploader
import time, base64, os, sys

cloudinary.config(
    cloud_name='iapvifxk',
    api_key='992349835339633',
    api_secret='ZZdaPXAMuBIo_lpICTfL63H_7jM',
    secure=True
)

# Create a 1px test image
tiny = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)
with open("D:/kiro-temp/test_1px.png", "wb") as f:
    f.write(tiny)

# 1. Generate signature the SAME way the backend does
timestamp = int(time.time())
params = {"folder": "letters", "timestamp": timestamp}
signature = cloudinary.utils.api_sign_request(params, 'ZZdaPXAMuBIo_lpICTfL63H_7jM')
sys.stdout.write(f"Signature: {signature}\n")
sys.stdout.write(f"Params signed: {params}\n")

# 2. Upload using the SAME params the frontend sends
import httpx
with open("D:/kiro-temp/test_1px.png", "rb") as img:
    r = httpx.post(
        "https://api.cloudinary.com/v1_1/iapvifxk/image/upload",
        data={
            "api_key": "992349835339633",
            "timestamp": str(timestamp),
            "signature": signature,
            "folder": "letters",
        },
        files={"file": ("test.png", img, "image/png")},
        timeout=30,
    )

sys.stdout.write(f"Status: {r.status_code}\n")
sys.stdout.write(f"Response: {r.text[:400]}\n")
sys.stdout.flush()
