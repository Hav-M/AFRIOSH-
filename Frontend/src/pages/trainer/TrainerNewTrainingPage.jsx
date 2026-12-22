import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { AppLoader } from '../../components/ui/AppLoader.jsx'
import {
  BatchDetailsFields, TraineeRowsEditor, batchBody, batchDetailsError, emptyTrainee, filledTrainees, traineeRowsError,
} from '../../components/certificates/certShared.jsx'
import { fetchTrainerOptions, createMyBatch } from '../../lib/certificateApi.js'

const EMPTY = { trainingId: '', components: [], partnerId: '', location: '', trainingDate: '', issueDate: '', title: '', subtitle: '' }

export function TrainerNewTrainingPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [options, setOptions] = useState(null)
  const [details, setDetails] = useState(EMPTY)
  const [rows, setRows] = useState([emptyTrainee()])
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchTrainerOptions(token)
      .then((d) => { if (!cancelled) setOptions(d) })
      .catch((err) => { if (!cancelled) setLoadError(err.message || 'Could not load the form.') })
    return () => { cancelled = true }
  }, [token])

  const review = () => {
    setError('')
    const e = batchDetailsError(details) || traineeRowsError(rows)
    if (e) { setError(e); return }
    setConfirming(true)
  }

  const submit = async () => {
    setSaving(true); setError('')
    try {
      const res = await createMyBatch(token, { ...batchBody(details), trainees: filledTrainees(rows) })
      navigate(`/trainer/trainings/${res.batchId}`, { replace: true, state: { justSubmitted: res.trainees } })
    } catch (err) {
      setError(err.message || 'Could not submit. Please try again.')
      setConfirming(false)
    } finally {
      setSaving(false)
    }
  }

  if (loadError) return <DashboardCard className="p-6"><p role="alert" className="text-sm font-semibold text-red-700">{loadError}</p></DashboardCard>
  if (!options) return <AppLoader variant="section" label="Loading the form" />

  if (!options.trainings.length || !options.locations.length) {
    return (
      <DashboardCard className="p-8 text-center">
        <h2 className="font-display text-lg font-bold text-navy">The form is not ready yet</h2>
        <p className="mt-2 text-sm text-navy/60">The admin has not added any {options.trainings.length ? 'locations' : 'trainings'} to choose from yet. Please try again later.</p>
      </DashboardCard>
    )
  }

  const trainees = filledTrainees(rows)
  const passed = trainees.filter((t) => t.result === 'passed').length

  return (
    <div className="space-y-6 pb-16">
      <DashboardPageHeader
        eyebrow="New training"
        title="Submit trainees' results"
        description="Enter the training details once, then add each trainee. Nothing is sent to trainees until the admin approves each result."
      />

      <DashboardCard className="p-6 sm:p-8">
        <h2 className="mb-5 font-display text-base font-bold text-navy">1. Training details</h2>
        <BatchDetailsFields value={details} onChange={setDetails} options={options} />
      </DashboardCard>

      <DashboardCard className="p-6 sm:p-8">
        <h2 className="font-display text-base font-bold text-navy">2. Trainees</h2>
        <p className="mb-5 mt-1 text-[12px] text-navy/55">The full name is printed on the certificate exactly as typed. The email is used for delivery only and is not printed.</p>
        <TraineeRowsEditor rows={rows} onChange={setRows} />
      </DashboardCard>

      {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link to="/trainer" className="rounded-xl border-2 border-line bg-white px-5 py-3 text-sm font-bold text-navy transition hover:border-navy">Cancel</Link>
        <button type="button" onClick={review} className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-navy shadow-sm transition hover:brightness-105">
          <Send size={16} /> Review and submit
        </button>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => !saving && setConfirming(false)} aria-hidden />
          <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="relative z-10 w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h3 id="confirm-title" className="font-display text-lg font-bold text-navy">Submit {trainees.length} trainee{trainees.length === 1 ? '' : 's'} to the admin?</h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/60">
              {passed} passed and {trainees.length - passed} not passed. After submitting, you can only change a trainee if the admin returns it to you.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" disabled={saving} onClick={() => setConfirming(false)} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Go back</button>
              <button type="button" disabled={saving} onClick={submit} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-bold text-white transition hover:bg-navy-deep disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
