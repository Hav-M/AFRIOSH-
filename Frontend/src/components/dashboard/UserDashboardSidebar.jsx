import { NavLink } from 'react-router-dom'
import { ChevronLeft, ExternalLink, LogOut, Menu, X } from 'lucide-react'
import { useSignOut } from '../../hooks/useSignOut.js'
import { USER_DASHBOARD_NAV } from '../../pages/user/userDashboardNav.js'

export function UserDashboardSidebar({
  open, onClose, isCollapsed, onToggleCollapse, nav = USER_DASHBOARD_NAV, label = 'My Dashboard',
}) {
  const signOut = useSignOut()

  const linkClass = ({ isActive }) => [
    'flex items-center rounded-xl py-2.5 text-sm font-semibold transition',
    isActive ? 'bg-accent text-navy' : 'text-white/70 hover:bg-white/10 hover:text-white',
    isCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
  ].join(' ')

  return (
    <aside className={[
      'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/10 bg-navy transition-transform duration-300 lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full',
      isCollapsed ? 'w-72 lg:w-20' : 'w-72',
    ].join(' ')}>
      <div className={`flex h-16 shrink-0 items-center border-b border-white/10 px-4 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
          <div>
            <img src="/afriosh.png" alt="Afriosh" className="h-8 w-auto brightness-0 invert" />
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-accent/90">{label}</p>
          </div>
        )}
        <button type="button" onClick={onToggleCollapse}
          className="hidden size-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white lg:flex"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {isCollapsed ? <Menu size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button type="button" onClick={onClose}
          className="flex size-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {nav.map((group) => (
          <div key={group.group} className="mb-6">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{group.group}</p>
            )}
            <nav className="space-y-1">
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}
                  onClick={() => window.innerWidth < 1024 && onClose()}
                  title={isCollapsed ? item.label : undefined}>
                  <item.icon size={18} className="shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer"
          className={`flex items-center rounded-xl py-2.5 text-sm font-semibold text-white/60 transition hover:bg-white/10 hover:text-white ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'}`}
          title={isCollapsed ? 'View website' : undefined}>
          <ExternalLink size={18} className="shrink-0" />
          {!isCollapsed && <span>View website</span>}
        </a>
        <button type="button" onClick={signOut}
          className={`flex w-full items-center rounded-xl py-2.5 text-sm font-semibold text-danger/90 transition hover:bg-danger/10 ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'}`}
          title={isCollapsed ? 'Sign out' : undefined}>
          <LogOut size={18} className="shrink-0" />
          {!isCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
