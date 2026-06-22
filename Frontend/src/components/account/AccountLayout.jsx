import { NavLink } from 'react-router-dom'
import { UserCog, ClipboardList, LogOut } from 'lucide-react'
import { Navbar } from '../Navbar.jsx'
import { Footer } from '../Footer.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const TABS = [
  { to: '/account', label: 'Profile', icon: UserCog, end: true },
  { to: '/account/submissions', label: 'My Submissions', icon: ClipboardList },
]

// Shared chrome for the signed-in user area: solid navbar, page header with the
// account tabs, and a light content surface. Children render the active page.
export function AccountLayout({ children }) {
  const { user, logout } = useAuth()

  const tabClass = ({ isActive }) =>
    [
      'flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold transition',
      isActive ? 'bg-navy text-white shadow-sm' : 'text-navy/60 hover:bg-navy/[0.06] hover:text-navy',
    ].join(' ')

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <header className="border-b border-line bg-white pt-28">
        <div className="mx-auto max-w-[1100px] px-6 pb-8 sm:px-10">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">My Account</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-navy">
            {user ? `${user.firstName} ${user.lastName}` : 'Account'}
          </h1>
          <p className="mt-1 text-[13px] text-navy/55">{user?.email}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={tabClass}>
                <t.icon size={15} /> {t.label}
              </NavLink>
            ))}
            {(user?.role === 'admin' || user?.role === 'staff') && (
              <NavLink to="/dashboard" className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold text-navy/60 transition hover:bg-navy/[0.06] hover:text-navy">
                Admin Dashboard
              </NavLink>
            )}
            <button
              type="button"
              onClick={logout}
              className="ml-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold text-danger/80 transition hover:bg-danger/10 hover:text-danger"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-6 py-10 sm:px-10">{children}</main>

      <Footer />
    </div>
  )
}
