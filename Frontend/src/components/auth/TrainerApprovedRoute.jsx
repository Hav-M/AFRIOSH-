import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

// Pages that need an approved trainer. Others go to the trainer overview,
// which explains their status. The server refuses them regardless.
export function TrainerApprovedRoute({ children }) {
  const { user } = useAuth()
  if (user?.trainerStatus !== 'approved') return <Navigate to="/trainer" replace />
  return children
}
