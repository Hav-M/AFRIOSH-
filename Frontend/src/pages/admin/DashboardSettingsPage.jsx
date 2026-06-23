import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'

export function DashboardSettingsPage() {
  const { user } = useAuth()
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Admin'

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="System"
        title="Settings"
        description="Admin account details. Edit profile and password in your user account area."
      />

      <DashboardCard className="max-w-lg p-6">
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-navy/45">Full name</label>
            <p className="mt-1.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-navy">{displayName}</p>
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-navy/45">Email</label>
            <p className="mt-1.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-navy">{user?.email}</p>
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-navy/45">Role</label>
            <p className="mt-1.5 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium capitalize text-navy">{user?.role}</p>
          </div>
        </div>
        <Link to="/account/profile"
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-accent hover:underline">
          Edit profile & password <ArrowRight size={14} />
        </Link>
      </DashboardCard>
    </div>
  )
}
