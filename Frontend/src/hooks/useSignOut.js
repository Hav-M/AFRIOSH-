import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { PUBLIC_HOME_PATH } from '../lib/authRoutes.js'

export function useSignOut() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return useCallback(() => {
    logout()
    navigate(PUBLIC_HOME_PATH, { replace: true })
  }, [logout, navigate])
}
