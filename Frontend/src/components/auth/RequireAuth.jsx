import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { AppLoader } from '../ui/AppLoader.jsx'

// Guards the signed-in user area (/account). Any authenticated role is allowed;
// unauthenticated visitors are sent to /login and returned here afterwards.
export function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AppLoader variant="fullscreen" label="Verifying your session" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
