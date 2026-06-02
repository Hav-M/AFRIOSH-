import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fc]">
        <p className="text-sm font-medium text-[#060e67]/70">Loading…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: '/dashboard' }} />
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fc] p-6">
        <div className="max-w-md rounded-2xl border border-[#dde5f0] bg-white p-8 text-center shadow-sm">
          <h1 className="font-['Unbounded'] text-lg font-bold text-[#060e67]">Admin access required</h1>
          <p className="mt-2 text-sm text-[#060e67]/60">
            Your account does not have permission to view the admin dashboard.
          </p>
        </div>
      </div>
    )
  }

  return children
}
