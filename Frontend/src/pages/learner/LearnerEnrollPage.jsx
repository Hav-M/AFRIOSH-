import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { TrainingEnrollmentDrawer } from '../../components/training/TrainingEnrollmentDrawer.jsx'
import { isOnlineDeliveryMode } from '../../lib/trainingEnrollmentFlow.js'

export function LearnerEnrollPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(true)

  const courseId = searchParams.get('course')
  const requestedMode = searchParams.get('mode')
  const defaultMode = useMemo(() => {
    if (isOnlineDeliveryMode(requestedMode)) return requestedMode
    return 'classroom'
  }, [requestedMode])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        description="Pick a course, session, and delivery mode. E-learning and webinar enrollments are completed here."
      />

      {!drawerOpen && (
        <div className="rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <button type="button" onClick={() => setDrawerOpen(true)}
            className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-navy">
            Open enrollment
          </button>
        </div>
      )}

      <TrainingEnrollmentDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          navigate('/my-learning')
        }}
        defaultMode={defaultMode}
        defaultServiceId={courseId}
      />
    </div>
  )
}
