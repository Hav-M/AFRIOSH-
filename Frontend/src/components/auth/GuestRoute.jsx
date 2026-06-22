import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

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
    // Staff/admins land in the dashboard; regular users in their account area.
    const home = user?.role === 'admin' || user?.role === 'staff' ? '/dashboard' : '/account'
    return <Navigate to={home} replace />
  }

  return children
}
