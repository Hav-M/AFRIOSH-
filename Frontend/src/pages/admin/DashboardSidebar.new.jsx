import { NavLink } from 'react-router-dom'
import {
  BookOpen,
  LayoutDashboard,
  Settings,
  X,
  ChevronRight,
  ShieldCheck,
  Briefcase,
  Users,
  LogOut,
  ChevronLeft,
  Menu
} from 'lucide-react'
import { assets } from '../../constants/figmaAssets.js'
import { useAuth } from '../../context/AuthContext.jsx'

const navItems = [
  { group: 'Main', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/trainings', label: 'Trainings', icon: BookOpen },
    { to: '/dashboard/consulting', label: 'Consulting', icon: Briefcase },
  ]},
  { group: 'Management', items: [
    { to: '/dashboard/users', label: 'Team', icon: Users },
    { to: '/dashboard/security', label: 'Security', icon: ShieldCheck },
  ]},
  { group: 'System', items: [
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ]}
]

export function DashboardSidebar({ open, onClose, isCollapsed, onToggleCollapse }) {
  const { logout } = useAuth()

  const linkClass = ({ isActive }) => [
    'group flex items-center rounded-xl p-2.5 text-sm font-medium transition-all duration-300 relative',
    isActive
      ? 'bg-[#fa7304] text-[#060e67] shadow-[0_4px_12px_rgba(250,115,4,0.3)]'
      : 'text-[#c7dbf4]/70 hover:bg-white/5 hover:text-white',
    isCollapsed ? 'justify-center mx-auto w-12' : 'justify-between px-3'
  ].join(' ')

  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/10 bg-[#060e67] shadow-2xl transition-all duration-500 ease-in-out lg:m-4 lg:rounded-[2.5rem]',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-20' : 'lg:w-72',
      ].join(' ')}
    >
      <div className={`flex h-24 items-center overflow-hidden px-6 transition-all duration-500 ${isCollapsed ? 'justify-center px-0' : 'justify-between'}`}>
        {!isCollapsed && (
          <div className="flex items-center gap-3 animate-in fade-in zoom-in duration-500">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#fa7304] to-[#ff914d] shadow-lg shadow-[#fa7304]/20">
               <img src={assets.logo} alt="" className="h-6 w-auto object-contain brightness-0 invert" />
            </div>
            <div className="flex flex-col">
              <span className="block font-['Unbounded'] text-sm font-bold tracking-tight text-white leading-none">AFRIOSH</span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#fa7304] leading-none">Admin</span>
            </div>
          </div>
        )}
        
        {isCollapsed && (
           <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#fa7304] to-[#ff914d] shadow-lg shadow-[#fa7304]/20 animate-in fade-in zoom-in duration-500">
              <img src={assets.logo} alt="" className="h-8 w-auto object-contain brightness-0 invert" />
           </div>
        )}

        {/* Toggle Button Positioned Absoultely so it doesn't jump as much during transition */}
        {!isCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex size-9 items-center justify-center rounded-xl bg-white/5 text-[#c7dbf4]/50 transition-all hover:bg-[#fa7304] hover:text-[#060e67] group"
          >
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-0.5" />
          </button>
        )}
        
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-xl p-2.5 text-[#c7dbf4]/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={24} />
        </button>
      </div>

      {isCollapsed && (
        <div className="flex justify-center py-4">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:flex size-10 items-center justify-center rounded-xl bg-white/5 text-[#c7dbf4]/50 transition-all hover:bg-[#fa7304] hover:text-[#060e67] group"
          >
            <Menu size={18} />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 scrollbar-hide">
        <div className="space-y-8">
          {navItems.map((group) => (
            <div key={group.group} className="space-y-3">
              <h3 className={`px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#c7dbf4]/30 transition-all duration-300 ${isCollapsed ? 'opacity-0 h-0 overflow-hidden select-none' : 'opacity-100'}`}>
                {group.group}
              </h3>
              <nav className="space-y-1.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={linkClass}
                    onClick={() => window.innerWidth < 1024 && onClose()}
                    title={isCollapsed ? item.label : ''}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={20} strokeWidth={2} className={`shrink-0 transition-transform ${!isCollapsed && 'group-hover:scale-110'}`} />
                      <span className={`transition-all duration-500 whitespace-nowrap ${isCollapsed ? 'opacity-0 scale-95 origin-left w-0 overflow-hidden' : 'opacity-100 scale-100'}`}>
                        {item.label}
                      </span>
                    </div>
                    {!isCollapsed && (
                      <ChevronRight size={14} className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-50" />
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto border-t border-white/5 p-4">
        <div className={`rounded-2xl transition-all duration-500 ${isCollapsed ? 'bg-transparent' : 'bg-gradient-to-br from-white/[0.03] to-transparent p-4'}`}>
          <button
            onClick={logout}
            className={`flex items-center gap-3 rounded-xl transition-all hover:bg-[#fa1823]/10 hover:text-[#fa1823] ${isCollapsed ? 'size-12 justify-center text-[#fa1823]/60' : 'w-full px-3 py-3 text-sm font-bold text-[#fa1823]/80'}`}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="whitespace-nowrap">Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}
