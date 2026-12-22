import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, ClipboardList, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { AppLoader } from '../../components/ui/AppLoader.jsx'
import { fmtDay } from '../../components/certificates/certShared.jsx'
import { fetchMyBatches } from '../../lib/certificateApi.js'

export function TrainerTrainingsPage() {
  const { token } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchMyBatches(token)
      .then((d) => { if (!cancelled) setItems(d.items || []) })
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load your trainings.') })
    return () => { cancelled = true }
  }, [token])

  const newButton = (
    <Link to="/trainer/new" className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:brightness-105">
      <Plus size={16} /> New training
    </Link>
  )

  if (error) return <DashboardCard className="p-6"><p role="alert" className="text-sm font-semibold text-red-700">{error}</p></DashboardCard>
  if (!items) return <AppLoader variant="section" label="Loading your trainings" />

  return (
    <div className="space-y-6">
      <DashboardPageHeader eyebrow="My trainings" title="Trainings you submitted" action={newButton} />
      {items.length === 0 ? (
        <DashboardCard className="p-10 text-center">
          <ClipboardList size={28} className="mx-auto text-navy/30" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-navy/60">You have not submitted any trainings yet.</p>
        </DashboardCard>
      ) : (
        <ul className="space-y-3">
          {items.map((b) => (
            <li key={b.id}>
              <Link to={`/trainer/trainings/${b.id}`} className="block rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-navy/40 hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-base font-bold text-navy">{b.trainingName}</p>
                    <p className="mt-0.5 text-[12px] text-navy/55">{b.location} · {fmtDay(b.trainingDate)} · {b.trainees} trainee{b.trainees === 1 ? '' : 's'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    {b.counts.returned > 0 && <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-700">{b.counts.returned} returned to you</span>}
                    {b.counts.submitted > 0 && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-700">{b.counts.submitted} waiting for review</span>}
                    {b.counts.approved > 0 && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700">{b.counts.approved} approved</span>}
                    <ChevronRight size={16} className="text-navy/30" aria-hidden />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
