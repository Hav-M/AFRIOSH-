import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap, Clock, CheckCircle2, ChevronRight, Calendar, ArrowRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchDashboardStats } from '../../lib/trainingApi.js'
import { Loading } from '../../components/admin/training/States.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'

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
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load dashboard') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token])

  const statCards = stats ? [
    { label: 'Total enrollments', value: stats.totalEnrollments, icon: GraduationCap, accent: '#1a56db' },
    { label: 'Pending verification', value: stats.pendingCount, icon: Clock, accent: '#d97706' },
    { label: 'Approved', value: (stats.approvedCount ?? 0) + (stats.paymentVerifiedCount ?? 0), icon: CheckCircle2, accent: '#059669' },
    { label: 'Upcoming sessions', value: stats.upcomingSessions, icon: Calendar, accent: '#6366f1' },
  ] : []

  const quickActions = [
    { to: '/dashboard/training/enrollments?status=pending', label: 'Verify pending enrollments', count: stats?.pendingCount, tone: 'amber' },
    { to: '/dashboard/training/finance', label: 'View finance dashboard', tone: 'navy' },
    { to: '/dashboard/training/courses', label: 'Manage courses & sessions', tone: 'navy' },
  ]

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Admin"
        title={`Welcome back, ${user?.firstName || 'Admin'}`}
        description="Training operations — enrollments, finance, and catalog."
      />

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
      )}

      {loading ? (
        <Loading label="Loading stats…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon
              return (
                <DashboardCard key={stat.label} className="p-5">
                  <div className="h-1 w-10 rounded-full" style={{ background: stat.accent }} />
                  <div className="mt-4 flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy">
                    <Icon size={18} />
                  </div>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-navy/45">{stat.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-navy">{stat.value}</p>
                </DashboardCard>
              )
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy">Recent enrollments</h2>
                <Link to="/dashboard/training/enrollments" className="text-sm font-bold text-accent hover:underline">
                  View all
                </Link>
              </div>
              <DashboardCard>
                {recent.length === 0 ? (
                  <p className="p-6 text-sm text-navy/50">No enrollments yet.</p>
                ) : (
                  <div className="divide-y divide-line">
                    {recent.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                          <GraduationCap size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-navy">
                            {item.traineeName} <span className="font-medium text-navy/55">— {item.courseTitle}</span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-navy/50">
                            <span>{STATUS_LABELS[item.status] || item.status}</span>
                            <span className="flex items-center gap-1"><Calendar size={12} />{new Date(item.createdAt).toLocaleString()}</span>
                            <span className="font-mono">{item.referenceCode}</span>
                          </div>
                        </div>
                        <ChevronRight size={18} className="shrink-0 text-navy/30" />
                      </div>
                    ))}
                  </div>
                )}
              </DashboardCard>
            </div>

            <DashboardCard className="p-5">
              <h3 className="font-display text-sm font-bold text-navy">Quick actions</h3>
              <div className="mt-4 space-y-2">
                {quickActions.map((action) => (
                  <Link key={action.to} to={action.to}
                    className="flex items-center justify-between rounded-xl border border-line px-3 py-3 text-sm font-semibold text-navy/75 transition hover:border-accent/30 hover:bg-accent/5">
                    <span>{action.label}</span>
                    {action.count != null && (
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        action.tone === 'amber' ? 'bg-amber-100 text-amber-800' :
                        action.tone === 'indigo' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-navy/5 text-navy/55'
                      }`}>{action.count}</span>
                    )}
                  </Link>
                ))}
              </div>
              <Link to="/dashboard/training/enrollments"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-accent hover:underline">
                Open enrollments <ArrowRight size={14} />
              </Link>
            </DashboardCard>
          </div>
        </>
      )}
    </div>
  )
}
