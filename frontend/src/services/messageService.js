import api from './api.js'

export default {
  async getMyConversation() {
    const { data } = await api.get('/api/messages')
    return data
  },
  async getAdminConversation(recipientId) {
    const { data } = await api.get('/api/messages', { params: { recipient_id: recipientId } })
    return data
  },
  async send(content) {
    const { data } = await api.post('/api/messages', { content })
    return data
  },
  async sendAdmin(content, recipientId) {
    const { data } = await api.post('/api/messages', { content }, { params: { recipient_id: recipientId } })
    return data
  },
  async markRead(messageId) {
    await api.patch(`/api/messages/${messageId}/read`)
  },
}
