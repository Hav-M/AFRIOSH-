/**
 * Branded Afriosh loader — use across fullscreen gates, sections, buttons, and overlays.
 */
export function AppLoader({
  variant = 'section',
  label = 'Loading',
  className = '',
}) {
  const spinner = (
    <div className="loader-orbit relative size-16" aria-hidden>
      <span className="loader-orbit-ring loader-orbit-ring-a" />
      <span className="loader-orbit-ring loader-orbit-ring-b" />
      <span className="loader-orbit-core" />
    </div>
  )

  const labelEl = label ? (
    <p className="loader-label mt-5 text-[11px] font-black uppercase tracking-[0.28em] text-sky/70">
      {label}
    </p>
  ) : null

  if (variant === 'inline') {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
        <span className="loader-orbit relative size-4 shrink-0">
          <span className="loader-orbit-ring loader-orbit-ring-a !border-[2px]" />
          <span className="loader-orbit-core !size-1.5" />
        </span>
        {label && <span className="text-[12px] font-semibold text-navy/60">{label}</span>}
      </span>
    )
  }

  if (variant === 'overlay') {
    return (
      <div
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/75 backdrop-blur-sm ${className}`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        {spinner}
        {labelEl}
      </div>
    )
  }

  if (variant === 'fullscreen') {
    return (
      <div
        className={`loader-screen fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy ${className}`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="loader-screen-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="loader-screen-glow pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-accent/20 blur-3xl" aria-hidden />
        <div className="relative flex flex-col items-center">
          {spinner}
          {labelEl}
        </div>
      </div>
    )
  }

  // section (default)
  return (
    <div
      className={`flex flex-col items-center justify-center p-16 text-center ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {spinner}
      {labelEl}
    </div>
  )
}
