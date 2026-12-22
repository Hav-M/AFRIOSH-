import { Link } from 'react-router-dom'
import { GraduationCap, ShieldCheck, Presentation } from 'lucide-react'
import { PORTAL_INFO } from '../../lib/authRoutes.js'

const ICONS = { learner: GraduationCap, trainer: Presentation, admin: ShieldCheck }

// Buttons to choose who is signing in (or creating an account). Each one is
// its own page, so the choice is always clear and can be bookmarked.
export function PortalSwitch({ current, portals = ['learner', 'trainer', 'admin'], mode = 'login' }) {
  return (
    <nav aria-label={mode === 'login' ? 'Sign in as' : 'Create an account as'} className="mt-6">
      <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-navy/55">
        {mode === 'login' ? 'Sign in as' : 'Create an account as'}
      </p>
      <div className={`grid gap-2 ${portals.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {portals.map((p) => {
          const Icon = ICONS[p]
          const active = p === current
          const to = mode === 'login' ? PORTAL_INFO[p].login : PORTAL_INFO[p].register
          return (
            <Link key={p} to={to} replace aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2.5 text-[13px] font-bold transition ${active ? 'border-navy bg-navy text-white shadow-md' : 'border-[rgba(6,14,103,0.12)] bg-white text-navy/70 hover:border-navy/40 hover:text-navy'}`}>
              <Icon size={18} aria-hidden />
              {PORTAL_INFO[p].label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
