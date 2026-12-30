import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.DEV ? (import.meta.env.VITE_API_BASE_URL || '') : '',
  withCredentials: true,
})

// In-memory CSRF token — set after login, cleared on logout
let _csrfToken = null

export function setCsrfToken(token) {
  _csrfToken = token
}

function getCsrfToken() {
  // 1. Use in-memory token (most reliable for cross-domain)
  if (_csrfToken) return _csrfToken

  // 2. Fallback: try reading from cookie
  for (const cookie of document.cookie.split(';')) {
    const [name, ...rest] = cookie.trim().split('=')
    if (name.trim() === 'csrftoken') {
      return decodeURIComponent(rest.join('='))
    }
  }
  return null
}

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (['post', 'patch', 'put', 'delete'].includes(method)) {
    const token = getCsrfToken()
    if (token) {
      config.headers['X-CSRF-Token'] = token
    }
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
