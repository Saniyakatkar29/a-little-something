import api from './api.js'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024   // 5 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024  // 50 MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/mov']

export async function uploadImage(file, signatureEndpoint) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, GIF or WebP photographs are allowed.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Each photograph must be smaller than 5 MB.')
  }
  return _upload(file, signatureEndpoint, 'image')
}

export async function uploadVideo(file, signatureEndpoint) {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    throw new Error('Only MP4, MOV or WebM videos are allowed.')
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error('Videos must be smaller than 50 MB.')
  }
  return _upload(file, signatureEndpoint, 'video')
}

async function _upload(file, signatureEndpoint, resourceType) {
  const { data: sig } = await api.post(signatureEndpoint, {})

  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.api_key)
  form.append('timestamp', String(sig.timestamp))
  form.append('signature', sig.signature)
  form.append('folder', sig.folder)
  form.append('resource_type', sig.resource_type || resourceType)

  const uploadUrl = `https://api.cloudinary.com/v1_1/${sig.cloud_name}/${resourceType}/upload`

  const res = await fetch(uploadUrl, { method: 'POST', body: form })
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    console.error('Cloudinary error:', errBody)
    throw new Error(errBody?.error?.message || 'Upload failed. Please try again.')
  }
  const body = await res.json()
  return { url: body.secure_url, resourceType, duration: body.duration || null }
}
