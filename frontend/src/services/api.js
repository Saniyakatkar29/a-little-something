import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  withCredentials: true,
})

// Echo the backend's double-submit CSRF cookie on every mutating request.
api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (['post', 'patch', 'put', 'delete'].includes(method)) {
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)
    if (match) config.headers['X-CSRF-Token'] = decodeURIComponent(match[1])
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
)

export function errorMessage(err) {
  const detail = err?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length) return String(detail[0]?.msg || 'Invalid input')
  return 'Something went wrong. Please try again.'
}

export default api
