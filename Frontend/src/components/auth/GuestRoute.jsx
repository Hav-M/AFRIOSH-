import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PORTAL_INFO } from '../../lib/authRoutes.js'

// Sign-in and sign-up pages. Someone already signed in to THIS area (learner,
// trainer or admin) goes to that area's home; a login to another area does
// not get in the way.
export function GuestRoute({ children }) {
  const { isAuthenticated, loading, portal } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy">
        <p className="text-sm font-medium text-sky">Loading…</p>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={PORTAL_INFO[portal].home} replace />
  }

  return children
}
