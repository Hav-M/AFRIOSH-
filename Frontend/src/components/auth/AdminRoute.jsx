import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt">
        <p className="text-sm font-medium text-navy/70">Loading…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/dashboard' }} />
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
