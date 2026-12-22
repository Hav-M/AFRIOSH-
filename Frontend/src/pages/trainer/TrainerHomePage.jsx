import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Clock, FileCheck2, Loader2, RefreshCw, RotateCcw, Send, XCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { AppLoader } from '../../components/ui/AppLoader.jsx'
import { fetchMyTrainerStatus, fetchMyTrainerSummary } from '../../lib/certificateApi.js'

function StatusCard({ icon: Icon, tone, title, children, action }) {
  const tones = {
    waiting: 'bg-amber-50 text-amber-600',
    rejected: 'bg-red-50 text-red-600',
  }
  return (
    <DashboardCard className="p-8 text-center sm:p-10">
      <div className={`mx-auto flex size-14 items-center justify-center rounded-2xl ${tones[tone]}`} aria-hidden>
        <Icon size={28} />
      </div>
      <h2 className="mt-5 font-display text-xl font-bold text-navy">{title}</h2>
      <div className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-navy/60">{children}</div>
      {action && <div className="mt-6">{action}</div>}
    </DashboardCard>
  )
}

function CountCard({ icon: Icon, label, value }) {
  return (
    <DashboardCard className="flex items-center gap-4 p-5">
      <div className="flex size-11 items-center justify-center rounded-xl bg-navy/5 text-navy" aria-hidden>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-navy/50">{label}</p>
        <p className="font-display text-2xl font-bold text-navy">{value}</p>
      </div>
    </DashboardCard>
  )
}

export function TrainerHomePage() {
  const { token, user, refreshUser } = useAuth()
  const [status, setStatus] = useState(null) // { trainerStatus, contactEmail }
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchMyTrainerStatus(token)
      .then(async (s) => {
        const sum = s.trainerStatus === 'approved' ? await fetchMyTrainerSummary(token) : null
        if (cancelled) return
        setStatus(s); setSummary(sum); setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load your trainer status.') })
      .finally(() => { if (!cancelled) { setLoading(false); setChecking(false) } })
    return () => { cancelled = true }
  }, [token, reloadKey])

  const checkAgain = useCallback(async () => {
    setChecking(true)
    try {
      await refreshUser()
    } catch {
      // the status request below reports any problem
    }
    setReloadKey((k) => k + 1)
  }, [refreshUser])

  if (loading) return <AppLoader variant="section" label="Loading your trainer status" />

  if (error) {
    return (
      <DashboardCard className="p-6">
        <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>
        <button type="button" onClick={checkAgain} className="mt-4 text-sm font-bold text-navy underline">Try again</button>
      </DashboardCard>
    )
  }

  const checkButton = (
    <button type="button" onClick={checkAgain} disabled={checking}
      className="inline-flex items-center gap-2 rounded-xl border-2 border-line bg-white px-5 py-2.5 text-sm font-bold text-navy transition hover:border-navy disabled:opacity-60">
      {checking ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Check again
    </button>
  )

  if (status?.trainerStatus === 'pending') {
    return (
      <StatusCard icon={Clock} tone="waiting" title="Your trainer account is waiting for approval" action={checkButton}>
        <p>
          Thank you for registering, {user?.firstName}. An admin will review your account. You will receive an
          email once it has been approved, and you can then submit your trainees&apos; results here.
        </p>
      </StatusCard>
    )
  }

  if (status?.trainerStatus === 'rejected') {
    return (
      <StatusCard icon={XCircle} tone="rejected" title="Your trainer application was not approved">
        <p>
          Please contact us at{' '}
          <a href={`mailto:${status.contactEmail}`} className="font-semibold text-navy underline">{status.contactEmail}</a>
          {' '}if you have any questions.
        </p>
      </StatusCard>
    )
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Approved trainer"
        title={`Welcome, ${user?.firstName || 'trainer'}`}
        description="Submit your trainees' results after each training. The admin reviews every result before anything is sent to a trainee."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CountCard icon={FileCheck2} label="Trainings" value={summary?.trainings ?? 0} />
        <CountCard icon={Send} label="Waiting for review" value={summary?.records?.submitted ?? 0} />
        <CountCard icon={RotateCcw} label="Returned to you" value={summary?.records?.returned ?? 0} />
        <CountCard icon={CheckCircle2} label="Approved" value={summary?.records?.approved ?? 0} />
      </div>
    </div>
  )
}
