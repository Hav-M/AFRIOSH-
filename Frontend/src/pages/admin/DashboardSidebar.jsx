import { NavLink } from 'react-router-dom'
import {
  BookOpen, LayoutDashboard, Settings, X, LogOut, ChevronLeft, Menu,
  Calendar, ClipboardList, Wallet, Mail, Briefcase, HardHat, UserSearch,
  Building2, PackageOpen, ShieldCheck, Users, CreditCard, ExternalLink, UserCheck, ListChecks, ClipboardCheck, FileSignature, Award,
} from 'lucide-react'
import { useSignOut } from '../../hooks/useSignOut.js'

const navItems = [
  { group: 'Overview', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  ]},
  { group: 'Training', items: [
    { to: '/dashboard/training/enrollments', label: 'Enrollments', icon: ClipboardList },
    { to: '/dashboard/training/finance', label: 'Finance', icon: Wallet },
    { to: '/dashboard/training/courses', label: 'Courses', icon: BookOpen },
    { to: '/dashboard/training/sessions', label: 'Sessions', icon: Calendar },
    { to: '/dashboard/training/payment-methods', label: 'Payment methods', icon: CreditCard },
  ]},
  { group: 'Certificates', items: [
    { to: '/dashboard/certificates/review', label: 'Review results', icon: ClipboardCheck },
    { to: '/dashboard/certificates/issued', label: 'Issued certificates', icon: Award },
    { to: '/dashboard/certificates/trainers', label: 'Trainers', icon: UserCheck },
    { to: '/dashboard/certificates/lists', label: 'Lists', icon: ListChecks },
    { to: '/dashboard/certificates/settings', label: 'Certificate settings', icon: FileSignature },
  ]},
  { group: 'Catalog', items: [
    { to: '/dashboard/catalog/services', label: 'Services', icon: PackageOpen },
    { to: '/dashboard/catalog/ppe', label: 'PPE products', icon: ShieldCheck },
  ]},
  { group: 'Inbox', items: [
    { to: '/dashboard/submissions/contact', label: 'Contact', icon: Mail },
    { to: '/dashboard/submissions/consulting', label: 'Consulting', icon: Briefcase },
    { to: '/dashboard/submissions/ppe', label: 'PPE enquiries', icon: HardHat },
    { to: '/dashboard/submissions/job-seekers', label: 'Job seekers', icon: UserSearch },
    { to: '/dashboard/submissions/recruiters', label: 'Recruiters', icon: Building2 },
  ]},
  { group: 'System', items: [
    { to: '/dashboard/users', label: 'Users', icon: Users },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ]},
]

export function DashboardSidebar({ open, onClose, isCollapsed, onToggleCollapse }) {
  const signOut = useSignOut()

  const linkClass = ({ isActive }) => [
    'group flex items-center rounded-xl py-2.5 text-sm font-semibold transition',
    isActive ? 'bg-accent text-navy' : 'text-white/70 hover:bg-white/10 hover:text-white',
    isCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
  ].join(' ')

  return (
    <aside className={[
      'fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-navy transition-transform duration-300 lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full',
      isCollapsed ? 'lg:w-20' : 'lg:w-72',
    ].join(' ')}>
      <div className={`flex h-16 items-center border-b border-white/10 px-4 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
          <img src="/afriosh.png" alt="Afriosh" className="h-8 w-auto brightness-0 invert" />
        )}
        <button type="button" onClick={window.innerWidth >= 1024 ? onToggleCollapse : onClose}
          className="flex size-8 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white">
          {window.innerWidth >= 1024 ? (isCollapsed ? <Menu size={16} /> : <ChevronLeft size={16} />) : <X size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {navItems.map((group) => (
          <div key={group.group} className="mb-6">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">{group.group}</p>
            )}
            <nav className="space-y-1">
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}
                  onClick={() => window.innerWidth < 1024 && onClose()} title={isCollapsed ? item.label : undefined}>
                  <item.icon size={18} className="shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-t border-white/10 p-3">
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
