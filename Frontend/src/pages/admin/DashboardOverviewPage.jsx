import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Calendar,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchDashboardStats } from '../../lib/trainingApi.js'

const STATUS_LABELS = {
  pending: 'Pending',
  payment_verified: 'Payment verified',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

export function DashboardOverviewPage() {
  const { user, token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let cancelled = false

    fetchDashboardStats(token)
      .then((data) => {
        if (cancelled) return
        setStats(data.stats)
        setRecent(data.recentEnrollments || [])
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load dashboard')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [token])

  const statCards = stats
    ? [
        { label: 'Total enrollments', value: stats.totalEnrollments, icon: GraduationCap, color: 'bg-blue-500' },
        { label: 'Pending review', value: stats.pendingCount, icon: Clock, color: 'bg-amber-500' },
        { label: 'Payment verified', value: stats.paymentVerifiedCount, icon: AlertCircle, color: 'bg-indigo-500' },
        { label: 'Approved seats', value: stats.approvedCount, icon: CheckCircle2, color: 'bg-emerald-500' },
      ]
    : []

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-['Unbounded'] text-2xl font-bold tracking-tight text-[#060e67] lg:text-3xl">
          Welcome back, {user?.firstName || 'Admin'}
        </h1>
        <p className="mt-2 font-medium text-[#060e67]/50">
          Training enrollment overview from your database.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-[#060e67]/50">Loading stats…</p>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-[#dde5f0]/60 bg-white p-6"
              >
                <div className={`flex size-12 items-center justify-center rounded-2xl ${stat.color} bg-opacity-10`}>
                  <stat.icon className={`size-6 ${stat.color.replace('bg-', 'text-')}`} />
                </div>
                <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-[#060e67]/40">{stat.label}</p>
                <h3 className="mt-1 font-['Unbounded'] text-2xl font-bold text-[#060e67]">{stat.value}</h3>
              </div>
            ))}
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="font-['Unbounded'] text-lg font-bold text-[#060e67]">Recent enrollments</h2>
                <Link to="/dashboard/training/enrollments" className="text-sm font-bold text-[#fa7304] hover:underline">
                  Manage all
                </Link>
              </div>

              <div className="overflow-hidden rounded-3xl border border-[#dde5f0]/60 bg-white shadow-sm">
                {recent.length === 0 ? (
                  <p className="p-6 text-sm text-[#060e67]/50">No enrollments yet.</p>
                ) : (
                  <div className="divide-y divide-[#dde5f0]/40">
                    {recent.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 p-4"
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#060e67]/5 text-[#060e67]/60">
                          <GraduationCap size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-bold text-[#060e67]">
                            {item.traineeName}{' '}
                            <span className="font-medium text-[#060e67]/60">— {item.courseTitle}</span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-[#060e67]/40">
                            <span>{STATUS_LABELS[item.status] || item.status}</span>
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                            <span className="font-mono">{item.referenceCode}</span>
                          </div>
                        </div>
                        <ChevronRight size={18} className="shrink-0 text-[#060e67]/20" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#dde5f0]/60 bg-white p-6">
              <h3 className="font-['Unbounded'] text-sm font-bold text-[#060e67]">Quick actions</h3>
              <div className="mt-4 space-y-3">
                <Link
                  to="/dashboard/training/payments"
                  className="flex items-center justify-between rounded-xl border border-[#dde5f0] p-3 text-sm font-medium text-[#060e67]/80 transition hover:border-[#fa7304]/30"
                >
                  Review pending payments
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                    {stats?.pendingCount ?? 0}
                  </span>
                </Link>
                <Link
                  to="/dashboard/training/enrollments?status=payment_verified"
                  className="flex items-center justify-between rounded-xl border border-[#dde5f0] p-3 text-sm font-medium text-[#060e67]/80 transition hover:border-[#fa7304]/30"
                >
                  Approve verified enrollments
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
                    {stats?.paymentVerifiedCount ?? 0}
                  </span>
                </Link>
                <Link
                  to="/dashboard/training/courses"
                  className="flex items-center justify-between rounded-xl border border-[#dde5f0] p-3 text-sm font-medium text-[#060e67]/80 transition hover:border-[#fa7304]/30"
                >
                  Manage courses & sessions
                </Link>
                <p className="text-xs text-[#060e67]/45 pt-2">
                  {stats?.upcomingSessions ?? 0} upcoming open sessions scheduled.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
