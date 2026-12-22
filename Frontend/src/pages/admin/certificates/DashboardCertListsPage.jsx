import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { TrainingsList } from '../../../components/admin/certificates/TrainingsList.jsx'
import { PartnersList } from '../../../components/admin/certificates/PartnersList.jsx'
import { LocationsList } from '../../../components/admin/certificates/LocationsList.jsx'

const TABS = [
  { key: 'trainings', label: 'Trainings' },
  { key: 'partners', label: 'Partners' },
  { key: 'locations', label: 'Locations' },
]

// The lists trainers choose from when they submit results.
export function DashboardCertListsPage() {
  const { token } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'trainings'
  const [error, setError] = useState('')
  const onError = useCallback((msg) => setError(msg), [])

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="Certificate lists"
        subtitle="The trainings, partners and locations trainers choose from. Make an entry inactive to hide it; records that already use it keep its name."
      />
      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="List">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key}
            onClick={() => { setError(''); setParams({ tab: t.key }) }}
            className={`rounded-xl px-5 py-2.5 text-[12px] font-black uppercase tracking-wider transition ${tab === t.key ? 'bg-navy text-white' : 'border-2 border-line bg-white text-navy/60 hover:border-navy hover:text-navy'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === 'trainings' && <TrainingsList key="trainings" token={token} onError={onError} />}
        {tab === 'partners' && <PartnersList key="partners" token={token} onError={onError} />}
        {tab === 'locations' && <LocationsList key="locations" token={token} onError={onError} />}
      </div>
    </div>
  )
}
