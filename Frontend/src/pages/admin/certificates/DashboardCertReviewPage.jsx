import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardCheck, Search } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { RecordReviewPanel } from '../../../components/admin/certificates/RecordReviewPanel.jsx'
import { RecordStatusBadge, ResultBadge, fmtDay, fmtDateTime } from '../../../components/certificates/certShared.jsx'
import { fetchCertRecords } from '../../../lib/certificateApi.js'

const PAGE_SIZE = 25
const TABS = [
  { key: 'submitted', label: 'Waiting for review' },
  { key: 'returned', label: 'Returned' },
  { key: 'approved', label: 'Approved' },
  { key: '', label: 'All' },
]

export function DashboardCertReviewPage() {
  const { token } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === params.get('status')) ? params.get('status') : (params.get('status') === 'all' ? '' : 'submitted')
  const openId = Number(params.get('record')) || null
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], total: 0, counts: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchCertRecords(token, { status: tab, q: search.trim(), page, pageSize: PAGE_SIZE })
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load results') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, tab, search, page, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  const setTab = (key) => { setLoading(true); setPage(1); setParams({ status: key || 'all' }) }
  const open = (id) => setParams({ status: tab || 'all', record: String(id) })
  const close = () => setParams({ status: tab || 'all' })
  const counts = data.counts || {}

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="Review results"
        subtitle="Results submitted by trainers. Open one to check it, edit it, or return it to the trainer with a comment. Nothing is sent to a trainee before approval."
        onRefresh={() => { setLoading(true); reload() }}
      />
      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Status">
          {TABS.map((t) => {
            const active = tab === t.key
            const count = t.key ? counts[t.key] : (counts.submitted || 0) + (counts.returned || 0) + (counts.approved || 0)
            return (
              <button key={t.label} type="button" role="tab" aria-selected={active} onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] font-black uppercase tracking-wider transition ${active ? 'bg-navy text-white' : 'border-2 border-line bg-white text-navy/60 hover:border-navy hover:text-navy'}`}>
                {t.label}
                <span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-white/15' : t.key === 'submitted' && count ? 'bg-amber-100 text-amber-700' : 'bg-navy/5'}`}>{count || 0}</span>
              </button>
            )
          })}
        </div>
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); setLoading(true) }} aria-label="Search results"
            placeholder="Trainee, email, company, training…"
            className="h-12 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40" />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? <Loading label="Loading results…" /> : data.items.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title={tab === 'submitted' ? 'Nothing waiting for review' : 'No results found'} hint="Results appear here when trainers submit them." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                  <tr><th className="px-6 py-5">Trainee</th><th className="px-6 py-5">Training</th><th className="px-6 py-5">Trainer</th><th className="px-6 py-5">Result</th><th className="px-6 py-5">Submitted</th><th className="px-6 py-5">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-line/30">
                  {data.items.map((r) => (
                    <tr key={r.id} onClick={() => open(r.id)} className="cursor-pointer transition-colors hover:bg-surface/60">
                      <td className="px-6 py-4">
                        <button type="button" onClick={(e) => { e.stopPropagation(); open(r.id) }} className="text-left font-bold text-navy hover:text-accent">{r.traineeName}</button>
                        <span className="block text-[11px] text-navy/50">{r.company}</span>
                      </td>
                      <td className="px-6 py-4 text-navy/70">{r.trainingName}<span className="block text-[11px] text-navy/45">{r.location} · {fmtDay(r.trainingDate)}</span></td>
                      <td className="px-6 py-4 text-navy/70">{r.trainerName}</td>
                      <td className="px-6 py-4"><ResultBadge result={r.result} /></td>
                      <td className="px-6 py-4 text-[12px] font-semibold text-navy/60">{fmtDateTime(r.submittedAt)}</td>
                      <td className="px-6 py-4"><RecordStatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t-2 border-line/50">
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={(p) => { setPage(p); setLoading(true) }} />
            </div>
          </>
        )}
      </div>

      {openId && <RecordReviewPanel key={openId} token={token} recordId={openId} onClose={close} onChanged={reload} />}
    </div>
  )
}
