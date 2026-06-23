import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote, TrendingUp, Clock, CheckCircle2, XCircle, CreditCard,
  Smartphone, Building2, ArrowRight,
} from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchFinanceStats } from '../../../lib/trainingApi.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'
import { PAYMENT_METHOD_LABELS } from '../../../components/admin/training/enrollmentConstants.js'

const METHOD_ICONS = { bank: Building2, mobile: Smartphone, chapa: CreditCard }

function fmtMoney(amount, currency = 'ETB') {
  if (amount == null) return '—'
  return `${currency} ${Number(amount).toLocaleString()}`
}

export function DashboardFinancePage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchFinanceStats(token)
      .then((res) => { if (!cancelled) { setData(res); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load finance data') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const summary = data?.summary
  const maxMonthRevenue = Math.max(...(data?.revenueByMonth?.map((m) => m.revenue) || [1]), 1)

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Finance"
        subtitle="Platform revenue, payment activity, and enrollment financials."
        onRefresh={reload}
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {loading && !data ? (
        <p className="text-sm text-navy/50">Loading financial data…</p>
      ) : summary && (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <FinanceCard label="Total revenue" value={fmtMoney(summary.totalRevenue)} icon={TrendingUp} color="emerald" sub="Verified enrollments" />
            <FinanceCard label="Pending verification" value={summary.pendingCount} icon={Clock} color="amber" sub={`+${summary.pendingThisWeek} this week`} />
            <FinanceCard label="Approved enrollments" value={summary.approvedCount} icon={CheckCircle2} color="blue" sub="Payment confirmed" />
            <FinanceCard label="Cancelled / rejected" value={summary.cancelledCount} icon={XCircle} color="rose" sub="Not counted in revenue" />
          </div>

          {summary.pendingCount > 0 && (
            <Link to="/dashboard/training/enrollments?status=pending"
              className="flex items-center justify-between rounded-2xl border-2 border-amber-200 bg-amber-50 px-6 py-4 text-sm font-bold text-amber-900 transition hover:border-amber-300">
              <span>{summary.pendingCount} enrollment{summary.pendingCount !== 1 ? 's' : ''} awaiting payment verification</span>
              <ArrowRight size={18} />
            </Link>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[28px] border-2 border-line/50 bg-white p-6 shadow-sm">
              <h3 className="font-display text-sm font-bold text-navy">Revenue by month</h3>
              <p className="mt-1 text-xs text-navy/50">Last 6 months (verified payments)</p>
              <div className="mt-6 flex items-end gap-3 h-48">
                {(data.revenueByMonth || []).map((m) => {
                  const pct = maxMonthRevenue > 0 ? m.revenue / maxMonthRevenue : 0
                  const barHeight = Math.max(Math.round(pct * 160), m.revenue > 0 ? 8 : 4)
                  const [, monthNum] = m.month.split('-')
                  const label = new Date(2000, Number(monthNum) - 1).toLocaleString('en', { month: 'short' })
                  return (
                    <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-[10px] font-bold text-navy/45 min-h-[14px]">{m.revenue > 0 ? fmtMoney(m.revenue) : ''}</span>
                      <div className="w-full rounded-t-lg bg-accent transition-all" style={{ height: `${barHeight}px` }} />
                      <span className="text-[10px] font-black uppercase text-navy/55">{label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-[28px] border-2 border-line/50 bg-white p-6 shadow-sm">
              <h3 className="font-display text-sm font-bold text-navy">By payment channel</h3>
              <div className="mt-6 space-y-4">
                {(data.revenueByMethod || []).map(({ method, count, revenue }) => {
                  const Icon = METHOD_ICONS[method] || Banknote
                  const total = summary.totalRevenue || 1
                  const pct = Math.round((revenue / total) * 100) || 0
                  return (
                    <div key={method}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-semibold text-navy">
                          <Icon size={16} className="text-accent" />
                          {PAYMENT_METHOD_LABELS[method] || method}
                        </span>
                        <span className="font-bold text-navy">{fmtMoney(revenue)} · {count} tx</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                        <div className="h-full rounded-full bg-navy transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border-2 border-line/50 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-line px-6 py-4">
              <h3 className="font-display text-sm font-bold text-navy">Recent verified payments</h3>
            </div>
            {(data.recentTransactions || []).length === 0 ? (
              <p className="p-6 text-sm text-navy/50">No verified payments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface/50 text-[10px] font-black uppercase tracking-widest text-navy/45">
                      <th className="px-6 py-3">Reference</th>
                      <th className="px-6 py-3">Trainee</th>
                      <th className="px-6 py-3">Course</th>
                      <th className="px-6 py-3">Amount</th>
                      <th className="px-6 py-3">Method</th>
                      <th className="px-6 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.recentTransactions.map((tx) => (
                      <tr key={tx.id} className="text-navy/80">
                        <td className="px-6 py-3 font-mono text-xs">{tx.referenceCode}</td>
                        <td className="px-6 py-3 font-semibold">{tx.traineeName}</td>
                        <td className="px-6 py-3">{tx.courseTitle}</td>
                        <td className="px-6 py-3 font-bold">{fmtMoney(tx.amount, tx.currency)}</td>
                        <td className="px-6 py-3">{tx.paymentMethodName || PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod}</td>
                        <td className="px-6 py-3 text-navy/55">{tx.reviewedAt ? new Date(tx.reviewedAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function FinanceCard({ label, value, icon: Icon, color, sub }) {
  const colors = {
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
  }
  return (
    <div className={`rounded-[28px] border-2 p-6 ${colors[color]}`}>
      <Icon size={24} />
      <p className="mt-4 font-display text-2xl font-black text-navy">{value}</p>
      <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-navy/55">{label}</p>
      <p className="mt-3 text-[10px] font-bold text-navy/45">{sub}</p>
    </div>
  )
}
