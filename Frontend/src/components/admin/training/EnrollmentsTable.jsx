import { StatusBadge } from './StatusBadge.jsx'
import { PAYMENT_METHOD_LABELS } from './enrollmentConstants.js'
import { ExternalLink, User } from 'lucide-react'
import { Loading, EmptyState } from './States.jsx'

export function EnrollmentsTable({ enrollments, loading, onSelect, actionLabel = 'Review' }) {
  if (loading) return <Loading label="Loading records…" />

  if (enrollments.length === 0) {
    return <EmptyState icon={User} title="No matching records found" />
  }

  return (
    <>
      <p className="px-6 pt-3 text-[10px] font-bold uppercase tracking-wider text-navy/55 lg:hidden">
        Swipe sideways to see all columns →
      </p>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
          <tr>
            <th className="px-6 py-5">Reference</th>
            <th className="px-6 py-5">Trainee Profile</th>
            <th className="px-6 py-5">Target Program</th>
            <th className="px-6 py-5">Verification</th>
            <th className="px-6 py-5">Status</th>
            <th className="px-6 py-5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line/30">
          {enrollments.map((row) => (
            <tr key={row.id} className="group transition-colors hover:bg-surface/50">
              <td className="px-6 py-6 font-display text-[11px] font-bold text-navy/70 group-hover:text-navy">
                <span className="opacity-50">#</span>{row.referenceCode}
              </td>
              <td className="px-6 py-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/60 group-hover:bg-navy group-hover:text-white transition-all">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="font-display text-[13px] font-bold text-navy transition-all group-hover:translate-x-0.5">{row.firstName} {row.lastName}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-navy/70 transition-all group-hover:translate-x-0.5 group-hover:text-navy/60">{row.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-6">
                <div>
                  <p className="font-bold text-navy">{row.courseTitle}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-navy/65">
                    {row.sessionStartsAt ? new Date(row.sessionStartsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Flexible'} · {row.sessionStartsAt ? new Date(row.sessionStartsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Unscheduled'}
                  </p>
                </div>
              </td>
              <td className="px-6 py-6">
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${row.proofFilePath ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-slate-200'}`} />
                  <div>
                    <p className="text-[12px] font-bold text-navy">
                      {row.paymentMethodName || PAYMENT_METHOD_LABELS[row.paymentMethod] || row.paymentMethod}
                    </p>
                    {row.proofFilePath && (
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600">Proof uploaded</p>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-6"><StatusBadge status={row.status} /></td>
              <td className="px-6 py-6 text-right">
                <button
                  type="button"
                  onClick={() => onSelect(row)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-accent shadow-sm border border-accent/10 transition-all hover:bg-accent hover:text-white"
                >
                   {actionLabel} <ExternalLink size={12} strokeWidth={3} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  )
}
