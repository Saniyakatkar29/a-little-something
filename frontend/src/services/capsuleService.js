import api from './api.js'

export default {
  async getStatus() {
    const { data } = await api.get('/api/capsule/status')
    return data
  },
  async save(payload) {
    const { data } = await api.post('/api/capsule', payload)
    return data
  },
  async seal(password, capsuleType = 'self', capsuleId = null) {
    const { data } = await api.post('/api/capsule/seal', {
      password,
      capsule_type: capsuleType,
      capsule_id: capsuleId,
    })
    return data
  },
  async open(password, capsuleType = 'self', capsuleId = null) {
    const { data } = await api.post('/api/capsule/open', {
      password,
      capsule_type: capsuleType,
      capsule_id: capsuleId,
    })
    return data
  },
  async getUploadSignature() {
    const { data } = await api.post('/api/capsule/upload', {})
    return data
  },
  // Admin
  async listSaniyaLetters() {
    const { data } = await api.get('/api/capsule/admin/saniya-letters')
    return data
  },
  async adminOpenCapsule(capsuleId) {
    const { data } = await api.post(`/api/capsule/admin/saniya-letters/${capsuleId}/open`, {})
    return data
  },
}
