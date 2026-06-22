import { useEffect, useState } from 'react'
import { Search, Filter, RefreshCw } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { Pagination } from '../training/Pagination.jsx'
import { Loading, EmptyState } from '../training/States.jsx'
import { PageHeader, ErrorBanner } from '../../../pages/admin/training/DashboardCoursesPage.jsx'
import { SubmissionStatusBadge } from './SubmissionStatusBadge.jsx'
import { SUBMISSION_STATUS_OPTIONS } from './submissionStatus.js'
import { SubmissionDetailPanel } from './SubmissionDetailPanel.jsx'

const PAGE_SIZE = 25

export function SubmissionsPage({ config }) {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Cancellable fetch — stale responses from rapid filter/page changes are ignored.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    config.fetchFn(token, {
      page,
      pageSize: PAGE_SIZE,
      ...(status ? { status } : {}),
      ...(search.trim() ? { q: search.trim() } : {}),
    })
      .then((data) => {
        if (cancelled) return
        setItems(data.items || [])
        setTotal(data.total || 0)
        setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load submissions') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, status, search, page, reloadKey, config])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }
  const changeStatus = (v) => { setStatus(v); setPage(1) }
  const changeSearch = (v) => { setSearch(v); setPage(1) }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader title={config.title} subtitle={config.subtitle} onRefresh={reload} />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="relative flex-1">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/55">Search</label>
          <div className="group relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30 transition-colors group-focus-within:text-accent" />
            <input
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
              placeholder={config.searchPlaceholder || 'Search…'}
              className="h-14 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition-all placeholder:text-navy/40 focus:border-accent/40"
            />
          </div>
        </div>
        <div className="w-full md:w-60">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/55">Status</label>
          <div className="relative">
            <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
            <select
              value={status}
              onChange={(e) => changeStatus(e.target.value)}
              className="h-14 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition-all focus:border-accent/40"
            >
              <option value="">All statuses</option>
              {SUBMISSION_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={reload}
          className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-6 text-[11px] font-black uppercase tracking-widest text-navy/60 transition hover:border-accent hover:text-accent"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? (
          <Loading label="Loading submissions…" />
        ) : items.length === 0 ? (
          <EmptyState icon={config.icon} title="No submissions found" hint="New submissions from the website will appear here." />
        ) : (
          <>
            <p className="px-6 pt-3 text-[10px] font-bold uppercase tracking-wider text-navy/55 lg:hidden">
              Swipe sideways to see all columns →
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                  <tr>
                    {config.columns.map((c) => (
                      <th key={c.header} className="px-6 py-5">{c.header}</th>
                    ))}
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Submitted</th>
                    <th className="px-6 py-5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/30">
                  {items.map((row) => (
                    <tr key={row.id} className="group cursor-pointer transition-colors hover:bg-surface/50" onClick={() => setSelected(row)}>
                      {config.columns.map((c) => (
                        <td key={c.header} className="px-6 py-5 text-navy">{c.render(row)}</td>
                      ))}
                      <td className="px-6 py-5"><SubmissionStatusBadge status={row.status} /></td>
                      <td className="px-6 py-5 text-[12px] font-semibold text-navy/60">
                        {row.createdAt ? new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setSelected(row) }}
                          className="rounded-xl border border-accent/10 bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-accent shadow-sm transition-all hover:bg-accent hover:text-white"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t-2 border-line/50">
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {selected && (
        <SubmissionDetailPanel
          key={selected.id}
          submission={selected}
          config={config}
          token={token}
          onClose={() => setSelected(null)}
          onUpdated={(updated) => {
            setSelected(null)
            setItems((list) => list.map((it) => (it.id === updated.id ? updated : it)))
          }}
        />
      )}
    </div>
  )
}
