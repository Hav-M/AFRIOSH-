import { Navigate } from 'react-router-dom'

/** @deprecated Use /dashboard/training/enrollments */
export function DashboardTrainingsPage() {
  return <Navigate to="/dashboard/training/enrollments" replace />
}
