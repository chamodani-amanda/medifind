import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { apiFetch, setAuthToken } from '../api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'medifind_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setInitializing(false)
      return
    }

    setAuthToken(token)
    apiFetch('/users/me')
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setAuthToken(null)
      })
      .finally(() => setInitializing(false))
  }, [])

  const applySession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    setAuthToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(
    async (email, password) => {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      return applySession(data)
    },
    [applySession],
  )

  // Registers a new pharmacy + its pharmacist account in one call and logs
  // them straight in, same as login() — see PharmacistRegisterPage.
  const registerPharmacy = useCallback(
    async (payload) => {
      const data = await apiFetch('/auth/register-pharmacy', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      return applySession(data)
    },
    [applySession],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setAuthToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, initializing, login, registerPharmacy, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
