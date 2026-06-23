import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchMyEnrollments } from '../../lib/learnerApi.js'
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { DELIVERY_META, STATUS_META } from './learnerConstants.js'

function EnrollmentCard({ enrollment }) {
  const meta = DELIVERY_META[enrollment.deliveryMode] || DELIVERY_META.classroom
  const status = STATUS_META[enrollment.status] || STATUS_META.pending
  const Icon = meta.icon
  const sessionDate = enrollment.sessionStartsAt
    ? new Date(enrollment.sessionStartsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null

  return (
    <Link to={`/my-learning/training/${enrollment.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4eaf5] bg-white shadow-sm transition hover:border-navy/20 hover:shadow-md">
      <div className="h-1.5 w-full" style={{ background: meta.accent }} />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${meta.badgeClass}`}>
            <Icon size={12} /> {meta.short}
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}>{status.label}</span>
        </div>
        <h3 className="font-display text-[15px] font-bold leading-snug text-navy group-hover:text-accent">{enrollment.courseTitle}</h3>
        <p className="mt-1 text-[11px] font-mono text-navy/45">{enrollment.referenceCode}</p>
        {sessionDate && <p className="mt-2 text-[12px] text-navy/55">Session: {sessionDate}</p>}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-[11px] text-navy/45">
            {enrollment.hasAccess ? 'Continue learning' : 'View status'}
          </span>
          <ArrowRight size={14} className="text-accent transition group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  )
}

export function LearnerHomePage() {
  const { token } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      setEnrollments(await fetchMyEnrollments(token))
    } catch (err) {
      setError(err.message || 'Could not load your trainings')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        description="All courses you enrolled in — classroom, e-learning, and webinar."
        action={
          <Link to="/my-learning/enroll"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:brightness-105">
            <Plus size={16} /> Enroll in new training
          </Link>
        }
      />

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="size-10 animate-spin rounded-full border-2 border-navy/15 border-t-accent" />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d5dff0] bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-bold text-navy">No trainings yet</p>
          <p className="mt-2 text-sm text-navy/55">Enroll in a course from the public site or start a new enrollment here.</p>
          <Link to="/my-learning/enroll"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white">
            <Plus size={16} /> Enroll now
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((e) => (
            <EnrollmentCard key={e.id} enrollment={e} />
          ))}
        </div>
      )}
    </div>
  )
}
