import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserHomePath } from '../../lib/authRoutes.js'
import { AppLoader } from '../ui/AppLoader.jsx'

/** Marketing landing page — guests only; signed-in users go to their dashboard. */
export function GuestHomeRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) return <AppLoader variant="fullscreen" label="Loading Afriosh" />

  if (isAuthenticated) {
    return <Navigate to={getUserHomePath(user)} replace />
  }

  return children
}
