import { NavLink } from 'react-router-dom'
import {
  BookOpen,
  LayoutDashboard,
  Settings,
  X,
  ChevronRight,
  LogOut,
  ChevronLeft,
  Menu,
  Calendar,
  ClipboardList,
  Wallet,
  Mail,
  Briefcase,
  HardHat,
  UserSearch,
  Building2,
  PackageOpen,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

const navItems = [
  { group: 'Main', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  ]},
  { group: 'Training', items: [
    { to: '/dashboard/training/courses', label: 'Courses', icon: BookOpen },
    { to: '/dashboard/training/sessions', label: 'Sessions', icon: Calendar },
    { to: '/dashboard/training/enrollments', label: 'Enrollments', icon: ClipboardList },
    { to: '/dashboard/training/payments', label: 'Payments', icon: Wallet },
  ]},
  { group: 'Catalog', items: [
    { to: '/dashboard/catalog/services', label: 'Services', icon: PackageOpen },
    { to: '/dashboard/catalog/ppe', label: 'PPE Products', icon: ShieldCheck },
  ]},
  { group: 'Submissions', items: [
    { to: '/dashboard/submissions/contact', label: 'Contact', icon: Mail },
    { to: '/dashboard/submissions/consulting', label: 'Consulting', icon: Briefcase },
    { to: '/dashboard/submissions/ppe', label: 'PPE Enquiries', icon: HardHat },
    { to: '/dashboard/submissions/job-seekers', label: 'Job Seekers', icon: UserSearch },
    { to: '/dashboard/submissions/recruiters', label: 'Recruiters', icon: Building2 },
  ]},
  { group: 'System', items: [
    { to: '/dashboard/users', label: 'Users', icon: Users },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ]},
]

export function DashboardSidebar({ open, onClose, isCollapsed, onToggleCollapse }) {
  const { logout } = useAuth()

  const linkClass = ({ isActive }) => [
    'group flex items-center rounded-xl p-2.5 text-sm font-medium transition-all duration-300 relative',
    isActive
      ? 'bg-accent text-navy shadow-[0_4px_12px_rgba(250,115,4,0.3)]'
      : 'text-sky/70 hover:bg-white/5 hover:text-white',
    isCollapsed ? 'justify-center mx-auto w-12' : 'justify-between px-3'
  ].join(' ')

  return (
    <aside
      className={[
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/10 bg-navy shadow-2xl transition-all duration-300 ease-in-out lg:m-4 lg:rounded-3xl',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-20' : 'lg:w-72',
      ].join(' ')}
    >
      <div className={`flex h-20 items-center overflow-hidden px-6 transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'justify-center'}`}>
        {!isCollapsed && (
          <img
            src="/afriosh.png"
            alt="Afriosh"
            className="h-9 w-auto object-contain brightness-0 invert animate-in fade-in zoom-in duration-300"
          />
        )}

        <button
          type="button"
          onClick={window.innerWidth >= 1024 ? onToggleCollapse : onClose}
          className="hidden lg:flex size-8 items-center justify-center rounded-lg bg-white/5 text-sky/50 transition-all hover:bg-white/10 hover:text-white"
        >
          {isCollapsed ? <Menu size={16} /> : <ChevronLeft size={16} />}
        </button>
        
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-2 text-sky/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 scrollbar-hide">
        <div className="space-y-8">
          {navItems.map((group) => (
            <div key={group.group} className="space-y-2">
              <h3 className={`px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-sky/30 transition-all duration-300 ${isCollapsed ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}>
                {group.group}
              </h3>
              <nav className="space-y-1">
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
                      <item.icon size={20} strokeWidth={2} className="transition-transform group-hover:scale-110 shrink-0" />
                      {!isCollapsed && <span className="animate-in fade-in slide-in-from-left-2 duration-300">{item.label}</span>}
                    </div>
                    {!isCollapsed && <ChevronRight size={14} className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-50" />}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto p-4 transition-all duration-300">
        <div className={`rounded-2xl bg-white/[0.03] p-2 transition-all duration-300 ${isCollapsed ? 'mx-auto' : ''}`}>
          <button
            onClick={logout}
            className={`flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-danger/80 transition-all hover:bg-danger/10 hover:text-danger ${isCollapsed ? 'justify-center w-10 px-0' : 'w-full px-3'}`}
            title={isCollapsed ? 'Sign Out' : ''}
          >
            <LogOut size={20} className="shrink-0" />
            {!isCollapsed && <span className="animate-in fade-in duration-300">Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}
