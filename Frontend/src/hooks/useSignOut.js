import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { PORTAL_INFO, PUBLIC_HOME_PATH } from '../lib/authRoutes.js'

// Signs out of the area this page belongs to only. Learners go to the public
// home page; trainers and admins to their own sign-in page.
export function useSignOut() {
  const { logout, portal } = useAuth()
  const navigate = useNavigate()

  return useCallback(() => {
    logout(portal)
    navigate(portal === 'learner' ? PUBLIC_HOME_PATH : PORTAL_INFO[portal].login, { replace: true })
  }, [logout, portal, navigate])
}
