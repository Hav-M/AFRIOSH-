import { 
  Users, 
  Clock, 
  GraduationCap, 
  TrendingUp, 
  ArrowUpRight, 
  ChevronRight,
  ShieldAlert,
  Calendar,
  Filter,
  Download
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export function DashboardOverviewPage() {
  const { user } = useAuth()

  const stats = [
    { 
      label: 'Active Users', 
      value: '1,284', 
      change: '+12.5%', 
      trend: 'up',
      icon: Users,
      color: 'bg-blue-500'
    },
    { 
      label: 'Session Time', 
      value: '22m 4s', 
      change: '+3.1%', 
      trend: 'up',
      icon: Clock,
      color: 'bg-indigo-500'
    },
    { 
      label: 'Certifications', 
      value: '432', 
      change: '+8.2%', 
      trend: 'up',
      icon: GraduationCap,
      color: 'bg-emerald-500'
    },
    { 
      label: 'Consulting Ops', 
      value: '18', 
      change: '-2.4%', 
      trend: 'down',
      icon: TrendingUp,
      color: 'bg-amber-500'
    },
  ]

  const recentActivities = [
    { id: 1, type: 'training', user: 'Sarah Jenkins', action: 'completed Health & Safety Level 2', time: '2 hours ago', icon: GraduationCap },
    { id: 2, type: 'security', user: 'System', action: 'blocked suspicious login attempt', time: '5 hours ago', icon: ShieldAlert, alert: true },
    { id: 3, type: 'user', user: 'Michael Chen', action: 'updated profile security settings', time: 'Yesterday', icon: Users },
    { id: 4, type: 'consulting', user: 'Afriosh Team', action: 'new proposal submitted to Global Tech', time: '2 days ago', icon: TrendingUp },
  ]

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-['Unbounded'] text-2xl font-bold tracking-tight text-[#060e67] lg:text-3xl">
            Welcome back, {user?.firstName || 'Admin'} 👋
          </h1>
          <p className="mt-2 text-[#060e67]/50 font-medium">
            Here's what's happening with your business today.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-[#dde5f0] bg-white px-4 py-2.5 text-sm font-bold text-[#060e67] transition-all hover:border-[#fa7304]/30 hover:shadow-lg hover:shadow-[#060e67]/5">
            <Filter size={16} className="text-[#060e67]/40" />
            Filters
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-[#060e67] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#060e67]/20 transition-all hover:bg-[#4851b9] hover:shadow-[#060e67]/30 group">
            <Download size={16} className="transition-transform group-hover:-translate-y-0.5" />
            Export Data
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div 
            key={stat.label} 
            className="group relative overflow-hidden rounded-3xl border border-[#dde5f0]/60 bg-white p-6 transition-all hover:border-[#fa7304]/30 hover:shadow-2xl hover:shadow-[#060e67]/5"
          >
            <div className="flex items-start justify-between">
              <div className={`flex size-12 items-center justify-center rounded-2xl ${stat.color} bg-opacity-10 text-opacity-100 group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`size-6 ${stat.color.replace('bg-', 'text-')}`} />
              </div>
              <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${stat.trend === 'up' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                {stat.change}
                <ArrowUpRight size={10} className={stat.trend === 'down' ? 'rotate-90' : ''} />
              </div>
            </div>
            <div className="mt-5">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#060e67]/40">{stat.label}</p>
              <h3 className="mt-1 font-['Unbounded'] text-2xl font-bold text-[#060e67]">{stat.value}</h3>
            </div>
            {/* Subtle decorative chart element could go here */}
            <div className="absolute -bottom-2 -right-2 h-16 w-16 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <stat.icon size={64} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="font-['Unbounded'] text-lg font-bold text-[#060e67]">Recent Activity</h2>
            <button className="text-sm font-bold text-[#fa7304] hover:underline">View all</button>
          </div>
          
          <div className="overflow-hidden rounded-3xl border border-[#dde5f0]/60 bg-white shadow-sm">
            <div className="divide-y divide-[#dde5f0]/40">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="group flex items-center gap-4 p-4 transition-colors hover:bg-[#f4f7fc]/50">
                  <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${activity.alert ? 'bg-rose-500/10 text-rose-500' : 'bg-[#060e67]/5 text-[#060e67]/60'}`}>
                    <activity.icon size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#060e67]">
                      {activity.user} <span className="font-medium text-[#060e67]/60">{activity.action}</span>
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-[#060e67]/40 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {activity.time}
                      </span>
                    </div>
                  </div>
                  <button className="p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={18} className="text-[#060e67]/20" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Health / Quick Actions */}
        <div className="space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#060e67] to-[#4851b9] p-6 text-white shadow-xl shadow-[#060e67]/20">
            <h3 className="font-['Unbounded'] text-sm font-bold uppercase tracking-wider opacity-70">Support Hours</h3>
            <p className="mt-2 text-2xl font-bold leading-tight">Need technical assistance?</p>
            <p className="mt-4 text-sm font-medium leading-relaxed opacity-60">
              Our specialized support team is available 24/7 for premium members.
            </p>
            <button className="mt-8 flex w-full items-center justify-between rounded-xl bg-[#fa7304] px-4 py-3 text-sm font-bold text-[#060e67] transition-transform hover:scale-[1.02]">
              Start Chat
              <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="rounded-3xl border border-[#dde5f0]/60 bg-white p-6">
            <h3 className="font-['Unbounded'] text-sm font-bold text-[#060e67]">Quick Tasks</h3>
            <div className="mt-4 space-y-3">
              {[
                'Pending training approvals',
                'Update security protocols',
                'Download monthly report',
              ].map((task) => (
                <label key={task} className="flex cursor-pointer items-center gap-3 rounded-xl border border-transparent p-2 transition-colors hover:bg-[#f4f7fc]/50">
                  <input type="checkbox" className="size-4 rounded border-[#dde5f0] text-[#fa7304] focus:ring-[#fa7304]" />
                  <span className="text-sm font-medium text-[#060e67]/70">{task}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
