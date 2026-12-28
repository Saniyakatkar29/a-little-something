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
    Generate a signed upload token for the frontend.

    IMPORTANT: Only sign the params that the frontend will send in the form body.
    resource_type goes in the URL path, NOT in the form — so do NOT sign it.
    Params signed: folder + timestamp (must match exactly what the frontend sends).
    """
    configure_cloudinary()
    settings = get_settings()
    timestamp = int(time.time())

    # Only these two go in the form AND in the signature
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
        "resource_type": resource_type,  # returned so frontend knows URL path, NOT signed
    }
