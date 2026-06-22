import { Link } from 'react-router-dom'

// Shared navy backdrop + centered card slot for the public auth pages
// (register / forgot / reset), matching the existing LoginPage look.
export function AuthShell({ children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-4 py-10">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(250,115,4,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_100%,rgba(72,81,185,0.35),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_0%_80%,rgba(72,81,185,0.25),transparent_45%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(232,242,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(232,242,255,0.8) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#4851b9]/20" />
        <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/10" />
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        {children}
        <p className="mt-6 text-center">
          <Link to="/" className="text-xs font-medium text-sky/60 transition hover:text-accent">
            ← Back to website
          </Link>
        </p>
      </div>
    </div>
  )
}

// Reusable field used by the auth forms below.
export function AuthField({ id, label, type = 'text', value, onChange, placeholder, required, icon: Icon, right }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-navy/70">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/70">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
        <input
          id={id}
          name={id}
          type={type}
          placeholder={placeholder}
          required={required}
          value={value}
          onChange={onChange}
          className={`h-12 w-full rounded-xl border border-[rgba(6,14,103,0.12)] bg-white ${Icon ? 'pl-11' : 'pl-4'} pr-11 text-sm text-navy shadow-sm outline-none transition placeholder:text-navy/65 focus:border-accent/50 focus:ring-2 focus:ring-accent/15`}
        />
        {right}
      </div>
    </div>
  )
}
