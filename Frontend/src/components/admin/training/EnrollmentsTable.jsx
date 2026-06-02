import { StatusBadge } from './StatusBadge.jsx'
import { PAYMENT_METHOD_LABELS } from './enrollmentConstants.js'
import { MoreHorizontal, ExternalLink, User } from 'lucide-react'

export function EnrollmentsTable({ enrollments, loading, onSelect, actionLabel = 'Review' }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center">
        <div className="mb-4 size-10 animate-spin rounded-full border-4 border-[#060e67]/10 border-t-[#060e67]" />
        <p className="text-[11px] font-black uppercase tracking-widest text-[#060e67]/30">Syncing database...</p>
      </div>
    )
  }

  if (enrollments.length === 0) {
    return (
      <div className="p-20 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#f4f7fc] text-[#060e67]/20">
          <User size={28} />
        </div>
        <p className="text-sm font-bold text-[#060e67]/50 uppercase tracking-widest">No matching records found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="border-b border-[#dde5f0]/50 bg-[#f8faff] text-[10px] font-black uppercase tracking-[0.2em] text-[#060e67]/35">
          <tr>
            <th className="px-6 py-5">Reference</th>
            <th className="px-6 py-5">Trainee Profile</th>
            <th className="px-6 py-5">Target Program</th>
            <th className="px-6 py-5">Verification</th>
            <th className="px-6 py-5">Status</th>
            <th className="px-6 py-5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#dde5f0]/30">
          {enrollments.map((row) => (
            <tr key={row.id} className="group transition-colors hover:bg-[#f8faff]/50">
              <td className="px-6 py-6 font-['Unbounded'] text-[11px] font-bold text-[#060e67]/40 group-hover:text-[#060e67]">
                <span className="opacity-50">#</span>{row.referenceCode}
              </td>
              <td className="px-6 py-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#060e67]/5 text-[#060e67]/30 group-hover:bg-[#060e67] group-hover:text-white transition-all">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="font-['Unbounded'] text-[13px] font-bold text-[#060e67] transition-all group-hover:translate-x-0.5">{row.firstName} {row.lastName}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#060e67]/40 transition-all group-hover:translate-x-0.5 group-hover:text-[#060e67]/60">{row.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-6">
                <div>
                  <p className="font-bold text-[#060e67]">{row.courseTitle}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#060e67]/35">
                    {row.sessionStartsAt ? new Date(row.sessionStartsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Flexible'} · {row.sessionStartsAt ? new Date(row.sessionStartsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Unscheduled'}
                  </p>
                </div>
              </td>
              <td className="px-6 py-6">
                <div className="flex items-center gap-2">
                  <div className={`size-3 rounded-full ${row.proofFilePath ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-slate-200'}`} />
                  <div>
                    <p className="text-[12px] font-bold text-[#060e67]">{PAYMENT_METHOD_LABELS[row.paymentMethod] || row.paymentMethod}</p>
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
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-[#fa7304] shadow-sm border border-[#fa7304]/10 transition-all hover:bg-[#fa7304] hover:text-white"
                >
                   {actionLabel} <ExternalLink size={12} strokeWidth={3} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
