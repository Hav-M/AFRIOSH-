import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserHomePath } from '../../lib/authRoutes.js'

export function GuestRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy">
        <p className="text-sm font-medium text-sky">Loading…</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={getUserHomePath(user)} replace />
  }

  return children
}
