import api from './api.js'

export default {
  async getMyLetters() {
    const { data } = await api.get('/api/recipient/letters')
    return data
  },
  async getLettersToSaniya() {
    const { data } = await api.get('/api/recipient/letters/to-saniya')
    return data
  },
  async getMyLetter() {
    const { data } = await api.get('/api/recipient/letter')
    return data
  },
  async recordOpen(letterId) {
    if (letterId) await api.post(`/api/recipient/letters/${letterId}/open`)
    else await api.post('/api/recipient/letter/open')
  },
  async toggleFavourite(letterId) {
    if (letterId) {
      const { data } = await api.post(`/api/recipient/letters/${letterId}/favourite`)
      return data
    }
    const { data } = await api.post('/api/recipient/letter/favourite')
    return data
  },
  async setReaction(reaction, letterId) {
    if (letterId) {
      const { data } = await api.post(`/api/recipient/letters/${letterId}/reaction`, { reaction })
      return data
    }
    const { data } = await api.post('/api/recipient/letter/reaction', { reaction })
    return data
  },
  async downloadPdf(letterId) {
    const url = letterId ? `/api/recipient/letters/${letterId}/pdf` : '/api/recipient/letter/pdf'
    const res = await api.get(url, { responseType: 'blob' })
    const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = 'a-little-something.pdf'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(blobUrl)
  },
}
