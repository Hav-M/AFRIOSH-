import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, RefreshCw, GraduationCap, UserCheck, ShieldAlert, Sparkles } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchEnrollments, fetchDashboardStats } from '../../../lib/trainingApi.js'
import { EnrollmentDetailPanel } from '../../../components/admin/training/EnrollmentDetailPanel.jsx'
import { EnrollmentsTable } from '../../../components/admin/training/EnrollmentsTable.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { STATUS_OPTIONS } from '../../../components/admin/training/enrollmentConstants.js'
import { ErrorBanner } from './DashboardCoursesPage.jsx'

const PAGE_SIZE = 25

export function DashboardEnrollmentsPage() {
  const { token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const statusFilter = searchParams.get('status') || ''
  const [enrollments, setEnrollments] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    Promise.all([
      fetchEnrollments(token, {
        page,
        pageSize: PAGE_SIZE,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(search.trim() ? { q: search.trim() } : {}),
      }),
      fetchDashboardStats(token),
    ])
      .then(([data, statsData]) => {
        if (cancelled) return
        setEnrollments(data.enrollments || [])
        setTotal(data.total || 0)
        setStats(statsData.stats || {})
        setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load enrollments') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, statusFilter, search, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const changeStatus = (value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set('status', value)
        else next.delete('status')
        return next
      },
      { replace: true }
    )
    setPage(1)
  }

  const changeSearch = (value) => { setSearch(value); setPage(1) }

  return (
    <div className="enrollments-workspace space-y-8 pb-16 font-sans antialiased">
      
      {/* 1. Premium Page Header Banner */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-navy-light to-navy-deep p-8 text-white shadow-xl shadow-navy/15">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-accent/25 blur-3xl" />
        
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-accent backdrop-blur-md">
              <Sparkles size={12} className="animate-spin duration-3000" />
              Trainee Operations
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Enrollment Management
            </h1>
            <p className="max-w-2xl text-[13px] leading-relaxed text-sky/75">
              Review trainee submissions, audit uploaded bank transfer slips, verify payment details, and approve students into their respective cohorts.
            </p>
          </div>
          
          <button
            type="button"
            onClick={reload}
            className="inline-flex h-11 items-center gap-2.5 rounded-2xl border border-white/20 bg-white/10 px-5 text-[12px] font-black uppercase tracking-widest text-white backdrop-blur-md transition-all hover:bg-white/20 hover:border-white/30 active:scale-95"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : 'transition-transform hover:rotate-180 duration-500'} />
            Sync Records
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* 2. Bento-Style Large Metric Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <StatChip
          icon={GraduationCap}
          label="Total Enrollments"
          value={stats.totalEnrollments ?? 0}
          tone="neutral"
          desc="Overall registered students"
        />
        <StatChip
          icon={UserCheck}
          label="Approved Access"
          value={(stats.approvedCount ?? 0) + (stats.paymentVerifiedCount ?? 0)}
          tone="success"
          desc="Trainees with verified places"
        />
        <StatChip
          icon={ShieldAlert}
          label="Pending Verification"
          value={stats.pendingCount ?? 0}
          tone="warning"
          desc="Requires bank slip audit"
        />
      </div>

      {/* 3. Sleek Toolbar */}
      <div className="flex flex-col gap-4 rounded-[24px] border-2 border-line/45 bg-white p-4 shadow-md shadow-navy/[0.01] sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
          <input
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && reload()}
            placeholder="Search by reference code, student name, or email address..."
            className="h-12 w-full rounded-2xl border-2 border-line/40 bg-surface/50 pl-11 pr-4 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40 focus:bg-white"
          />
        </div>

        <div className="relative w-full sm:w-60">
          <Filter size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
          <select
            value={statusFilter}
            onChange={(e) => changeStatus(e.target.value)}
            className="h-12 w-full appearance-none rounded-2xl border-2 border-line/40 bg-surface/50 pl-11 pr-10 text-sm font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value || 'all'} value={o.value}>{o.label}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 border-l-4 border-r-4 border-t-4 border-transparent border-t-navy/50" />
        </div>

        {!loading && (
          <div className="shrink-0 rounded-xl bg-navy/5 px-4 py-2 sm:ml-auto">
            <p className="text-[12px] font-black uppercase tracking-wider tabular-nums text-navy/60">
              {total} Matching Row{total === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      {/* 4. Elegant Table Container */}
      <div className="overflow-hidden rounded-[28px] border-2 border-line/45 bg-white shadow-xl shadow-navy/[0.02]">
        <EnrollmentsTable
          enrollments={enrollments}
          loading={loading}
          onSelect={setSelected}
          actionLabel="Open Record"
        />
        {!loading && (
          <div className="border-t-2 border-line/45 bg-surface/30">
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} compact />
          </div>
        )}
      </div>

      <EnrollmentDetailPanel
        enrollment={selected}
        token={token}
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setSelected(updated)
          setEnrollments((list) => list.map((e) => (e.id === updated.id ? updated : e)))
        }}
      />
    </div>
  )
}

function StatChip({ icon: Icon, label, value, tone, desc }) {
  const tones = {
    neutral: {
      text: 'text-navy',
      descText: 'text-navy/50',
      bg: 'bg-navy/5',
      border: 'border-line/40',
      glow: 'shadow-navy/5',
      iconBg: 'bg-navy/10 text-navy'
    },
    success: {
      text: 'text-emerald-700',
      descText: 'text-emerald-600/75',
      bg: 'bg-emerald-50/50',
      border: 'border-emerald-100',
      glow: 'shadow-emerald-500/5',
      iconBg: 'bg-emerald-500/10 text-emerald-600'
    },
    warning: {
      text: 'text-amber-700',
      descText: 'text-amber-600/75',
      bg: 'bg-amber-50/50',
      border: 'border-amber-100',
      glow: 'shadow-amber-500/5',
      iconBg: 'bg-amber-500/10 text-amber-600'
    },
  }

  const currentTone = tones[tone]

  return (
    <div className={`group flex items-center gap-4 rounded-[24px] border-2 ${currentTone.border} ${currentTone.bg} p-5 shadow-md ${currentTone.glow} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}>
      <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${currentTone.iconBg} transition-transform group-hover:scale-105`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0 space-y-0.5">
        <p className="text-[11px] font-bold uppercase tracking-widest text-navy/40">{label}</p>
        <p className={`font-display text-2xl font-black tabular-nums leading-tight ${currentTone.text}`}>{value}</p>
        {desc && <p className={`text-[11px] font-medium leading-none ${currentTone.descText}`}>{desc}</p>}
      </div>
    </div>
  )
}
