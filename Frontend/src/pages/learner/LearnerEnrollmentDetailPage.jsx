import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Construction } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchMyEnrollment } from '../../lib/learnerApi.js'
import { DELIVERY_META, STATUS_META } from './learnerConstants.js'

export function LearnerEnrollmentDetailPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const [enrollment, setEnrollment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token || !id) return
    let cancelled = false
    setLoading(true)
    fetchMyEnrollment(token, id)
      .then((data) => { if (!cancelled) setEnrollment(data) })
      .catch((err) => { if (!cancelled) setError(err.message || 'Not found') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, id])

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="size-10 animate-spin rounded-full border-2 border-navy/15 border-t-accent" />
      </div>
    )
  }

  if (error || !enrollment) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm text-rose-700">{error || 'Enrollment not found'}</p>
        <Link to="/my-learning" className="mt-4 inline-block text-sm font-bold text-navy">← Back to my trainings</Link>
      </div>
    )
  }

  const meta = DELIVERY_META[enrollment.deliveryMode] || DELIVERY_META.classroom
  const status = STATUS_META[enrollment.status] || STATUS_META.pending
  const Icon = meta.icon

  const comingSoonTitle =
    enrollment.deliveryMode === 'webinar'
      ? 'Webinar experience coming soon'
      : enrollment.deliveryMode === 'elearning'
        ? 'E-learning experience coming soon'
        : 'Classroom details coming soon'

  const comingSoonBody =
    enrollment.deliveryMode === 'webinar'
      ? 'Live Zoom sessions, quizzes, and webinar resources will appear here once this feature is ready.'
      : enrollment.deliveryMode === 'elearning'
        ? 'Video lessons, resources, and quizzes will appear here once this feature is ready.'
        : 'Session materials and classroom information will appear here.'

  return (
    <div className="space-y-6">
      <Link to="/my-learning" className="inline-flex items-center gap-2 text-sm font-semibold text-navy/55 hover:text-navy">
        <ArrowLeft size={16} /> Back to my trainings
      </Link>

      <div className="overflow-hidden rounded-2xl border border-[#e4eaf5] bg-white shadow-sm">
        <div className="h-2 w-full" style={{ background: meta.accent }} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-3">
            <div className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-[11px] font-bold uppercase ${meta.badgeClass}`}>
              <Icon size={14} /> {meta.label}
            </div>
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${status.className}`}>{status.label}</span>
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-navy">{enrollment.courseTitle}</h1>
          <p className="mt-1 font-mono text-sm text-navy/45">{enrollment.referenceCode}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {enrollment.sessionStartsAt && (
              <div className="rounded-xl bg-[#f4f6fc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Session</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-navy">
                  <Clock size={14} className="text-accent" />
                  {new Date(enrollment.sessionStartsAt).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
                {enrollment.sessionLocation && (
                  <p className="mt-1 text-[12px] text-navy/55">{enrollment.sessionLocation}</p>
                )}
              </div>
            )}
            {enrollment.paymentMethodName && (
              <div className="rounded-xl bg-[#f4f6fc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Payment</p>
                <p className="mt-1 text-sm font-semibold text-navy">{enrollment.paymentMethodName}</p>
              </div>
            )}
          </div>

          {!enrollment.hasAccess && enrollment.status === 'pending' && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
              Your payment is being reviewed. Access unlocks automatically once payment is verified.
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-dashed border-[#d5dff0] bg-[#f8f9fd] px-6 py-12 text-center">
            <Construction size={32} className="mx-auto text-navy/25" />
            <h2 className="mt-4 font-display text-lg font-bold text-navy">{comingSoonTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-navy/55">{comingSoonBody}</p>
            {enrollment.hasAccess && (
              <p className="mt-4 text-[12px] font-semibold text-emerald-700">Your access is unlocked — content will appear here soon.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
