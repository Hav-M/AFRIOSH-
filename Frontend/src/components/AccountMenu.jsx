import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, LogOut, ClipboardList, LayoutDashboard, ChevronDown, BookOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useSignOut } from '../hooks/useSignOut.js'

function MenuLink({ to, icon: Icon, label, onClick }) {
  return (
    <Link to={to} onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-navy/80 transition hover:bg-navy/[0.06] hover:text-navy">
      <Icon size={15} /> {label}
    </Link>
  )
}

// Header account control for the public navbar: a "Sign In" link when logged
// out, or an avatar dropdown (My Account / My Submissions / Dashboard / Sign
// out) when logged in. Reads the unified global session.
export function AccountMenu({ overlay = false }) {
  const { isAuthenticated, user } = useAuth()
  const signOut = useSignOut()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onDown(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const outline = overlay
    ? 'border-white/30 text-white hover:bg-white/10'
    : 'border-navy/15 text-navy hover:bg-navy/[0.06]'

  if (!isAuthenticated) {
    return (
      <Link to="/login"
        className={`hidden shrink-0 items-center gap-1.5 rounded-lg border-2 px-4 py-2 text-sm font-bold transition lg:flex ${outline}`}>
        <User size={16} /> Sign In
      </Link>
    )
  }

  const isAdmin = user?.role === 'admin' || user?.role === 'staff'

  return (
    <div ref={ref} className="relative hidden lg:block">
      <button type="button" onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm font-bold transition ${outline}`}>
        <span className="grid size-7 place-items-center rounded-full bg-accent text-[12px] font-black text-white">
          {user?.firstName?.[0]?.toUpperCase() || 'U'}
        </span>
        <span className="max-w-[100px] truncate">{user?.firstName}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[70] w-56 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_50px_rgba(6,14,103,0.18)]">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-[13px] font-bold text-navy">{user.firstName} {user.lastName}</p>
            <p className="truncate text-[11px] text-navy/50">{user.email}</p>
          </div>
          <div className="p-1.5">
            <MenuLink to="/my-learning" icon={BookOpen} label="My Learning" onClick={() => setOpen(false)} />
            <MenuLink to="/account" icon={User} label="My Account" onClick={() => setOpen(false)} />
            <MenuLink to="/account/submissions" icon={ClipboardList} label="My Submissions" onClick={() => setOpen(false)} />
            {isAdmin && <MenuLink to="/dashboard" icon={LayoutDashboard} label="Admin Dashboard" onClick={() => setOpen(false)} />}
            <button type="button" onClick={() => { setOpen(false); signOut() }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-danger/80 transition hover:bg-danger/10 hover:text-danger">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
