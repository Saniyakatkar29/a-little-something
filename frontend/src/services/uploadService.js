import api from './api.js'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

/**
 * Upload an image via a backend-signed Cloudinary payload.
 * `signatureEndpoint` is one of "/api/admin/upload" or "/api/capsule/upload".
 * Returns the hosted image URL on success; throws a readable Error otherwise.
 */
export async function uploadImage(file, signatureEndpoint) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, GIF or WebP photographs are allowed.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Each photograph must be smaller than 5 MB.')
  }

  const { data: sig } = await api.post(signatureEndpoint, {})
  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.api_key)
  form.append('timestamp', String(sig.timestamp))
  form.append('signature', sig.signature)
  form.append('folder', sig.folder)
  // Do NOT add extra params — signature is computed from folder + timestamp only

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloud_name}/image/upload`,
    { method: 'POST', body: form },
  )
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    console.error('Cloudinary error:', errBody)
    throw new Error(errBody?.error?.message || 'The photograph could not be uploaded. Please try again.')
  }
  const body = await res.json()
  return body.secure_url
}
