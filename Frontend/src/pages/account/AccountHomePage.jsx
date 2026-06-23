import { Link } from 'react-router-dom'
import { ArrowRight, Mail, Phone, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { ACCOUNT_HOME_LINKS } from '../user/userDashboardNav.js'

export function AccountHomePage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        description="Manage your profile, view submissions, and jump back to your trainings."
      />

      <DashboardCard className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-navy font-display text-xl font-bold text-white">
            {user?.firstName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-navy">{user?.firstName} {user?.lastName}</h2>
            <div className="mt-3 space-y-2 text-sm text-navy/60">
              <p className="flex items-center gap-2"><Mail size={14} className="text-accent" /> {user?.email}</p>
              {user?.phone && (
                <p className="flex items-center gap-2"><Phone size={14} className="text-accent" /> {user.phone}</p>
              )}
              <p className="flex items-center gap-2"><User size={14} className="text-accent" /> Member account</p>
            </div>
          </div>
          <Link to="/account/profile"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:brightness-105">
            Edit profile <ArrowRight size={14} />
          </Link>
        </div>
      </DashboardCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACCOUNT_HOME_LINKS.map((link) => {
          const Icon = link.icon
          return (
            <Link key={link.to} to={link.to}
              className="group flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-accent/30 hover:shadow-md">
              <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon size={18} />
              </div>
              <h3 className="mt-4 font-display text-[15px] font-bold text-navy group-hover:text-accent">{link.label}</h3>
              <p className="mt-1 flex-1 text-[13px] leading-relaxed text-navy/55">{link.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-navy/45 group-hover:text-accent">
                Open <ArrowRight size={12} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
