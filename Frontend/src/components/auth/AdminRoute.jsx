import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PORTAL_INFO } from '../../lib/authRoutes.js'
import { AppLoader } from '../ui/AppLoader.jsx'

// The admin dashboard uses the admin login only; anyone else is sent to the
// Admin sign-in page.
export function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AppLoader variant="fullscreen" label="Loading dashboard" className="bg-surface-alt" />
  }

  if (!isAuthenticated) {
    return <Navigate to={PORTAL_INFO.admin.login} replace state={{ from: location.pathname }} />
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt p-6">
        <div className="max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-lg font-bold text-navy">Admin access required</h1>
          <p className="mt-2 text-sm text-navy/60">
            Your account does not have permission to view the admin dashboard.
          </p>
        </div>
      </div>
    )
  }

  return children
}
