import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getUserPageTitle } from '../../pages/user/userDashboardNav.js'

export function UserDashboardHeader({ onMenuClick, label = 'My Dashboard', getTitle = getUserPageTitle }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const title = getTitle(pathname)

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onMenuClick}
            className="flex size-10 items-center justify-center rounded-xl text-navy transition hover:bg-surface lg:hidden"
            aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">{label}</p>
            <h1 className="font-display text-lg font-bold leading-tight text-navy">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-navy">{user?.firstName} {user?.lastName}</p>
            <p className="text-[11px] text-navy/45">{user?.email}</p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-navy font-display text-sm font-bold text-white">
            {user?.firstName?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  )
}
