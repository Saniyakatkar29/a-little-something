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
  async seal(password) {
    const { data } = await api.post('/api/capsule/seal', { password })
    return data
  },
  async open(password) {
    const { data } = await api.post('/api/capsule/open', { password })
    return data
  },
  async getUploadSignature() {
    const { data } = await api.post('/api/capsule/upload', {})
    return data
  },
}
