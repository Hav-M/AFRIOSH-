// Shared loading / empty state components for the admin dashboard, so every
// table and panel uses one consistent treatment (decorative icons aria-hidden).

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center p-20 text-center">
      <div
        className="mb-4 size-10 animate-spin rounded-full border-4 border-navy/10 border-t-accent"
        aria-hidden
      />
      <p className="text-[11px] font-black uppercase tracking-widest text-navy/60">{label}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="p-20 text-center">
      <div
        className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-surface-alt text-navy/55"
        aria-hidden
      >
        {Icon && <Icon size={28} />}
      </div>
      <p className="text-sm font-bold uppercase tracking-widest text-navy/55">{title}</p>
      {hint && <p className="mt-2 text-[12px] font-medium text-navy/55">{hint}</p>}
    </div>
  )
}
