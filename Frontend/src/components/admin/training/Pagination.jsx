import { ChevronLeft, ChevronRight } from 'lucide-react'

// Simple, professional offset-pagination control for admin tables.
export function Pagination({ page, pageSize, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total === 0) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const btn =
    'flex h-10 items-center gap-1.5 rounded-xl border-2 border-line bg-white px-4 text-[12px] font-bold text-navy transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-navy'

  return (
    <div className="flex flex-col items-center justify-between gap-4 px-6 py-4 sm:flex-row">
      <p className="text-[12px] font-semibold text-navy/50">
        Showing <span className="text-navy">{from}–{to}</span> of{' '}
        <span className="text-navy">{total}</span>
      </p>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={15} /> Prev
        </button>
        <span className="text-[12px] font-bold text-navy/60">
          Page {page} of {totalPages}
        </span>
        <button type="button" className={btn} disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
