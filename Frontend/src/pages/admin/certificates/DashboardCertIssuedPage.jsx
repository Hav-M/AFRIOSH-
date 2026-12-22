import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Award, Search } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { RecordReviewPanel } from '../../../components/admin/certificates/RecordReviewPanel.jsx'
import { CertStatusBadge } from '../../../components/admin/certificates/IssuedSection.jsx'
import { fmtDay, fmtDateTime } from '../../../components/certificates/certShared.jsx'
import { fetchCertRecords } from '../../../lib/certificateApi.js'

const PAGE_SIZE = 25
const TABS = [
  { key: '', label: 'All' },
  { key: 'valid', label: 'Valid' },
  { key: 'expired', label: 'Expired' },
  { key: 'revoked', label: 'Revoked' },
]
const EMAIL_LABEL = { sent: 'Sent', failed: 'Failed', not_configured: 'Not sent', pending: 'Sending' }
const EMAIL_CLS = { sent: 'text-emerald-700', failed: 'text-red-700', not_configured: 'text-amber-700', pending: 'text-navy/60' }

export function DashboardCertIssuedPage() {
  const { token } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === params.get('certStatus')) ? params.get('certStatus') : ''
  const openId = Number(params.get('record')) || null
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], total: 0, certCounts: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchCertRecords(token, { issued: '1', certStatus: tab, q: search.trim(), page, pageSize: PAGE_SIZE })
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load certificates') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, tab, search, page, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  const keep = (extra = {}) => ({ ...(tab ? { certStatus: tab } : {}), ...extra })
  const c = data.certCounts || {}

  return (
    <div className="space-y-8 pb-20">
      <PageHeader title="Issued certificates" subtitle="Every certificate issued, with its status. Open one to view the PDF, resend the email, correct it or revoke it." onRefresh={() => { setLoading(true); reload() }} />
      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Certificate status">
          {TABS.map((t) => {
            const active = tab === t.key
            const count = t.key ? c[t.key] : (c.valid || 0) + (c.expired || 0) + (c.revoked || 0)
            return (
              <button key={t.label} type="button" role="tab" aria-selected={active}
                onClick={() => { setLoading(true); setPage(1); setParams(t.key ? { certStatus: t.key } : {}) }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] font-black uppercase tracking-wider transition ${active ? 'bg-navy text-white' : 'border-2 border-line bg-white text-navy/60 hover:border-navy hover:text-navy'}`}>
                {t.label}<span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-white/15' : 'bg-navy/5'}`}>{count || 0}</span>
              </button>
            )
          })}
        </div>
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); setLoading(true) }} aria-label="Search certificates"
            placeholder="Number, trainee, company, training…"
            className="h-12 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40" />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? <Loading label="Loading certificates…" /> : data.items.length === 0 ? (
          <EmptyState icon={Award} title="No certificates found" hint="Certificates appear here when a passed result is approved." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                  <tr><th className="px-6 py-5">Certificate no.</th><th className="px-6 py-5">Trainee</th><th className="px-6 py-5">Training</th><th className="px-6 py-5">Approved</th><th className="px-6 py-5">Expiry</th><th className="px-6 py-5">Status</th><th className="px-6 py-5">Email</th></tr>
                </thead>
                <tbody className="divide-y divide-line/30">
                  {data.items.map((r) => (
                    <tr key={r.id} onClick={() => setParams(keep({ record: String(r.id) }))} className="cursor-pointer transition-colors hover:bg-surface/60">
                      <td className="px-6 py-4">
                        <button type="button" onClick={(e) => { e.stopPropagation(); setParams(keep({ record: String(r.id) })) }} className="font-bold text-navy hover:text-accent">{r.certificateNumber}</button>
                      </td>
                      <td className="px-6 py-4 font-semibold text-navy">{r.traineeName}<span className="block text-[11px] font-normal text-navy/50">{r.company}</span></td>
                      <td className="px-6 py-4 text-navy/70">{r.trainingName}</td>
                      <td className="px-6 py-4 text-[12px] font-semibold text-navy/60">{fmtDateTime(r.approvedAt)}</td>
                      <td className="px-6 py-4 text-[12px] font-semibold text-navy/70">{r.noExpiry ? 'No expiry' : fmtDay(r.expiryDate)}</td>
                      <td className="px-6 py-4"><CertStatusBadge status={r.certificateStatus} /></td>
                      <td className={`px-6 py-4 text-[12px] font-bold ${EMAIL_CLS[r.emailStatus] || 'text-navy/50'}`}>{EMAIL_LABEL[r.emailStatus] || '—'}</td>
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

      {openId && <RecordReviewPanel key={openId} token={token} recordId={openId} onClose={() => setParams(keep())} onChanged={reload} />}
    </div>
  )
}
