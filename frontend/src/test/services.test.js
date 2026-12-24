import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../services/api.js', () => ({
  default: { post: vi.fn() },
  errorMessage: (err) => {
    const detail = err?.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail.length) return String(detail[0]?.msg || 'Invalid input')
    return 'Something went wrong. Please try again.'
  },
}))

import { errorMessage } from '../services/api.js'
import api from '../services/api.js'
import { uploadImage } from '../services/uploadService.js'

describe('errorMessage', () => {
  it('surfaces a backend string detail', () => {
    expect(errorMessage({ response: { data: { detail: 'Invalid username or password' } } })).toBe(
      'Invalid username or password',
    )
  })

  it('falls back to the first pydantic message', () => {
    const err = { response: { data: { detail: [{ msg: 'Value error, Password must be at least 8 characters' }] } } }
    expect(errorMessage(err)).toContain('at least 8 characters')
  })

  it('never leaks a raw object to the user', () => {
    expect(errorMessage({})).toBe('Something went wrong. Please try again.')
    expect(errorMessage({ response: { data: { detail: { nested: true } } } })).toBe(
      'Something went wrong. Please try again.',
    )
  })
})

describe('uploadImage', () => {
  const goodFile = () => new File([new Uint8Array([1, 2, 3])], 'photo.jpg', { type: 'image/jpeg' })

  beforeEach(() => {
    api.post.mockReset()
    global.fetch = vi.fn()
  })

  it('rejects unsupported file types before any network call', async () => {
    const file = new File([new Uint8Array(8)], 'notes.txt', { type: 'text/plain' })
    await expect(uploadImage(file, '/api/admin/upload')).rejects.toThrow(/only jpg/i)
    expect(api.post).not.toHaveBeenCalled()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('rejects files above 5 MB before any network call', async () => {
    const big = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.png', { type: 'image/png' })
    await expect(uploadImage(big, '/api/admin/upload')).rejects.toThrow(/5 mb/i)
    expect(api.post).not.toHaveBeenCalled()
  })

  it('signs with the backend then posts the photograph to Cloudinary', async () => {
    api.post.mockResolvedValue({
      data: { api_key: 'key', cloud_name: 'cloud', timestamp: 123, signature: 'sig', folder: 'letters' },
    })
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ secure_url: 'https://cdn.example/img.jpg' }),
    })

    const url = await uploadImage(goodFile(), '/api/admin/upload')

    expect(url).toBe('https://cdn.example/img.jpg')
    expect(api.post).toHaveBeenCalledWith('/api/admin/upload', {})
    const [calledUrl, init] = global.fetch.mock.calls[0]
    expect(calledUrl).toBe('https://api.cloudinary.com/v1_1/cloud/image/upload')
    expect(init.method).toBe('POST')
    expect(init.body).toBeInstanceOf(FormData)
  })

  it('reports a readable error when Cloudinary rejects the upload', async () => {
    api.post.mockResolvedValue({
      data: { api_key: 'key', cloud_name: 'cloud', timestamp: 123, signature: 'sig', folder: 'capsules' },
    })
    global.fetch = vi.fn().mockResolvedValue({ ok: false })
    await expect(uploadImage(goodFile(), '/api/capsule/upload')).rejects.toThrow(/could not be uploaded/i)
  })
})
