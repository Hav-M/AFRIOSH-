import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserHomePath } from '../../lib/authRoutes.js'

function RedirectSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy">
      <div className="size-10 animate-spin rounded-full border-4 border-white/15 border-t-accent" />
    </div>
  )
}

/** Marketing landing page — guests only; signed-in users go to their dashboard. */
export function GuestHomeRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) return <RedirectSpinner />

  if (isAuthenticated) {
    return <Navigate to={getUserHomePath(user)} replace />
  }

  return children
}
