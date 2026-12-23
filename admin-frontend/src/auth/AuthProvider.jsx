import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  clearInMemoryAuth,
  fetchCurrentUser,
  loginAdmin,
  logoutAdmin,
  refreshSession,
  setUnauthorizedHandler,
} from '../../services/api.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [welcomeUser, setWelcomeUser] = useState(null)
  const [isInitializing, setIsInitializing] = useState(true)

  const handleUnauthorized = useCallback(() => {
    clearInMemoryAuth()
    setWelcomeUser(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized)
    return () => setUnauthorizedHandler(null)
  }, [handleUnauthorized])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function bootstrapSession() {
      try {
        const data = await fetchCurrentUser({ signal: controller.signal })
        if (active && data?.user) {
          setUser(data.user)
        }
      } catch {
        // Attempt silent refresh using HTTP-only refresh cookie
        try {
          if (controller.signal.aborted) return
          const refreshed = await refreshSession()
          if (active && refreshed?.user) {
            setUser(refreshed.user)
          }
        } catch {
          if (active) {
            clearInMemoryAuth()
            setUser(null)
          }
        }
      } finally {
        if (active) {
          setIsInitializing(false)
        }
      }
    }

    bootstrapSession()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const data = await loginAdmin({ email, password })
    setUser(data.user)
    setWelcomeUser(data.user)
    return data.user
  }, [])

  const dismissWelcome = useCallback(() => {
    setWelcomeUser(null)
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutAdmin()
    } catch {
      // Ignore network errors on logout and clear local session state
    } finally {
      clearInMemoryAuth()
      setWelcomeUser(null)
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      welcomeUser,
      dismissWelcome,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isSupervisor: user?.role === 'supervisor',
      isInitializing,
      login,
      logout,
      setUser,
    }),
    [user, welcomeUser, dismissWelcome, isInitializing, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
