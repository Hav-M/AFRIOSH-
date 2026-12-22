/* eslint-disable react-refresh/only-export-components -- context + useAuth hook intentionally colocated */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ApiError, loginRequest, registerRequest, registerTrainerRequest, meRequest } from '../lib/api.js'
import { PORTALS, isStrictPath, portalForPath, portalForRole, roleFitsPortal } from '../lib/authRoutes.js'

// Each area (learner, trainer, admin) keeps its own login in the browser, so
// signing in to one never replaces or reveals another. The learner keys are
// the original ones, so existing learner logins keep working.
const KEYS = {
  learner: { token: 'afriosh_token', user: 'afriosh_user' },
  trainer: { token: 'afriosh_trainer_token', user: 'afriosh_trainer_user' },
  admin: { token: 'afriosh_admin_token', user: 'afriosh_admin_user' },
}
const LAST_KEY = 'afriosh_last_portal' // most recent sign-in, shown on public pages

const AuthContext = createContext(null)

function readStored(portal) {
  for (const storage of [localStorage, sessionStorage]) {
    const token = storage.getItem(KEYS[portal].token)
    if (token) {
      let user
      try { user = JSON.parse(storage.getItem(KEYS[portal].user) || 'null') } catch { user = null }
      return { token, user, storage }
    }
  }
  return null
}

function clearStored(portal) {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(KEYS[portal].token)
    storage.removeItem(KEYS[portal].user)
  }
}

function writeStored(portal, token, user, storage) {
  clearStored(portal)
  storage.setItem(KEYS[portal].token, token)
  storage.setItem(KEYS[portal].user, JSON.stringify(user))
}

const storageOf = (portal) => (localStorage.getItem(KEYS[portal].token) ? localStorage : sessionStorage)

export function AuthProvider({ children }) {
  const { pathname } = useLocation()
  const [sessions, setSessions] = useState({ learner: null, trainer: null, admin: null })
  const [lastPortal, setLastPortal] = useState(() => localStorage.getItem(LAST_KEY) || 'learner')
  const [loading, setLoading] = useState(true)

  const setSession = useCallback((portal, session) => setSessions((s) => ({ ...s, [portal]: session })), [])

  const remember = useCallback((portal) => {
    localStorage.setItem(LAST_KEY, portal)
    setLastPortal(portal)
  }, [])

  // Check every stored login with the server once, at start-up.
  useEffect(() => {
    let cancelled = false
    async function bootstrap() {
      const found = {}
      for (const portal of PORTALS) {
        const stored = readStored(portal)
        if (!stored) continue
        try {
          const { user } = await meRequest(stored.token)
          // A login saved by the old single-login version may belong to
          // another area (e.g. an admin): move it to the right one.
          const right = roleFitsPortal(user.role, portal) ? portal : portalForRole(user.role)
          if (right !== portal) clearStored(portal)
          if (!found[right]) {
            writeStored(right, stored.token, user, stored.storage)
            found[right] = { token: stored.token, user }
          }
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) clearStored(portal)
        }
      }
      if (!cancelled) {
        setSessions({ learner: found.learner || null, trainer: found.trainer || null, admin: found.admin || null })
        setLoading(false)
      }
    }
    bootstrap()
    return () => { cancelled = true }
  }, [])

  // The login this page uses: its own area's, or on public pages the most
  // recent one (so the account menu still shows who is signed in).
  const pagePortal = portalForPath(pathname)
  const activePortal = (sessions[pagePortal] || isStrictPath(pathname))
    ? pagePortal
    : (sessions[lastPortal] ? lastPortal : PORTALS.find((p) => sessions[p]) || pagePortal)
  const active = sessions[activePortal]

  const login = useCallback(async (email, password, rememberMe = false, portal = pagePortal) => {
    const data = await loginRequest(email, password, portal)
    writeStored(portal, data.token, data.user, rememberMe ? localStorage : sessionStorage)
    setSession(portal, { token: data.token, user: data.user })
    remember(portal)
    return data.user
  }, [pagePortal, setSession, remember])

  const register = useCallback(async (firstName, middleName, lastName, email, password, rememberMe = true) => {
    const data = await registerRequest(firstName, middleName, lastName, email, password)
    writeStored('learner', data.token, data.user, rememberMe ? localStorage : sessionStorage)
    setSession('learner', { token: data.token, user: data.user })
    remember('learner')
    return data.user
  }, [setSession, remember])

  const registerTrainer = useCallback(async (firstName, middleName, lastName, email, password, rememberMe = true) => {
    const data = await registerTrainerRequest(firstName, middleName, lastName, email, password)
    writeStored('trainer', data.token, data.user, rememberMe ? localStorage : sessionStorage)
    setSession('trainer', { token: data.token, user: data.user })
    remember('trainer')
    return data.user
  }, [setSession, remember])

  // Signs out of one area only (by default the one this page shows).
  const logout = useCallback((portal = activePortal) => {
    clearStored(portal)
    setSession(portal, null)
  }, [activePortal, setSession])

  // Updates the shown account's details (e.g. after editing the profile).
  const setUser = useCallback((user) => {
    if (!sessions[activePortal]) return
    storageOf(activePortal).setItem(KEYS[activePortal].user, JSON.stringify(user))
    setSession(activePortal, { ...sessions[activePortal], user })
  }, [activePortal, sessions, setSession])

  // Swaps in a fresh login pass (e.g. after a password change).
  const replaceToken = useCallback((nextToken) => {
    if (!nextToken || !sessions[activePortal]) return
    storageOf(activePortal).setItem(KEYS[activePortal].token, nextToken)
    setSession(activePortal, { ...sessions[activePortal], token: nextToken })
  }, [activePortal, sessions, setSession])

  // Re-reads the shown account from the server (e.g. a trainer just approved).
  const refreshUser = useCallback(async () => {
    const s = sessions[activePortal]
    if (!s) return null
    const { user } = await meRequest(s.token)
    storageOf(activePortal).setItem(KEYS[activePortal].user, JSON.stringify(user))
    setSession(activePortal, { ...s, user })
    return user
  }, [activePortal, sessions, setSession])

  const value = useMemo(() => ({
    user: active?.user || null,
    token: active?.token || null,
    loading,
    isAuthenticated: Boolean(active?.token && active?.user),
    portal: activePortal,
    // The login of a specific area, e.g. sessionFor('learner').
    sessionFor: (p) => sessions[p],
    login,
    register,
    registerTrainer,
    refreshUser,
    logout,
    setUser,
    replaceToken,
  }), [active, loading, activePortal, sessions, login, register, registerTrainer, refreshUser, logout, setUser, replaceToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
