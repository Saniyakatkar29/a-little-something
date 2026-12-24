"""
AES-256-GCM encryption for Time Capsule content.

Key derivation: PBKDF2-HMAC-SHA256(password, user_id, 310_000 iterations) -> 32 bytes
Encryption: AES-256-GCM with random 12-byte nonce
Storage format: base64(nonce + ciphertext + tag)

IMPORTANT: The derived key is never stored. If a user password is reset by the admin,
the capsule content becomes permanently unreadable. This is a known and intentional
trade-off that enforces admin-cannot-read privacy.
"""

import base64
import os
import hashlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

PBKDF2_ITERATIONS = 310_000


def _derive_key(password: str, user_id: str) -> bytes:
    salt = user_id.encode("utf-8")
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PBKDF2_ITERATIONS,
        dklen=32,
    )


def encrypt_capsule(plaintext: str, password: str, user_id: str) -> str:
    key = _derive_key(password, user_id)
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode("utf-8"), None)
    blob = nonce + ciphertext
    return base64.b64encode(blob).decode("utf-8")


def decrypt_capsule(encrypted_blob: str, password: str, user_id: str) -> str:
    key = _derive_key(password, user_id)
    aesgcm = AESGCM(key)
    blob = base64.b64decode(encrypted_blob.encode("utf-8"))
    nonce, ciphertext = blob[:12], blob[12:]
    plaintext = aesgcm.decrypt(nonce, ciphertext, None)
    return plaintext.decode("utf-8")
