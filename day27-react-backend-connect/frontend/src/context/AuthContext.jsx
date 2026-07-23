// ══════════════════════════════════════
// Auth Context — global auth state
// ══════════════════════════════════════

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/posts'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser   ] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null') }
    catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError  ] = useState(null)

  const isAuthenticated = !!user

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    authApi.me()
      .then(data => setUser(data.user))
      .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user') })
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true); setError(null)
    try {
      const data = await authApi.login({ email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user',  JSON.stringify(data.user))
      setUser(data.user)
      return { success:true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      setError(msg)
      return { success:false, message:msg }
    } finally { setLoading(false) }
  }, [])

  const register = useCallback(async (name, email, password) => {
    setLoading(true); setError(null)
    try {
      const data = await authApi.register({ name, email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user',  JSON.stringify(data.user))
      setUser(data.user)
      return { success:true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      setError(msg)
      return { success:false, message:msg }
    } finally { setLoading(false) }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, error, login, register, logout, setError }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}