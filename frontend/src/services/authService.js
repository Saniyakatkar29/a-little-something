import api from './api.js'

export default {
  async login(username, password) {
    const { data } = await api.post('/api/auth/login', { username, password })
    return data
  },
  async logout() {
    await api.post('/api/auth/logout')
  },
  async forgotPassword(identifier) {
    const { data } = await api.post('/api/auth/forgot-password', { identifier })
    return data
  },
  async me() {
    const { data } = await api.get('/api/auth/me')
    return data
  },
  async changePassword(current_password, new_password) {
    await api.post('/api/auth/change-password', { current_password, new_password })
  },
}
