import { useCallback, useEffect, useState } from 'react'
import { Banknote, CreditCard, Smartphone, Search, Filter, Hash, MoreVertical, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchEnrollments, fetchPaymentStats } from '../../../lib/trainingApi.js'
import { EnrollmentDetailPanel } from '../../../components/admin/training/EnrollmentDetailPanel.jsx'
import { EnrollmentsTable } from '../../../components/admin/training/EnrollmentsTable.jsx'
import { PAYMENT_METHOD_OPTIONS } from '../../../components/admin/training/enrollmentConstants.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

export function DashboardPaymentsPage() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [showPendingOnly, setShowPendingOnly] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const [statsData, rows] = await Promise.all([
        fetchPaymentStats(token),
        fetchEnrollments(token, {
          ...(showPendingOnly ? { pendingPayment: 'true' } : {}),
          ...(methodFilter ? { paymentMethod: methodFilter } : {}),
          ...(search.trim() ? { q: search.trim() } : {}),
        }),
      ])
      setStats(statsData.stats)
      setEnrollments(rows)
    } catch (err) {
      setError(err.message || 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [token, methodFilter, showPendingOnly, search])

  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Revenue & Assets"
        subtitle="Validate transactions, manage billing proofs, and reconcile program accounts."
        onRefresh={load}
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
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Search Registry</label>
            <div className="group relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/20 transition-colors group-focus-within:text-[#fa7304]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load()}
                placeholder="Name, email, or #reference..."
                className="h-14 w-full rounded-2xl border-2 border-[#dde5f0] bg-white px-12 text-sm font-semibold text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/30 focus:border-[#fa7304]/40"
              />
            </div>
          </div>

          <div className="w-full md:w-64">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Payment Channel</label>
            <div className="relative">
              <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/30" />
              <select 
                value={methodFilter} 
                onChange={(e) => setMethodFilter(e.target.value)}
                className="h-14 w-full appearance-none rounded-2xl border-2 border-[#dde5f0] bg-white pl-11 pr-4 text-sm font-bold text-[#060e67] outline-none transition-all focus:border-[#fa7304]/40"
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
            <div className="relative flex h-6 w-11 items-center rounded-full bg-[#dde5f0] transition-colors group-has-[:checked]:bg-emerald-500">
              <input 
                type="checkbox" 
                className="peer sr-only" 
                checked={showPendingOnly} 
                onChange={(e) => setShowPendingOnly(e.target.checked)} 
              />
              <div className="ml-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest text-[#060e67]/50">Show Pending Only</span>
          </label>
          
          <button 
            onClick={load}
            className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#dde5f0] bg-white text-[#060e67]/40 transition hover:border-[#fa7304] hover:text-[#fa7304]"
          >
            <Hash size={20} />
          </button>
        </div>
      </div>

      {/* Dynamic Table Section */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-[#dde5f0]/50 bg-white shadow-xl shadow-[#060e67]/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#060e67] via-[#fa7304] to-[#060e67]/10" />
        <EnrollmentsTable
          enrollments={enrollments}
          loading={loading}
          onSelect={setSelected}
          actionLabel="Audit Payment"
        />
      </div>

      <EnrollmentDetailPanel
        enrollment={selected}
        token={token}
        paymentFocus
        onClose={() => setSelected(null)}
        onUpdated={(updated) => {
          setSelected(updated)
          setEnrollments((list) => list.map((e) => (e.id === updated.id ? updated : e)))
          if (updated.status !== 'pending') load()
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
        <p className="font-['Unbounded'] text-2xl font-black text-[#060e67]">{value}</p>
        <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-[#060e67]/40">{label}</p>
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-[#060e67]/60">
        <AlertCircle size={10} className="text-current" />
        {sub}
      </div>
    </div>
  )
}
