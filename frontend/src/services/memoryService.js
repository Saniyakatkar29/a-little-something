import api from './api.js'

export default {
  async listMemories() {
    const { data } = await api.get('/api/memories')
    return data
  },
  async addMemory(payload) {
    const { data } = await api.post('/api/memories', payload)
    return data
  },
  async deleteMemory(id) {
    await api.delete(`/api/memories/${id}`)
  },
  async getUploadSignature() {
    const { data } = await api.post('/api/memories/upload', {})
    return data
  },
}
