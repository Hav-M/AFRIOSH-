import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { PORTAL_INFO } from '../../lib/authRoutes.js'
import { AppLoader } from '../ui/AppLoader.jsx'

/** Marketing landing page. A signed-in learner goes to their learning page;
 *  trainers and admins see the public home page (their own areas are reached
 *  from the account menu), so signing out of one area never drops you into
 *  another. */
export function GuestHomeRoute({ children }) {
  const { loading, sessionFor } = useAuth()

  if (loading) return <AppLoader variant="fullscreen" label="Loading Afriosh" />

  if (sessionFor('learner')) {
    return <Navigate to={PORTAL_INFO.learner.home} replace />
  }

  return children
}
