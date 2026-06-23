import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, Hash, UserCheck, ShieldAlert, GraduationCap, ArrowRight } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchEnrollments, fetchDashboardStats } from '../../../lib/trainingApi.js'
import { EnrollmentDetailPanel } from '../../../components/admin/training/EnrollmentDetailPanel.jsx'
import { EnrollmentsTable } from '../../../components/admin/training/EnrollmentsTable.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { STATUS_OPTIONS } from '../../../components/admin/training/enrollmentConstants.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

const PAGE_SIZE = 25

export function DashboardEnrollmentsPage() {
  const { token } = useAuth()
  // The status filter is URL-driven (single source of truth) so deep links from
  // the overview "quick actions" work and the dropdown stays in sync — no effect needed.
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

  // Cancellable fetch: if filters/page change (or the component unmounts) before
  // a response arrives, the stale response is ignored — no out-of-order results.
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
  // Reset to the first page whenever the filters change.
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
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Enrollments"
        subtitle="Review submissions, verify payments, and manage trainee records. Payment verification automatically approves the enrollment and emails the trainee."
        onRefresh={reload}
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Registry Hero Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <RegistryHero
          icon={GraduationCap}
          title="Total Admissions"
          count={stats.totalEnrollments ?? 0}
          color="blue"
          sub="Across all active programs"
        />
        <RegistryHero
          icon={UserCheck}
          title="Approved"
          count={stats.approvedCount ?? 0}
          color="emerald"
          sub="Trainees with active seats"
        />
        <RegistryHero
          icon={ShieldAlert}
          title="Pending verification"
          count={stats.pendingCount ?? 0}
          color="amber"
          sub="Awaiting payment review"
        />
      </div>

      {/* Control Interface */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-6 md:flex-row md:items-end">
          <div className="relative flex-1">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/60">Registry Keyword</label>
            <div className="group relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/55 transition-colors group-focus-within:text-accent" />
              <input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && reload()}
                placeholder="Search by ID, name, or email..."
                className="h-14 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition-all placeholder:text-navy/60 focus:border-accent/40"
              />
            </div>
          </div>

          <div className="w-full md:w-64">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/60">Filter by Status</label>
            <div className="relative">
              <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/60" />
              <select
                value={statusFilter}
                onChange={(e) => changeStatus(e.target.value)}
                className="h-14 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition-all focus:border-accent/40"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value || 'all'} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={reload}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-6 text-[11px] font-black uppercase tracking-widest text-navy/60 transition hover:border-accent hover:text-accent"
          >
            <Hash size={18} /> Sync Registry
          </button>
        </div>
      </div>

      {/* Main Registry Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        <EnrollmentsTable
          enrollments={enrollments}
          loading={loading}
          onSelect={setSelected}
        />
        {!loading && (
          <div className="border-t-2 border-line/50">
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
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

function RegistryHero({ icon: Icon, title, count, color, sub }) {
  const styles = {
    blue: 'bg-navy text-white',
    emerald: 'bg-emerald-600 text-white',
    amber: 'bg-accent text-white',
  }

  return (
    <div className={`group relative overflow-hidden rounded-[32px] p-8 shadow-2xl transition-all duration-500 hover:-translate-y-1 ${styles[color]}`}>
      <div className="absolute -bottom-6 -right-6 opacity-10 group-hover:scale-110 transition-transform">
        <Icon size={120} />
      </div>
      <div className="relative z-10">
        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
          <Icon size={24} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">{title}</p>
        <div className="mt-2 flex items-baseline gap-3">
          <h3 className="font-display text-4xl font-black">{count}</h3>
          <ArrowRight size={18} className="translate-x-0 opacity-0 transition-all group-hover:translate-x-2 group-hover:opacity-100" />
        </div>
        <p className="mt-4 text-xs font-semibold text-white/60">{sub}</p>
      </div>
    </div>
  )
}
