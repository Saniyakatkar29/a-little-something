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


def generate_upload_signature(folder: str, public_id_prefix: str, resource_type: str = "image") -> dict:
    """
    Generate a signed upload token for the frontend to upload directly to Cloudinary.
    Supports both image and video resource types.
    """
    configure_cloudinary()
    settings = get_settings()
    timestamp = int(time.time())

    params = {
        "folder": folder,
        "timestamp": timestamp,
        "resource_type": resource_type,
    }
    signature = cloudinary.utils.api_sign_request(params, settings.cloudinary_api_secret)
    return {
        "api_key": settings.cloudinary_api_key,
        "cloud_name": settings.cloudinary_cloud_name,
        "timestamp": timestamp,
        "signature": signature,
        "folder": folder,
        "resource_type": resource_type,
    }
