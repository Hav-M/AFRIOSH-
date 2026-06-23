import { STATUS_LABELS } from './enrollmentConstants.js'

const colors = {
  pending: 'bg-amber-100 text-amber-800',
  payment_verified: 'bg-indigo-100 text-indigo-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  cancelled: 'bg-slate-100 text-slate-700',
  open: 'bg-emerald-100 text-emerald-800',
  full: 'bg-amber-100 text-amber-800',
}

export function StatusBadge({ status, compact = false }) {
  const cls = compact
    ? 'rounded px-1.5 py-0.5 text-[10px] font-medium'
    : 'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase'
  return (
    <span className={`${cls} ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}
