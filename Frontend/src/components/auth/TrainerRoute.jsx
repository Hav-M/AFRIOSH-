import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PORTAL_INFO } from '../../lib/authRoutes.js'
import { AppLoader } from '../ui/AppLoader.jsx'

// Guards the trainer area (/trainer). Only trainer accounts get in; whether
// they are approved is shown on the pages and enforced by the server on every
// trainer request.
export function TrainerRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AppLoader variant="fullscreen" label="Loading trainer area" className="bg-surface-alt" />
  }

  if (!isAuthenticated) {
    return <Navigate to={PORTAL_INFO.trainer.login} replace state={{ from: location.pathname }} />
  }

  if (user?.role !== 'trainer') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt p-6">
        <div className="max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-lg font-bold text-navy">Trainer area</h1>
          <p className="mt-2 text-sm text-navy/60">
            This area is for trainer accounts. Your account does not have trainer access.
          </p>
        </div>
      </div>
    )
  }

  return children
}
