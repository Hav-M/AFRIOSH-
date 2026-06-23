export function DashboardPageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        )}
        {title && <h1 className="font-display text-2xl font-bold text-navy">{title}</h1>}
        {description && <p className={`text-sm text-navy/55 ${title ? 'mt-1' : ''}`}>{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function DashboardCard({ children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${className}`}>
      {children}
    </div>
  )
}
