/* eslint-disable react-refresh/only-export-components -- context + useAuth hook intentionally colocated */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ApiError, loginRequest, registerRequest, registerTrainerRequest, meRequest } from '../lib/api.js'

const TOKEN_KEY = 'afriosh_token'
const USER_KEY = 'afriosh_user'

const AuthContext = createContext(null)

function readStorage(persistent) {
  const storage = persistent ? localStorage : sessionStorage
  const token = storage.getItem(TOKEN_KEY)
  const userRaw = storage.getItem(USER_KEY)
  let user = null
  if (userRaw) {
    try {
      user = JSON.parse(userRaw)
    } catch {
      user = null
    }
  }
  return { token, user, storage }
}

function clearAllStorage() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

function findStoredSession() {
  const persistent = readStorage(true)
  if (persistent.token) return { ...persistent, persistent: true }
  const session = readStorage(false)
  if (session.token) return { ...session, persistent: false }
  return { token: null, user: null, storage: localStorage, persistent: true }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const persistSession = useCallback((nextToken, nextUser, rememberMe) => {
    clearAllStorage()
    const storage = rememberMe ? localStorage : sessionStorage
    storage.setItem(TOKEN_KEY, nextToken)
    storage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  // Swap in a fresh login pass (e.g. after a password change), keeping the
  // same "remember me" choice as the current one.
  const replaceToken = useCallback((nextToken) => {
    if (!nextToken) return
    const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage
    storage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
  }, [])

  const logout = useCallback(() => {
    clearAllStorage()
    setToken(null)
    setUser(null)
  }, [])

  const login = useCallback(
    async (email, password, rememberMe = false) => {
      const data = await loginRequest(email, password)
      persistSession(data.token, data.user, rememberMe)
      return data.user
    },
    [persistSession],
  )

  const register = useCallback(
    async (firstName, middleName, lastName, email, password, rememberMe = true) => {
      const data = await registerRequest(firstName, middleName, lastName, email, password)
      persistSession(data.token, data.user, rememberMe)
      return data.user
    },
    [persistSession],
  )

  const registerTrainer = useCallback(
    async (firstName, middleName, lastName, email, password, rememberMe = true) => {
      const data = await registerTrainerRequest(firstName, middleName, lastName, email, password)
      persistSession(data.token, data.user, rememberMe)
      return data.user
    },
    [persistSession],
  )

  // Re-reads the signed-in user from the server (e.g. a trainer whose account
  // was approved since they signed in) and keeps the stored copy in step.
  const refreshUser = useCallback(async () => {
    if (!token) return null
    const data = await meRequest(token)
    const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage
    storage.setItem(USER_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [token])

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const stored = findStoredSession()
      if (!stored.token) {
        if (!cancelled) setLoading(false)
        return
      }

      try {
        const data = await meRequest(stored.token)
        if (!cancelled) {
          setToken(stored.token)
          setUser(data.user)
          stored.storage.setItem(USER_KEY, JSON.stringify(data.user))
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError && err.status === 401) {
            clearAllStorage()
          }
          setToken(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    bootstrap()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      registerTrainer,
      refreshUser,
      logout,
      setUser,
      replaceToken,
    }),
    [user, token, loading, login, register, registerTrainer, refreshUser, logout, replaceToken],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
