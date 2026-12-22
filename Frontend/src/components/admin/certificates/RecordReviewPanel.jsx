import { useCallback, useEffect, useRef, useState } from 'react'
import { FileText, History, Loader2, Lock, Pencil, Undo2, X } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'
import { ApproveSection } from './ApproveSection.jsx'
import { IssuedSection } from './IssuedSection.jsx'
import { AppLoader } from '../../ui/AppLoader.jsx'
import {
  BatchDetailsFields, RecordStatusBadge, ResultBadge, batchBody, batchDetailsError, batchFormValue,
  fmtDay, fmtDateTime, fieldCls, fieldLabelCls, RESULT_LABEL,
} from '../../certificates/certShared.jsx'
import {
  fetchCertRecord, updateCertRecord, updateCertBatch, returnCertRecord,
  fetchCertTrainings, fetchCertPartners, fetchCertLocations, openPrivatePdf, recordPreviewPath,
} from '../../../lib/certificateApi.js'

const ACTIONS = {
  training_created: 'Training submitted by trainer',
  submitted: 'Submitted for review',
  resubmitted: 'Corrected and sent back by trainer',
  returned: 'Returned to trainer',
  admin_edited: 'Trainee details edited',
  training_edited: 'Training details edited',
  approved: 'Approved',
  email_sent: 'Email sent to trainee',
  email_resent: 'Email sent again to trainee',
  email_failed: 'Email to trainee not sent',
  certificate_corrected: 'Certificate corrected (same number)',
  revoked: 'Certificate revoked',
}
const FIELDS = {
  traineeName: 'Full name', traineeEmail: 'Email', company: 'Company', result: 'Result',
  trainingName: 'Training', trainingId: 'Training (list entry)', title: 'Certificate title', subtitle: 'Line under the title',
  components: 'Components', partnerId: 'Partner (list entry)', location: 'Location', trainingDate: 'Training date', issueDate: 'Issue date', expiryDate: 'Expiry date',
}
const EMAIL_NOTES = {
  sent: 'The trainer has been emailed.',
  not_configured: 'Email is not set up on this server, so the trainer was not emailed.',
  failed: 'The email to the trainer failed. Let them know another way.',
}
const showValue = (field, v) => {
  if (v === null || v === undefined || v === '') return '—'
  if (field === 'result') return RESULT_LABEL[v] || v
  if (Array.isArray(v)) return v.join('; ')
  return String(v)
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">{label}</dt>
      <dd className="mt-0.5 text-[13px] font-semibold text-navy">{children}</dd>
    </div>
  )
}

// Admin lists (inactive entries included, marked) in the shape the form uses.
async function loadAdminOptions(token) {
  const [t, p, l] = await Promise.all([fetchCertTrainings(token), fetchCertPartners(token), fetchCertLocations(token)])
  const mark = (x) => (x.isActive ? x.name : `${x.name} (inactive)`)
  return {
    trainings: t.items.map((x) => ({ ...x, name: mark(x) })),
    partners: p.items.map((x) => ({ id: x.id, name: mark(x) })),
    // Location values are matched by name, so the name stays unmarked.
    locations: l.items.map((x) => ({ id: x.id, name: x.name })),
  }
}

export function RecordReviewPanel({ token, recordId, onClose, onChanged }) {
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [mode, setMode] = useState(null) // 'trainee' | 'training' | 'return'
  const [trainee, setTrainee] = useState(null)
  const [batchForm, setBatchForm] = useState(null)
  const [options, setOptions] = useState(null)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCertRecord(token, recordId)
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load the record') })
    return () => { cancelled = true }
  }, [token, recordId, reloadKey])

  const done = useCallback((message) => {
    setNotice(message); setMode(null); setFormError(''); setComment('')
    setReloadKey((k) => k + 1); onChanged()
  }, [onChanged])

  const run = async (fn) => {
    setBusy(true); setFormError('')
    try { await fn() } catch (err) { setFormError(err.message || 'Something went wrong') } finally { setBusy(false) }
  }

  const startTraining = () => run(async () => {
    const opts = options || await loadAdminOptions(token)
    setOptions(opts)
    setBatchForm(batchFormValue(data.batch))
    setMode('training')
  })

  const record = data?.record
  const batch = data?.batch
  const locked = record?.status === 'approved'

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-label="Review trainee result"
        className="relative z-10 flex h-full w-full max-w-[760px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]">
        <div className="flex items-start justify-between gap-4 bg-navy px-8 py-6 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Review</p>
            <h3 className="mt-1 font-display text-lg font-bold">{record ? record.traineeName : 'Loading…'}</h3>
            {record && <div className="mt-2 flex flex-wrap gap-2"><RecordStatusBadge status={record.status} /><ResultBadge result={record.result} /></div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white"><X size={18} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-8 py-6">
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
          {!data && !error && <AppLoader variant="section" label="Loading" />}
          {notice && <p role="status" className="rounded-xl border-2 border-emerald-200 bg-emerald-50 p-3 text-[13px] font-semibold text-emerald-800">{notice}</p>}
          {locked && <p className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-[13px] font-semibold text-slate-700"><Lock size={14} /> Approved and locked. The trainer can no longer change it.</p>}
          {record?.status === 'returned' && (
            <p className="rounded-xl border-2 border-orange-200 bg-orange-50 p-3 text-[13px] text-orange-900"><strong>Returned with comment:</strong> <span className="whitespace-pre-wrap">{record.returnComment}</span></p>
          )}

          {data && (
            <>
              {locked && <IssuedSection key={record.updatedAt} token={token} record={record} onDone={done} />}
              {record.result === 'passed' && !locked && (
                <button type="button" disabled={busy}
                  onClick={() => run(async () => { await openPrivatePdf(recordPreviewPath(record.id), token) })}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-navy/20 bg-white py-3 text-[13px] font-bold text-navy transition hover:border-navy">
                  <FileText size={16} /> Preview certificate
                </button>
              )}
              {/* Trainee */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-navy/60">Trainee</h4>
                  {!locked && mode !== 'trainee' && (
                    <button type="button" onClick={() => { setTrainee({ traineeName: record.traineeName, traineeEmail: record.traineeEmail, company: record.company, result: record.result }); setFormError(''); setMode('trainee') }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-bold text-navy/70 hover:border-navy"><Pencil size={12} /> Edit</button>
                  )}
                </div>
                {mode === 'trainee' ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div><label className={fieldLabelCls} htmlFor="ad-name">Full name</label><input id="ad-name" className={`mt-1.5 ${fieldCls}`} maxLength={100} value={trainee.traineeName} onChange={(e) => setTrainee({ ...trainee, traineeName: e.target.value })} /></div>
                      <div><label className={fieldLabelCls} htmlFor="ad-email">Email</label><input id="ad-email" type="email" className={`mt-1.5 ${fieldCls}`} maxLength={255} value={trainee.traineeEmail} onChange={(e) => setTrainee({ ...trainee, traineeEmail: e.target.value })} /></div>
                      <div><label className={fieldLabelCls} htmlFor="ad-company">Company</label><input id="ad-company" className={`mt-1.5 ${fieldCls}`} maxLength={200} value={trainee.company} onChange={(e) => setTrainee({ ...trainee, company: e.target.value })} /></div>
                      <div><label className={fieldLabelCls} htmlFor="ad-result">Result</label>
                        <select id="ad-result" className={`mt-1.5 ${fieldCls}`} value={trainee.result} onChange={(e) => setTrainee({ ...trainee, result: e.target.value })}><option value="passed">Passed</option><option value="not_passed">Not passed</option></select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setMode(null)} className="rounded-xl border-2 border-line px-4 py-2 text-[12px] font-bold text-navy">Cancel</button>
                      <button type="button" disabled={busy} onClick={() => run(async () => { await updateCertRecord(token, record.id, trainee); done('Trainee details saved.') })}
                        className="flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-[12px] font-bold text-white disabled:opacity-50">{busy && <Loader2 size={13} className="animate-spin" />} Save</button>
                    </div>
                  </div>
                ) : (
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Detail label="Full name (printed)">{record.traineeName}</Detail>
                    <Detail label="Email (not printed)">{record.traineeEmail}</Detail>
                    <Detail label="Company">{record.company}</Detail>
                    <Detail label="Result (not printed)">{RESULT_LABEL[record.result]}</Detail>
                  </dl>
                )}
              </section>

              {/* Training */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-navy/60">Training</h4>
                  {!locked && mode !== 'training' && (
                    <button type="button" onClick={startTraining} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[11px] font-bold text-navy/70 hover:border-navy"><Pencil size={12} /> Edit</button>
                  )}
                </div>
                {mode === 'training' ? (
                  <div className="space-y-4">
                    <p className="rounded-xl bg-amber-50 p-3 text-[12px] font-semibold text-amber-800">
                      These details are shared by all {batch.otherTrainees + 1} trainees of this training. Changes apply to every trainee not yet approved; approved certificates keep their details.
                    </p>
                    <BatchDetailsFields value={batchForm} onChange={setBatchForm} options={options} showTitle />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setMode(null)} className="rounded-xl border-2 border-line px-4 py-2 text-[12px] font-bold text-navy">Cancel</button>
                      <button type="button" disabled={busy} onClick={() => {
                        const e = batchDetailsError(batchForm)
                        if (e) { setFormError(e); return }
                        run(async () => { await updateCertBatch(token, batch.id, batchBody(batchForm, { withTitle: true })); done('Training details saved.') })
                      }} className="flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-[12px] font-bold text-white disabled:opacity-50">{busy && <Loader2 size={13} className="animate-spin" />} Save</button>
                    </div>
                  </div>
                ) : (
                  <dl className="grid gap-4 sm:grid-cols-2">
                    {locked && record.result === 'passed' && (
                      <div className="text-[12px] text-navy/55 sm:col-span-2">The certificate keeps the details saved when it was approved. To change it, use “Correct certificate” above.</div>
                    )}
                    <Detail label="Training">{batch.trainingName}</Detail>
                    <Detail label="Trainer">{batch.trainer.name}<span className="block text-[11px] font-medium text-navy/50">{batch.trainer.email}</span></Detail>
                    <Detail label="Certificate title">{batch.title}{batch.subtitle && <span className="block text-[11px] font-medium text-navy/55">{batch.subtitle}</span>}</Detail>
                    <Detail label="Delivered by">{batch.partnerName ? `Afriosh in partnership with ${batch.partnerName}` : 'Afriosh'}</Detail>
                    <Detail label="Location">{batch.location}</Detail>
                    <Detail label="Training date · Issue date">{fmtDay(batch.trainingDate)} · {fmtDay(batch.issueDate)}</Detail>
                    <div className="sm:col-span-2">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Components</dt>
                      <dd><ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px] text-navy">{batch.components.map((c) => <li key={c}>{c}</li>)}</ul></dd>
                    </div>
                  </dl>
                )}
              </section>

              {/* History */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <h4 className="mb-4 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-navy/60"><History size={13} /> History</h4>
                <ol className="space-y-3">
                  {data.history.map((h) => (
                    <li key={h.id} className="border-l-2 border-line pl-4">
                      <p className="text-[13px] font-bold text-navy">{ACTIONS[h.action] || h.action}{h.scope === 'training' && h.action !== 'training_created' ? ' (whole training)' : ''}</p>
                      <p className="text-[11px] text-navy/50">{fmtDateTime(h.createdAt)}{h.actor ? ` · ${h.actor.name} (${h.actor.role})` : ''}</p>
                      {h.note && <p className="mt-1 whitespace-pre-wrap text-[12px] text-navy/70">“{h.note}”</p>}
                      {h.changes && (
                        <ul className="mt-1 space-y-0.5 text-[12px] text-navy/70">
                          {Object.entries(h.changes).map(([field, [before, after]]) => (
                            <li key={field}><strong>{FIELDS[field] || field}:</strong> {showValue(field, before)} → {showValue(field, after)}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ol>
              </section>

              {mode === 'return' && (
                <section className="rounded-2xl border-2 border-orange-200 bg-white p-5">
                  <label className={fieldLabelCls} htmlFor="ret-comment">Comment for the trainer *</label>
                  <textarea id="ret-comment" rows={4} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)}
                    placeholder="Say exactly what needs correcting, e.g. “The surname is misspelled; it should be Gemeda.”"
                    className="mt-1.5 w-full rounded-xl border-2 border-line bg-white p-3 text-[13px] text-navy outline-none focus:border-accent/50" />
                  <p className="mt-1 text-[11px] text-navy/50">The trainer sees this comment and is emailed. They correct and send it back.</p>
                </section>
              )}
              {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">{formError}</p>}
            </>
          )}
        </div>

        {record?.status === 'submitted' && mode === 'return' && (
          <div className="border-t border-line bg-white p-5">
            <div className="flex gap-3">
              <button type="button" onClick={() => { setMode(null); setFormError('') }} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy">Cancel</button>
              <button type="button" disabled={busy || !comment.trim()} onClick={() => run(async () => {
                const res = await returnCertRecord(token, record.id, comment)
                done(`Returned to the trainer. ${EMAIL_NOTES[res.email] || ''}`)
              })} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-orange-600 py-3 text-[13px] font-bold text-white transition hover:bg-orange-700 disabled:opacity-40">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Undo2 size={16} />} Return to trainer
              </button>
            </div>
          </div>
        )}
        {record?.status === 'submitted' && mode !== 'return' && mode !== 'trainee' && mode !== 'training' && (
          <ApproveSection key={record.updatedAt} token={token} record={record} batch={batch}
            onReturn={() => { setMode('return'); setFormError('') }} onDone={done} />
        )}
      </aside>
    </div>
  )
}
