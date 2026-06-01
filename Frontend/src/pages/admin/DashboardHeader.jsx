import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  ChevronDown, 
  LogOut, 
  Menu, 
  User, 
  Bell, 
  Search, 
  Globe,
  Settings,
  Shield
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export function DashboardHeader({ onMenuClick, isCollapsed }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
        setNotificationsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Admin'

  return (
    <header className="sticky top-0 z-30">
      <div className="flex h-20 items-center justify-between rounded-3xl border border-[#dde5f0]/60 bg-white/80 px-6 backdrop-blur-md shadow-sm shadow-[#060e67]/5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex size-10 items-center justify-center rounded-xl text-[#060e67] transition-colors hover:bg-[#f4f7fc] lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          
          <div className="hidden relative max-w-sm lg:block">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#060e67]/30">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Search dashboard..." 
              className="h-11 w-[300px] rounded-xl border border-[#dde5f0]/60 bg-[#f4f7fc]/50 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-[#fa7304]/30 focus:bg-white focus:ring-4 focus:ring-[#fa7304]/5"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border-r border-[#dde5f0] pr-3 mr-1">
            <button className="flex size-10 items-center justify-center rounded-xl text-[#060e67]/60 transition-all hover:bg-[#f4f7fc] hover:text-[#fa7304]" title="View Live Website">
              <Globe size={18} />
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative flex size-10 items-center justify-center rounded-xl text-[#060e67]/60 transition-all hover:bg-[#f4f7fc] hover:text-[#fa7304]"
                title="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-2.5 top-2.5 flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#fa7304] opacity-75"></span>
                  <span className="relative inline-flex size-2 rounded-full bg-[#fa7304]"></span>
                </span>
              </button>
            </div>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-3 rounded-2xl border border-transparent bg-[#f4f7fc]/50 p-1.5 pr-4 transition-all hover:bg-white hover:border-[#fa7304]/30 hover:shadow-lg hover:shadow-[#060e67]/5"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#060e67] to-[#4851b9] text-white shadow-md">
                <span className="text-xs font-bold">{displayName.charAt(0)}</span>
              </div>
              <div className="hidden text-left lg:block">
                <p className="text-xs font-bold leading-none text-[#060e67]">{displayName}</p>
                <p className="mt-1 text-[10px] font-medium leading-none text-[#060e67]/50 uppercase tracking-wider">{user?.role || 'Administrator'}</p>
              </div>
              <ChevronDown size={14} className={`text-[#060e67]/30 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-[#dde5f0]/60 bg-white p-1.5 shadow-xl shadow-[#060e67]/10 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="mb-1 px-3 py-3 border-b border-[#dde5f0]/40">
                  <p className="text-sm font-bold text-[#060e67]">{displayName}</p>
                  <p className="text-xs text-[#060e67]/50">{user?.email}</p>
                </div>
                
                <div className="space-y-0.5">
                  <Link
                    to="/dashboard/settings"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#060e67]/70 transition-colors hover:bg-[#f4f7fc] hover:text-[#060e67]"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings size={16} />
                    Settings
                  </Link>
                  <Link
                    to="/dashboard/security"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#060e67]/70 transition-colors hover:bg-[#f4f7fc] hover:text-[#060e67]"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Shield size={16} />
                    Security
                  </Link>
                  <Link
                    to="/"
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#060e67]/70 transition-colors hover:bg-[#f4f7fc] hover:text-[#060e67]"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Globe size={16} />
                    View Website
                  </Link>
                </div>

                <div className="mt-1 border-t border-[#dde5f0]/40 pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#fa1823] transition-colors hover:bg-[#fa1823]/5"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
