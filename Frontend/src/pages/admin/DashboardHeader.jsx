import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronDown, LogOut, Menu, Bell, Search, Globe, Settings,
  GraduationCap, Briefcase, HardHat, Mail, UserSearch, Building2, CornerDownLeft, Award,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useSignOut } from '../../hooks/useSignOut.js'
import { fetchRecentActivity } from '../../lib/activityApi.js'

// Quick-nav targets for the dashboard search (jump to any section by name).
const SECTIONS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Courses', to: '/dashboard/training/courses' },
  { label: 'Sessions', to: '/dashboard/training/sessions' },
  { label: 'Enrollments', to: '/dashboard/training/enrollments' },
  { label: 'Finance', to: '/dashboard/training/finance' },
  { label: 'Services Catalog', to: '/dashboard/catalog/services' },
  { label: 'PPE Products', to: '/dashboard/catalog/ppe' },
  { label: 'Contact Messages', to: '/dashboard/submissions/contact' },
  { label: 'Consultancy Enquiries', to: '/dashboard/submissions/consulting' },
  { label: 'PPE Enquiries', to: '/dashboard/submissions/ppe' },
  { label: 'Job Seekers', to: '/dashboard/submissions/job-seekers' },
  { label: 'Recruiters', to: '/dashboard/submissions/recruiters' },
  { label: 'Review Results', to: '/dashboard/certificates/review' },
  { label: 'Issued Certificates', to: '/dashboard/certificates/issued' },
  { label: 'Trainers', to: '/dashboard/certificates/trainers' },
  { label: 'Certificate Lists', to: '/dashboard/certificates/lists' },
  { label: 'Certificate Settings', to: '/dashboard/certificates/settings' },
  { label: 'Users', to: '/dashboard/users' },
  { label: 'Settings', to: '/dashboard/settings' },
]

// Maps an activity item to its inbox route + icon.
const ACTIVITY_META = {
  enrollment: { to: '/dashboard/training/enrollments', icon: GraduationCap, label: 'Enrollment' },
  consulting: { to: '/dashboard/submissions/consulting', icon: Briefcase, label: 'Consulting' },
  ppe: { to: '/dashboard/submissions/ppe', icon: HardHat, label: 'PPE enquiry' },
  contact: { to: '/dashboard/submissions/contact', icon: Mail, label: 'Contact' },
  'job-seeker': { to: '/dashboard/submissions/job-seekers', icon: UserSearch, label: 'Job seeker' },
  recruiter: { to: '/dashboard/submissions/recruiters', icon: Building2, label: 'Recruiter' },
  // `to` can be a function of the item to open it directly.
  certificate: { to: (it) => `/dashboard/certificates/review?status=submitted&record=${it.id}`, icon: Award, label: 'Result to review' },
}

function timeAgo(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return d < 7 ? `${d}d ago` : new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function DashboardHeader({ onMenuClick }) {
  const { user, token } = useAuth()
  const signOut = useSignOut()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activity, setActivity] = useState({ items: [], unhandled: 0 })
  const menuRef = useRef(null)
  const bellRef = useRef(null)
  const searchRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (bellRef.current && !bellRef.current.contains(e.target)) setNotificationsOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Load the activity feed (and refresh whenever the bell is opened).
  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchRecentActivity(token)
      .then((d) => { if (!cancelled) setActivity({ items: d.items || [], unhandled: d.unhandled || 0 }) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [token, notificationsOpen])

  const handleLogout = () => { signOut() }

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return SECTIONS.filter((s) => s.label.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const goTo = (to) => { setQuery(''); setSearchOpen(false); navigate(to) }

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Admin'

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <button type="button" onClick={onMenuClick}
            className="flex size-10 items-center justify-center rounded-xl text-navy transition-colors hover:bg-surface-alt lg:hidden" aria-label="Open menu">
            <Menu size={20} />
          </button>

          {/* Quick-nav search */}
          <div ref={searchRef} className="relative hidden max-w-sm lg:block">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/60"><Search size={18} /></span>
            <input
              type="text"
              value={query}
              placeholder="Jump to… (e.g. Enrollments, Users)"
              onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(e) => { if (e.key === 'Enter' && matches[0]) goTo(matches[0].to) }}
              className="h-11 w-[320px] rounded-xl border border-line/60 bg-surface-alt/50 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-accent/30 focus:bg-white focus:ring-4 focus:ring-accent/5"
            />
            {searchOpen && matches.length > 0 && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-40 w-full overflow-hidden rounded-2xl border border-line/60 bg-white p-1.5 shadow-xl shadow-navy/10">
                {matches.map((s) => (
                  <button key={s.to} type="button" onClick={() => goTo(s.to)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-navy/75 transition-colors hover:bg-surface-alt hover:text-navy">
                    {s.label}
                    <CornerDownLeft size={13} className="text-navy/30" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border-r border-line pr-3 mr-1">
            <a href="/" target="_blank" rel="noopener noreferrer"
              className="flex size-10 items-center justify-center rounded-xl text-navy/60 transition-all hover:bg-surface-alt hover:text-accent" title="View Live Website">
              <Globe size={18} />
            </a>

            <div className="relative" ref={bellRef}>
              <button onClick={() => setNotificationsOpen((v) => !v)}
                className="relative flex size-10 items-center justify-center rounded-xl text-navy/60 transition-all hover:bg-surface-alt hover:text-accent" title="Notifications">
                <Bell size={18} />
                {activity.unhandled > 0 && (
                  <span className="absolute right-2 top-2 flex min-h-[16px] min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black text-white">
                    {activity.unhandled > 9 ? '9+' : activity.unhandled}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-2xl border border-line/60 bg-white shadow-xl shadow-navy/10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between border-b border-line/40 px-4 py-3">
                    <p className="text-sm font-bold text-navy">Recent activity</p>
                    {activity.unhandled > 0 && (
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{activity.unhandled} new</span>
                    )}
                  </div>
                  <div className="max-h-[380px] overflow-y-auto p-1.5">
                    {activity.items.length === 0 ? (
                      <p className="px-3 py-6 text-center text-[13px] text-navy/50">No recent activity.</p>
                    ) : (
                      activity.items.map((it) => {
                        const meta = ACTIVITY_META[it.type] || { to: '/dashboard', icon: Bell, label: it.type }
                        const Icon = meta.icon
                        const isNew = it.status === 'new' || it.status === 'pending' || it.status === 'submitted'
                        return (
                          <button key={`${it.type}-${it.id}`} type="button"
                            onClick={() => { setNotificationsOpen(false); navigate(typeof meta.to === 'function' ? meta.to(it) : meta.to) }}
                            className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-alt">
                            <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${isNew ? 'bg-accent/12 text-accent' : 'bg-navy/6 text-navy/55'}`}>
                              <Icon size={15} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-1.5">
                                <span className="text-[12px] font-bold text-navy/80">{meta.label}</span>
                                {isNew && <span className="size-1.5 rounded-full bg-accent" />}
                              </span>
                              <span className="block truncate text-[12px] text-navy/60">{it.label}</span>
                              <span className="block text-[10px] font-medium text-navy/40">{timeAgo(it.createdAt)}</span>
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-3 rounded-2xl border border-transparent bg-surface-alt/50 p-1.5 pr-4 transition-all hover:bg-white hover:border-accent/30 hover:shadow-lg hover:shadow-navy/5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-[#4851b9] text-white shadow-md">
                <span className="text-xs font-bold">{displayName.charAt(0)}</span>
              </div>
              <div className="hidden text-left lg:block">
                <p className="text-xs font-bold leading-none text-navy">{displayName}</p>
                <p className="mt-1 text-[10px] font-medium leading-none text-navy/50 uppercase tracking-wider">{user?.role || 'Administrator'}</p>
              </div>
              <ChevronDown size={14} className={`text-navy/60 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-line/60 bg-white p-1.5 shadow-xl shadow-navy/10 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="mb-1 px-3 py-3 border-b border-line/40">
                  <p className="text-sm font-bold text-navy">{displayName}</p>
                  <p className="text-xs text-navy/50">{user?.email}</p>
                </div>
                <div className="space-y-0.5">
                  <Link to="/dashboard/settings" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-navy/70 transition-colors hover:bg-surface-alt hover:text-navy">
                    <Settings size={16} /> Settings
                  </Link>
                  <Link to="/" onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-navy/70 transition-colors hover:bg-surface-alt hover:text-navy">
                    <Globe size={16} /> View Website
                  </Link>
                </div>
                <div className="mt-1 border-t border-line/40 pt-1">
                  <button type="button" onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-danger transition-colors hover:bg-danger/5">
                    <LogOut size={16} /> Sign Out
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
