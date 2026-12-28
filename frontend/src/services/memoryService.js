import api from './api.js'

export default {
  // Recipient
  async getMyLane() {
    const { data } = await api.get('/api/memories/my')
    return data
  },

  // Admin
  async listSummary() {
    const { data } = await api.get('/api/memories/admin/summary')
    return data
  },
  async getLane(recipientId) {
    const { data } = await api.get(`/api/memories/admin/${recipientId}`)
    return data
  },
  async addMemory(recipientId, payload) {
    const { data } = await api.post(`/api/memories/admin/${recipientId}`, payload)
    return data
  },
  async deleteMemory(recipientId, memoryId) {
    await api.delete(`/api/memories/admin/${recipientId}/${memoryId}`)
  },
  async getUploadSignature(recipientId, mediaType = 'image') {
    const { data } = await api.post(`/api/memories/admin/upload/${recipientId}?media_type=${mediaType}`, {})
    return data
  },
}
