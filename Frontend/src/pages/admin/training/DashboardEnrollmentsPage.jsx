import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, Hash, UserCheck, ShieldAlert, GraduationCap, ArrowRight } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchEnrollments } from '../../../lib/trainingApi.js'
import { EnrollmentDetailPanel } from '../../../components/admin/training/EnrollmentDetailPanel.jsx'
import { EnrollmentsTable } from '../../../components/admin/training/EnrollmentsTable.jsx'
import { STATUS_OPTIONS } from '../../../components/admin/training/enrollmentConstants.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

export function DashboardEnrollmentsPage() {
  const { token } = useAuth()
  const [searchParams] = useSearchParams()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') || '')

  useEffect(() => {
    const s = searchParams.get('status')
    if (s != null) setStatusFilter(s)
  }, [searchParams])
  
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const rows = await fetchEnrollments(token, {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(search.trim() ? { q: search.trim() } : {}),
      })
      setEnrollments(rows)
    } catch (err) {
      setError(err.message || 'Failed to load enrollments')
    } finally {
      setLoading(false)
    }
  }, [token, statusFilter, search])

  useEffect(() => { load() }, [load])

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Student Registry"
        subtitle="Comprehensive trainee database — track progress, verify credentials, and manage seat allocations."
        onRefresh={load}
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Registry Hero Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <RegistryHero 
          icon={GraduationCap} 
          title="Total Admissions" 
          count={enrollments.length} 
          color="blue" 
          sub="Across all active programs"
        />
        <RegistryHero 
          icon={UserCheck} 
          title="Verified Status" 
          count={enrollments.filter(e => e.status === 'completed').length} 
          color="emerald" 
          sub="Trainees with active seats"
        />
        <RegistryHero 
          icon={ShieldAlert} 
          title="Pending Action" 
          count={enrollments.filter(e => e.status === 'pending').length} 
          color="amber" 
          sub="Requires administrative review"
        />
      </div>

      {/* Control Interface */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-6 md:flex-row md:items-end">
          <div className="relative flex-1">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Registry Keyword</label>
            <div className="group relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/20 transition-colors group-focus-within:text-[#fa7304]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load()}
                placeholder="Search by ID, name, or email..."
                className="h-14 w-full rounded-2xl border-2 border-[#dde5f0] bg-white px-12 text-sm font-semibold text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/30 focus:border-[#fa7304]/40"
              />
            </div>
          </div>

          <div className="w-full md:w-64">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Filter by Status</label>
            <div className="relative">
              <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/30" />
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-14 w-full appearance-none rounded-2xl border-2 border-[#dde5f0] bg-white pl-11 pr-4 text-sm font-bold text-[#060e67] outline-none transition-all focus:border-[#fa7304]/40"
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
            onClick={load}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-[#dde5f0] bg-white px-6 text-[11px] font-black uppercase tracking-widest text-[#060e67]/60 transition hover:border-[#fa7304] hover:text-[#fa7304]"
          >
            <Hash size={18} /> Sync Registry
          </button>
        </div>
      </div>

      {/* Main Registry Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-[#dde5f0]/50 bg-white shadow-xl shadow-[#060e67]/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-[#060e67]" />
        <EnrollmentsTable
          enrollments={enrollments}
          loading={loading}
          onSelect={setSelected}
        />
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
    blue: 'bg-[#060e67] text-white',
    emerald: 'bg-emerald-600 text-white',
    amber: 'bg-[#fa7304] text-white',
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
          <h3 className="font-['Unbounded'] text-4xl font-black">{count}</h3>
          <ArrowRight size={18} className="translate-x-0 opacity-0 transition-all group-hover:translate-x-2 group-hover:opacity-100" />
        </div>
        <p className="mt-4 text-xs font-semibold text-white/60">{sub}</p>
      </div>
    </div>
  )
}
