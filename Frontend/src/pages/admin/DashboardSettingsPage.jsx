import { useAuth } from '../../context/AuthContext.jsx'

export function DashboardSettingsPage() {
  const { user } = useAuth()
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Admin'

  return (
    <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold text-navy">Settings</h2>
      <p className="mt-3 text-sm text-navy/70">
        Profile and security settings for your admin account.
      </p>

      <div className="mt-8 max-w-md space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">
            Full name
          </label>
          <p className="mt-1 rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-navy">
            {displayName}
          </p>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">
            Email
          </label>
          <p className="mt-1 rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-navy">
            {user?.email}
          </p>
        </div>
        <p className="text-xs text-navy/50">
          Password changes can be added later via a secure reset flow.
        </p>
      </div>
    </section>
  )
}