import { StatusBadge } from './StatusBadge.jsx'
import { PAYMENT_METHOD_LABELS } from './enrollmentConstants.js'
import { ChevronRight } from 'lucide-react'

function formatSession(startsAt) {
  if (!startsAt) return { date: 'Flexible', time: '—' }
  const d = new Date(startsAt)
  return {
    date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }
}

export function EnrollmentsTable({ enrollments, loading, onSelect, actionLabel = 'Open' }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 px-4 py-12 text-[13px] text-navy/45">
        <div className="size-4 animate-spin rounded-full border-2 border-navy/10 border-t-accent" aria-hidden />
        Loading enrollments…
      </div>
    )
  }

  if (enrollments.length === 0) {
    return (
      <div className="px-4 py-12 text-center text-[13px] text-navy/45">
        No enrollments match your filters
      </div>
    )
  }

  return (
    <>
      <p className="border-b border-line bg-surface/80 px-4 py-2 text-[11px] text-navy/45 lg:hidden">
        Swipe sideways to see all columns →
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface/80 text-[11px] font-medium uppercase tracking-wide text-navy/50">
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Ref</th>
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Trainee</th>
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Program</th>
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Session</th>
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Payment</th>
              <th className="whitespace-nowrap px-4 py-2.5 font-medium">Status</th>
              <th className="w-10 px-2 py-2.5" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {enrollments.map((row, idx) => {
              const session = formatSession(row.sessionStartsAt)
              const hasProof = Boolean(row.proofFilePath)
              const paymentLabel =
                row.paymentMethodName ||
                PAYMENT_METHOD_LABELS[row.paymentMethod] ||
                row.paymentMethod ||
                '—'

              return (
                <tr
                  key={row.id}
                  className={`group cursor-pointer border-b border-line/70 transition-colors last:border-b-0 hover:bg-accent/[0.04] ${
                    idx % 2 === 1 ? 'bg-surface/30' : 'bg-white'
                  }`}
                  onClick={() => onSelect(row)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelect(row)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open enrollment ${row.referenceCode}`}
                >
                  <td className="whitespace-nowrap px-4 py-2.5 align-middle">
                    <span className="font-mono text-[12px] text-navy/55">#{row.referenceCode}</span>
                  </td>
                  <td className="px-4 py-2.5 align-middle">
                    <p className="text-[13px] font-medium leading-snug text-navy">
                      {row.firstName} {row.lastName}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-navy/45">{row.email}</p>
                  </td>
                  <td className="px-4 py-2.5 align-middle">
                    <p className="max-w-[220px] truncate text-[13px] text-navy">{row.courseTitle}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 align-middle">
                    <p className="text-[12px] text-navy/70">{session.date}</p>
                    <p className="text-[11px] text-navy/40">{session.time}</p>
                  </td>
                  <td className="px-4 py-2.5 align-middle">
                    <div className="flex items-center gap-2">
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${hasProof ? 'bg-emerald-500' : 'bg-navy/20'}`}
                        title={hasProof ? 'Proof uploaded' : 'No proof'}
                      />
                      <div>
                        <p className="text-[12px] text-navy/75">{paymentLabel}</p>
                        {hasProof && (
                          <p className="text-[10px] font-medium text-emerald-600">Proof on file</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 align-middle">
                    <StatusBadge status={row.status} compact />
                  </td>
                  <td className="px-2 py-2.5 align-middle text-right">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelect(row) }}
                      className="inline-flex size-7 items-center justify-center rounded-md text-navy/35 transition hover:bg-navy/5 hover:text-accent"
                      title={actionLabel}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
