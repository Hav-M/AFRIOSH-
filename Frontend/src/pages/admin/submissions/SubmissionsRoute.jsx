import { useParams, Navigate } from 'react-router-dom'
import { SubmissionsPage } from '../../../components/admin/submissions/SubmissionsPage.jsx'
import { SUBMISSION_CONFIGS } from '../../../components/admin/submissions/configs.jsx'

// One route handles all submission inboxes; the :type param selects the config.
// key={type} resets page state when switching between inboxes.
export function SubmissionsRoute() {
  const { type } = useParams()
  const config = SUBMISSION_CONFIGS[type]
  if (!config) return <Navigate to="/dashboard" replace />
  return <SubmissionsPage key={type} config={config} />
}
