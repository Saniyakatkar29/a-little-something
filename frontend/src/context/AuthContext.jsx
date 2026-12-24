import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import authService from '../services/authService.js'
import { setCsrfToken } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authService
      .me()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (username, password) => {
    const u = await authService.login(username, password)
    // Store CSRF token from response body in memory
    if (u.csrf_token) {
      setCsrfToken(u.csrf_token)
    }
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    try { await authService.logout() } catch {}
    setCsrfToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const u = await authService.me()
      setUser(u)
    } catch {
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
