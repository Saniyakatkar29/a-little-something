import api from './api.js'

export default {
  // Overview
  async overview() {
    const { data } = await api.get('/api/admin/overview')
    return data
  },

  // Users
  async listUsers() {
    const { data } = await api.get('/api/admin/users')
    return data
  },
  async createUser(display_name) {
    const { data } = await api.post('/api/admin/users', { display_name })
    return data
  },
  async updateUser(user_id, patch) {
    const { data } = await api.patch(`/api/admin/users/${user_id}`, patch)
    return data
  },
  async deleteUser(user_id) {
    await api.delete(`/api/admin/users/${user_id}`)
  },
  async resetPassword(user_id) {
    const { data } = await api.post(`/api/admin/users/${user_id}/reset-password`)
    return data
  },
  async setActive(user_id, active) {
    const { data } = await api.post(`/api/admin/users/${user_id}/deactivate?active=${active}`)
    return data
  },
  async downloadCsv() {
    const res = await api.get('/api/admin/users/export-csv', { responseType: 'blob' })
    return res
  },
  async bulkImport(names) {
    const { data } = await api.post('/api/admin/users/bulk', { friends: names })
    return data
  },
  async getUploadSignature() {
    const { data } = await api.post('/api/admin/upload', {})
    return data
  },

  // Letters
  async listLetters(status) {
    const { data } = await api.get('/api/admin/letters', { params: status ? { status } : {} })
    return data
  },
  async getLetter(id) {
    const { data } = await api.get(`/api/admin/letters/${id}`)
    return data
  },
  async createLetter(payload) {
    const { data } = await api.post('/api/admin/letters', payload)
    return data
  },
  async updateLetter(id, payload) {
    const { data } = await api.patch(`/api/admin/letters/${id}`, payload)
    return data
  },
  async deleteLetter(id) {
    await api.delete(`/api/admin/letters/${id}`)
  },
  async scheduleLetter(id, scheduled_at) {
    const { data } = await api.post(`/api/admin/letters/${id}/schedule`, { scheduled_at })
    return data
  },
  async cancelLetter(id) {
    const { data } = await api.post(`/api/admin/letters/${id}/cancel`)
    return data
  },
  async releaseLetter(id) {
    const { data } = await api.post(`/api/admin/letters/${id}/release`)
    return data
  },
  async letterStats(id) {
    const { data } = await api.get(`/api/admin/letters/${id}/stats`)
    return data
  },
  async listLettersToSaniya() {
    const { data } = await api.get('/api/admin/letters/to-saniya')
    return data
  },

  // Conversations
  async listConversations() {
    const { data } = await api.get('/api/admin/conversations')
    return data
  },
}
