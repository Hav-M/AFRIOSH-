import { useEffect, useState } from 'react'
import { Banknote, CreditCard, Search, Filter, Hash, MoreVertical, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchEnrollments, fetchPaymentStats } from '../../../lib/trainingApi.js'
import { EnrollmentDetailPanel } from '../../../components/admin/training/EnrollmentDetailPanel.jsx'
import { EnrollmentsTable } from '../../../components/admin/training/EnrollmentsTable.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { PAYMENT_METHOD_OPTIONS } from '../../../components/admin/training/enrollmentConstants.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

const PAGE_SIZE = 25

export function DashboardPaymentsPage() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [showPendingOnly, setShowPendingOnly] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const [reloadKey, setReloadKey] = useState(0)

  // Cancellable fetch — stale responses from rapid filter/page changes are ignored.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    Promise.all([
      fetchPaymentStats(token),
      fetchEnrollments(token, {
        page,
        pageSize: PAGE_SIZE,
        ...(showPendingOnly ? { pendingPayment: 'true' } : {}),
        ...(methodFilter ? { paymentMethod: methodFilter } : {}),
        ...(search.trim() ? { q: search.trim() } : {}),
      }),
    ])
      .then(([statsData, data]) => {
        if (cancelled) return
        setStats(statsData.stats)
        setEnrollments(data.enrollments || [])
        setTotal(data.total || 0)
        setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load payments') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, methodFilter, showPendingOnly, search, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const changeMethod = (value) => { setMethodFilter(value); setPage(1) }
  const changePending = (value) => { setShowPendingOnly(value); setPage(1) }
  const changeSearch = (value) => { setSearch(value); setPage(1) }

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Revenue & Assets"
        subtitle="Validate transactions, manage billing proofs, and reconcile program accounts."
        onRefresh={reload}
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Modern Stats Grid */}
      {stats && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            label="Awaiting Audit" 
            value={stats.pendingVerification} 
            icon={Banknote} 
            color="amber" 
            sub={`+${stats.pendingThisWeek} this week`} 
          />
          <StatCard 
            label="Verified Assets" 
            value={stats.awaitingApproval} 
            icon={CheckCircle2} 
            color="indigo" 
            sub="Ready for batch approval" 
          />
          <StatCard 
            label="Digital Proofs" 
            value={stats.withProof} 
            icon={TrendingUp} 
            color="emerald" 
            sub={`${stats.mobileCount} via Mobile Money`} 
          />
          <StatCard 
            label="Active Methods" 
            value={3} 
            icon={CreditCard} 
            color="blue" 
            sub={`Bank: ${stats.bankCount} | Chapa: ${stats.chapaCount}`} 
          />
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-6 md:flex-row md:items-end">
          <div className="relative flex-1">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/60">Search Registry</label>
            <div className="group relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/55 transition-colors group-focus-within:text-accent" />
              <input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && reload()}
                placeholder="Name, email, or #reference..."
                className="h-14 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition-all placeholder:text-navy/60 focus:border-accent/40"
              />
            </div>
          </div>

          <div className="w-full md:w-64">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/60">Payment Channel</label>
            <div className="relative">
              <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/60" />
              <select
                value={methodFilter}
                onChange={(e) => changeMethod(e.target.value)}
                className="h-14 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition-all focus:border-accent/40"
              >
                {PAYMENT_METHOD_OPTIONS.map((o) => (
                  <option key={o.value || 'all'} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <label className="group flex cursor-pointer items-center gap-3">
            <div className="relative flex h-6 w-11 items-center rounded-full bg-line transition-colors group-has-[:checked]:bg-emerald-500">
              <input 
                type="checkbox" 
                className="peer sr-only" 
                checked={showPendingOnly}
                onChange={(e) => changePending(e.target.checked)}
              />
              <div className="ml-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest text-navy/50">Show Pending Only</span>
          </label>
          
          <button 
            onClick={reload}
            className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-line bg-white text-navy/70 transition hover:border-accent hover:text-accent"
          >
            <Hash size={20} />
          </button>
        </div>
      </div>

      {/* Dynamic Table Section */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-navy via-accent to-navy/10" />
        <EnrollmentsTable
          enrollments={enrollments}
          loading={loading}
          onSelect={setSelected}
          actionLabel="Audit Payment"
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
        paymentFocus
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setSelected(updated)
          setEnrollments((list) => list.map((e) => (e.id === updated.id ? updated : e)))
          if (updated.status !== 'pending') reload()
        }}
      />
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color, sub }) {
  const colors = {
    amber: 'text-amber-600 bg-amber-50 border-amber-100/50 hover:bg-amber-100/30',
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100/50 hover:bg-indigo-100/30',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100/50 hover:bg-emerald-100/30',
    blue: 'text-blue-600 bg-blue-50 border-blue-100/50 hover:bg-blue-100/30',
  }

  return (
    <div className={`group relative overflow-hidden rounded-[28px] border-2 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${colors[color]}`}>
      <div className="flex items-start justify-between">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-white/60 text-current shadow-sm transition-transform group-hover:scale-110">
          <Icon size={24} />
        </div>
        <MoreVertical size={16} className="text-current/20" />
      </div>
      <div className="mt-6">
        <p className="font-display text-2xl font-black text-navy">{value}</p>
        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-navy/70">{label}</p>
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-navy/60">
        <AlertCircle size={10} className="text-current" />
        {sub}
      </div>
    </div>
  )
}
