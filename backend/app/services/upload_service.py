import cloudinary
import cloudinary.utils
import time
from app.config import get_settings

MAX_FILE_SIZE_MB = 5


def configure_cloudinary() -> None:
    settings = get_settings()
    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )


def generate_upload_signature(folder: str, public_id_prefix: str) -> dict:
    """
    Generate a signed upload token for the frontend to upload directly to Cloudinary.
    Only sign params that the frontend will actually send — any mismatch causes signature failure.
    """
    configure_cloudinary()
    settings = get_settings()
    timestamp = int(time.time())

    # These are the ONLY params the frontend will send alongside the file.
    # The signature must match exactly these params — nothing more, nothing less.
    params = {
        "folder": folder,
        "timestamp": timestamp,
    }
    signature = cloudinary.utils.api_sign_request(params, settings.cloudinary_api_secret)
    return {
        "api_key": settings.cloudinary_api_key,
        "cloud_name": settings.cloudinary_cloud_name,
        "timestamp": timestamp,
        "signature": signature,
        "folder": folder,
    }
