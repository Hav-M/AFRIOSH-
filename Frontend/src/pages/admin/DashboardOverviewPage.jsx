import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap, Clock, CheckCircle2, ChevronRight, Calendar, ArrowRight,
  Activity, Users, Zap, LayoutDashboard
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchDashboardStats } from '../../lib/trainingApi.js'
import { Loading } from '../../components/admin/training/States.jsx'

const STATUS_LABELS = {
  pending: 'Pending',
  payment_verified: 'Payment verified',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

const STATUS_BADGE_CLASSES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200/50',
  payment_verified: 'bg-indigo-50 text-indigo-700 border-indigo-200/50',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200/50',
  cancelled: 'bg-slate-50 text-slate-700 border-slate-200/50',
}

export function DashboardOverviewPage() {
  const { user, token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchDashboardStats(token)
      .then((data) => {
        if (cancelled) return
        setStats(data.stats)
        setRecent(data.recentEnrollments || [])
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load dashboard') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token])

  const statCards = stats ? [
    { 
      label: 'Total Enrollments', 
      value: stats.totalEnrollments, 
      icon: GraduationCap, 
      accent: 'from-blue-500 to-indigo-600', 
      glow: 'shadow-blue-500/10',
      tag: 'Trainee Catalog',
      textAccent: 'text-blue-600'
    },
    { 
      label: 'Pending Verification', 
      value: stats.pendingCount, 
      icon: Clock, 
      accent: 'from-amber-400 to-orange-500', 
      glow: 'shadow-amber-500/10',
      tag: 'Requires Review',
      textAccent: 'text-amber-600'
    },
    { 
      label: 'Approved Trainees', 
      value: (stats.approvedCount ?? 0) + (stats.paymentVerifiedCount ?? 0), 
      icon: CheckCircle2, 
      accent: 'from-emerald-400 to-teal-500', 
      glow: 'shadow-emerald-500/10',
      tag: 'Verified Access',
      textAccent: 'text-emerald-600'
    },
    { 
      label: 'Upcoming Sessions', 
      value: stats.upcomingSessions, 
      icon: Calendar, 
      accent: 'from-violet-500 to-purple-600', 
      glow: 'shadow-violet-500/10',
      tag: 'Next 30 Days',
      textAccent: 'text-violet-600'
    },
  ] : []

  const quickActions = [
    { 
      to: '/dashboard/training/enrollments?status=pending', 
      label: 'Verify pending enrollments', 
      count: stats?.pendingCount, 
      tone: 'amber',
      description: 'Check bank transfer receipts and approve registrations.'
    },
    { 
      to: '/dashboard/training/finance', 
      label: 'View finance dashboard', 
      tone: 'navy',
      description: 'Audit total revenue, processed, and pending payouts.'
    },
    { 
      to: '/dashboard/training/courses', 
      label: 'Manage courses & sessions', 
      tone: 'navy',
      description: 'Create new programs, schedule cohorts, and manage session status.'
    },
  ]

  const todayStr = new Date().toLocaleDateString(undefined, { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })

  return (
    <div className="space-y-10 pb-16 font-sans antialiased">
      {/* 1. Premium Breathtaking Banner */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-navy-light to-navy-deep p-8 text-white shadow-xl shadow-navy/15 lg:p-10">
        {/* Abstract background shapes & grids */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-accent/20 blur-[80px]" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-blue/15 blur-[60px]" />
        
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-accent backdrop-blur-md">
              <span className="size-2 rounded-full bg-accent animate-pulse" />
              Afriosh Hub Center
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl text-white">
              Welcome back, <span className="bg-gradient-to-r from-white via-slate-100 to-accent bg-clip-text text-transparent">{user?.firstName || 'Admin'}</span> ✨
            </h1>
            <p className="text-[13px] font-medium text-sky/75 leading-relaxed">
              Track trainee registrations, check payment verifications, and run your training curriculum operations smoothly. Everything is looking good today!
            </p>
          </div>
          
          <div className="shrink-0 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md md:text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent">Operations Clock</span>
            <span className="font-display text-[15px] font-bold text-white tracking-tight">{todayStr}</span>
            <span className="text-[11px] font-medium text-sky/60">System status: Fully Operational</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-rose-100 bg-rose-50/70 p-4 text-sm text-rose-800 backdrop-blur-sm flex items-center gap-3">
          <div className="absolute left-0 top-0 h-full w-1.5 bg-danger" />
          <Clock className="text-danger shrink-0 animate-pulse" size={18} />
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {loading ? (
        <Loading label="Gleaning real-time analytics..." />
      ) : (
        <>
          {/* 2. Premium Grid Stat Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon
              return (
                <div 
                  key={stat.label} 
                  className={`group relative overflow-hidden rounded-[24px] border-2 border-line/45 bg-white p-6 shadow-md ${stat.glow} transition-all duration-300 hover:-translate-y-1 hover:border-accent/20 hover:shadow-xl`}
                >
                  <div className="absolute -right-6 -bottom-6 size-24 rounded-full bg-surface-alt/50 group-hover:scale-110 transition-transform duration-500" />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-navy/40">{stat.tag}</span>
                    <div className={`flex size-10 items-center justify-center rounded-xl bg-gradient-to-br ${stat.accent} text-white shadow-lg shadow-navy/5`}>
                      <Icon size={18} />
                    </div>
                  </div>
                  
                  <div className="mt-5 space-y-1 relative z-10">
                    <p className="text-[12px] font-bold text-navy/50">{stat.label}</p>
                    <p className="font-display text-3xl font-black text-navy tracking-tight">{stat.value}</p>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
                    <span className="flex size-1.5 rounded-full bg-emerald-500" />
                    <span>Real-time Sync</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 3. Grid for Main Dashboard Layout */}
          <div className="grid gap-8 lg:grid-cols-3">
            
            {/* Left Col: Recent Enrollments */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-navy/5 text-navy">
                    <Activity size={16} />
                  </div>
                  <h2 className="font-display text-lg font-bold text-navy">Recent Registrations</h2>
                </div>
                <Link 
                  to="/dashboard/training/enrollments" 
                  className="group inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-accent hover:bg-accent hover:text-white transition-all duration-300"
                >
                  View All <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              <div className="overflow-hidden rounded-[24px] border-2 border-line/45 bg-white shadow-lg shadow-navy/[0.02]">
                {recent.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <GraduationCap size={40} className="text-navy/20 mb-4" />
                    <p className="font-display text-sm font-bold text-navy">No registrations found</p>
                    <p className="text-xs text-navy/40 mt-1">Once prospective trainees enroll, their submissions appear here.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-line/40">
                    {recent.map((item) => (
                      <div 
                        key={item.id} 
                        className="group flex flex-wrap items-center gap-4 p-5 transition-all hover:bg-surface/50 sm:flex-nowrap"
                      >
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/5 text-accent group-hover:scale-105 transition-transform">
                          <GraduationCap size={20} />
                        </div>
                        
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2.5">
                            <p className="truncate text-sm font-bold text-navy">
                              {item.traineeName}
                            </p>
                            <span className="text-navy/30 font-light text-xs">|</span>
                            <p className="truncate text-xs font-semibold text-navy/60">
                              {item.courseTitle}
                            </p>
                          </div>
                          
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-navy/40">
                            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              STATUS_BADGE_CLASSES[item.status] || 'bg-slate-50 text-slate-700'
                            }`}>
                              {STATUS_LABELS[item.status] || item.status}
                            </span>
                            <span className="flex items-center gap-1"><Calendar size={12} />{new Date(item.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'})}</span>
                            <span className="font-mono text-accent/80 tracking-tight">#{item.referenceCode}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link 
                            to={`/dashboard/training/enrollments?status=${item.status}`} 
                            className="inline-flex size-9 items-center justify-center rounded-xl bg-navy/5 text-navy/50 hover:bg-navy hover:text-white transition-all shadow-sm"
                            title="Manage Status"
                          >
                            <ChevronRight size={16} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Quick Actions & Operations */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-navy/5 text-navy">
                  <Zap size={16} />
                </div>
                <h3 className="font-display text-lg font-bold text-navy">Command Deck</h3>
              </div>

              <div className="rounded-[24px] border-2 border-line/45 bg-white p-6 shadow-lg shadow-navy/[0.02] space-y-6">
                <p className="text-xs font-semibold text-navy/50 uppercase tracking-wider">Quick Actions</p>
                
                <div className="space-y-3">
                  {quickActions.map((action) => (
                    <Link 
                      key={action.to} 
                      to={action.to}
                      className="group block rounded-2xl border-2 border-line/40 p-4 transition-all hover:border-accent/40 hover:bg-accent/[0.02]"
                    >
                      <div className="flex items-start justify-between">
                        <p className="text-[13px] font-black uppercase tracking-wider text-navy group-hover:text-accent transition-colors">
                          {action.label}
                        </p>
                        {action.count != null && action.count > 0 && (
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                            action.tone === 'amber' ? 'bg-amber-100 text-amber-800 animate-bounce' :
                            'bg-navy/5 text-navy/55'
                          }`}>{action.count}</span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-navy/45 group-hover:text-navy/60 transition-colors">
                        {action.description}
                      </p>
                    </Link>
                  ))}
                </div>

                <div className="border-t border-line/50 pt-5">
                  <Link 
                    to="/dashboard/training/enrollments"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-xs font-black uppercase tracking-widest text-white shadow-md shadow-accent/20 hover:bg-accent-dark hover:shadow-lg transition-all"
                  >
                    Open Active Enrollments <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  )
}
