import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Loader2, MessageSquareWarning, Pencil, Plus, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { AppLoader } from '../../components/ui/AppLoader.jsx'
import {
  BatchDetailsFields, TraineeRowsEditor, RecordStatusBadge, ResultBadge, batchBody, batchDetailsError, batchFormValue,
  emptyTrainee, filledTrainees, fmtDay, traineeRowsError, fieldCls, fieldLabelCls,
} from '../../components/certificates/certShared.jsx'
import {
  fetchMyBatch, fetchTrainerOptions, updateMyBatch, addMyTrainees, resubmitMyRecord,
} from '../../lib/certificateApi.js'

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-navy">{children}</dd>
    </div>
  )
}

// Compared the way the server stores them (spaces tidied, email lower-case).
const tidy = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()
const sameTrainee = (a, b) => tidy(a.traineeName) === tidy(b.traineeName)
  && tidy(a.traineeEmail).toLowerCase() === tidy(b.traineeEmail).toLowerCase()
  && tidy(a.company) === tidy(b.company)
  && a.result === b.result

// A returned trainee: shows the admin's comment and lets the trainer fix it.
// "Correct and send back" only works after a change: to this trainee, or to
// the training's shared details since it was returned.
function ReturnedRecord({ token, record, onDone }) {
  const [f, setF] = useState({ traineeName: record.traineeName, traineeEmail: record.traineeEmail, company: record.company, result: record.result })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const changed = !sameTrainee(f, record) || Boolean(record.trainingChangedSinceReturn)
  const send = async () => {
    if (!changed) return
    setError('')
    const e = traineeRowsError([f])
    if (e) { setError(e.replace('Trainee 1: ', '')); return }
    setSaving(true)
    try { await resubmitMyRecord(token, record.id, f); onDone(`${f.traineeName} was sent back to the admin.`) } catch (err) { setError(err.message || 'Could not send it back') } finally { setSaving(false) }
  }
  return (
    <div className="mt-3 space-y-3 rounded-xl border-2 border-orange-200 bg-orange-50/60 p-4">
      <p className="flex items-start gap-2 text-sm text-orange-900">
        <MessageSquareWarning size={16} className="mt-0.5 shrink-0" />
        <span><strong>Admin&apos;s comment:</strong> <span className="whitespace-pre-wrap">{record.returnComment}</span></span>
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <div><label className={fieldLabelCls} htmlFor={`r-name-${record.id}`}>Full name</label><input id={`r-name-${record.id}`} className={`mt-1.5 ${fieldCls}`} value={f.traineeName} maxLength={100} onChange={set('traineeName')} /></div>
        <div><label className={fieldLabelCls} htmlFor={`r-email-${record.id}`}>Email</label><input id={`r-email-${record.id}`} type="email" className={`mt-1.5 ${fieldCls}`} value={f.traineeEmail} maxLength={255} onChange={set('traineeEmail')} /></div>
        <div><label className={fieldLabelCls} htmlFor={`r-company-${record.id}`}>Company</label><input id={`r-company-${record.id}`} className={`mt-1.5 ${fieldCls}`} value={f.company} maxLength={200} onChange={set('company')} /></div>
        <div>
          <label className={fieldLabelCls} htmlFor={`r-result-${record.id}`}>Result</label>
          <select id={`r-result-${record.id}`} className={`mt-1.5 ${fieldCls}`} value={f.result} onChange={set('result')}>
            <option value="passed">Passed</option><option value="not_passed">Not passed</option>
          </select>
        </div>
      </div>
      <p className="text-[11px] text-navy/55">If the problem is in the training details (dates, location, components…), change them above with “Edit training details” first.</p>
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={send} disabled={saving || !changed} aria-describedby={changed ? undefined : `r-hint-${record.id}`}
          className="flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-deep disabled:cursor-not-allowed disabled:opacity-40">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Correct and send back
        </button>
        {!changed && (
          <span id={`r-hint-${record.id}`} className="text-[12px] font-semibold text-navy/55">
            Make the correction the admin asked for first. The button becomes active once something has changed.
          </span>
        )}
        {record.trainingChangedSinceReturn && sameTrainee(f, record) && (
          <span className="text-[12px] font-semibold text-emerald-700">You changed the training details, so you can send this back.</span>
        )}
      </div>
    </div>
  )
}

export function TrainerTrainingDetailPage() {
  const { id } = useParams()
  const { token } = useAuth()
  const location = useLocation()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.justSubmitted ? `Submitted ${location.state.justSubmitted} trainee${location.state.justSubmitted === 1 ? '' : 's'} to the admin for review.` : '')
  const [reloadKey, setReloadKey] = useState(0)
  const [options, setOptions] = useState(null)
  const [editing, setEditing] = useState(null) // form value while editing details
  const [adding, setAdding] = useState(null) // trainee rows while adding
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchMyBatch(token, id)
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.status === 404 ? 'This training was not found.' : err.message || 'Could not load the training.') })
    return () => { cancelled = true }
  }, [token, id, reloadKey])

  const reload = useCallback((message) => { if (message) setNotice(message); setEditing(null); setAdding(null); setFormError(''); setReloadKey((k) => k + 1) }, [])

  const startEdit = async () => {
    setFormError('')
    try {
      const opts = options || await fetchTrainerOptions(token)
      setOptions(opts)
      setEditing(batchFormValue(data.batch))
    } catch (err) { setFormError(err.message || 'Could not load the lists') }
  }

  const saveEdit = async () => {
    setFormError('')
    const e = batchDetailsError(editing)
    if (e) { setFormError(e); return }
    setBusy(true)
    try { await updateMyBatch(token, id, batchBody(editing)); reload('Training details saved. Send each returned trainee back when ready.') } catch (err) { setFormError(err.message || 'Could not save') } finally { setBusy(false) }
  }

  const saveAdd = async () => {
    setFormError('')
    const e = traineeRowsError(adding)
    if (e) { setFormError(e); return }
    setBusy(true)
    try { const res = await addMyTrainees(token, id, filledTrainees(adding)); reload(`Added ${res.added} trainee${res.added === 1 ? '' : 's'} and submitted to the admin.`) } catch (err) { setFormError(err.message || 'Could not add the trainees') } finally { setBusy(false) }
  }

  if (error) return <DashboardCard className="p-6"><p role="alert" className="text-sm font-semibold text-red-700">{error}</p><Link to="/trainer/trainings" className="mt-3 inline-block text-sm font-bold text-navy underline">Back to my trainings</Link></DashboardCard>
  if (!data) return <AppLoader variant="section" label="Loading the training" />

  const { batch, records } = data
  const returnedCount = records.filter((r) => r.status === 'returned').length
  // An inactive training/partner/location is missing from the trainer's lists.
  const missingFromLists = options && editing && (
    !options.trainings.some((t) => String(t.id) === editing.trainingId)
    || (editing.partnerId && !options.partners.some((p) => String(p.id) === editing.partnerId))
    || !options.locations.some((l) => l.name === editing.location))

  return (
    <div className="space-y-6 pb-16">
      <Link to="/trainer/trainings" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy/60 hover:text-navy"><ArrowLeft size={14} /> My trainings</Link>
      <DashboardPageHeader eyebrow="Training" title={batch.trainingName} description={`${batch.location} · ${fmtDay(batch.trainingDate)}`} />

      {notice && (
        <p role="status" className="flex items-center justify-between gap-3 rounded-xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <span className="flex items-center gap-2"><CheckCircle2 size={16} /> {notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-[11px] font-bold underline">Dismiss</button>
        </p>
      )}
      {returnedCount > 0 && !editing && (
        <p className="rounded-xl border-2 border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-900">
          The admin returned {returnedCount} trainee{returnedCount === 1 ? '' : 's'} to you. Read the comment, correct, and send back.
        </p>
      )}

      <DashboardCard className="p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-navy">Training details</h2>
          {returnedCount > 0 && !editing && (
            <button type="button" onClick={startEdit} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-bold text-navy/70 transition hover:border-navy"><Pencil size={13} /> Edit training details</button>
          )}
        </div>
        {editing ? (
          <div className="space-y-4">
            {missingFromLists && <p className="rounded-xl bg-amber-50 p-3 text-[12px] font-semibold text-amber-800">Something this training uses is no longer in the lists. Choose a current entry.</p>}
            <BatchDetailsFields value={editing} onChange={setEditing} options={options} />
            {formError && <p role="alert" className="text-sm font-semibold text-red-700">{formError}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => { setEditing(null); setFormError('') }} className="rounded-xl border-2 border-line px-5 py-2.5 text-sm font-bold text-navy">Cancel</button>
              <button type="button" onClick={saveEdit} disabled={busy} className="flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy && <Loader2 size={14} className="animate-spin" />} Save details</button>
            </div>
          </div>
        ) : (
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Certificate title">{batch.title}{batch.subtitle && <span className="block text-[12px] font-medium text-navy/55">{batch.subtitle}</span>}</Detail>
            <Detail label="Delivered by">{batch.partnerName ? `Afriosh in partnership with ${batch.partnerName}` : 'Afriosh'}</Detail>
            <Detail label="Location">{batch.location}</Detail>
            <Detail label="Training date">{fmtDay(batch.trainingDate)}</Detail>
            <Detail label="Issue date">{fmtDay(batch.issueDate)}</Detail>
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Components included</dt>
              <dd><ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-navy">{batch.components.map((c) => <li key={c}>{c}</li>)}</ul></dd>
            </div>
          </dl>
        )}
        {formError && !editing && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{formError}</p>}
      </DashboardCard>

      <DashboardCard className="p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-navy">Trainees ({records.length})</h2>
          {!adding && (
            <button type="button" onClick={() => { setFormError(''); setAdding([emptyTrainee()]) }} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-bold text-navy/70 transition hover:border-navy"><Plus size={13} /> Add trainees</button>
          )}
        </div>
        <ul className="divide-y divide-line">
          {records.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-navy">{r.traineeName}</p>
                  <p className="text-[12px] text-navy/55">{r.traineeEmail} · {r.company}</p>
                </div>
                <div className="flex items-center gap-2"><ResultBadge result={r.result} /><RecordStatusBadge status={r.status} /></div>
              </div>
              {r.status === 'returned' && <ReturnedRecord token={token} record={r} onDone={reload} />}
            </li>
          ))}
        </ul>
        {adding && (
          <div className="mt-4 space-y-4 border-t border-line pt-5">
            <h3 className="text-sm font-bold text-navy">Add trainees to this training</h3>
            <TraineeRowsEditor rows={adding} onChange={setAdding} />
            {formError && <p role="alert" className="text-sm font-semibold text-red-700">{formError}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => { setAdding(null); setFormError('') }} className="rounded-xl border-2 border-line px-5 py-2.5 text-sm font-bold text-navy">Cancel</button>
              <button type="button" onClick={saveAdd} disabled={busy} className="flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Submit to admin</button>
            </div>
          </div>
        )}
      </DashboardCard>
    </div>
  )
}
