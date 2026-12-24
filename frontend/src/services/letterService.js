import api from './api.js'

export default {
  async getMyLetter() {
    const { data } = await api.get('/api/recipient/letter')
    return data
  },
  async recordOpen() {
    await api.post('/api/recipient/letter/open')
  },
  async toggleFavourite() {
    const { data } = await api.post('/api/recipient/letter/favourite')
    return data
  },
  async setReaction(reaction) {
    const { data } = await api.post('/api/recipient/letter/reaction', { reaction })
    return data
  },
  async downloadPdf() {
    const res = await api.get('/api/recipient/letter/pdf', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'a-little-something.pdf'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  },
}
