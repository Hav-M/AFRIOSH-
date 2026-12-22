import { useState } from 'react'
import { Ban, FileText, Loader2, Mail, PenLine, RefreshCw } from 'lucide-react'
import { ComponentsEditor, fieldCls, fieldLabelCls, fmtDay, fmtDateTime } from '../../certificates/certShared.jsx'
import {
  openPrivatePdf, issuedCertificatePath, resendCertEmail, correctCertificate, revokeCertificate,
} from '../../../lib/certificateApi.js'

const CERT_STATUS = {
  valid: { label: 'Valid', cls: 'bg-emerald-100 text-emerald-700' },
  expired: { label: 'Expired', cls: 'bg-amber-100 text-amber-800' },
  revoked: { label: 'Revoked', cls: 'bg-red-100 text-red-700' },
}
export function CertStatusBadge({ status }) {
  const s = CERT_STATUS[status]
  if (!s) return null
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${s.cls}`}>{s.label}</span>
}

const EMAIL = {
  sent: { label: 'Sent', cls: 'text-emerald-700' },
  failed: { label: 'Failed', cls: 'text-red-700' },
  not_configured: { label: 'Not sent: email is not set up on this server', cls: 'text-amber-700' },
  pending: { label: 'Sending…', cls: 'text-navy/60' },
}
const EMAIL_NOTES = {
  sent: 'The email was sent.',
  not_configured: 'Email is not set up on this server, so nothing was sent.',
  failed: 'The email failed. Try again later.',
}

const isoFromPrinted = (s) => (s ? `${s.slice(6, 10)}-${s.slice(3, 5)}-${s.slice(0, 2)}` : '')

function CorrectForm({ token, record, onCancel, onDone }) {
  const d = record.issuedData || {}
  const [f, setF] = useState({
    traineeName: d.traineeName || '', company: d.company || '', traineeEmail: record.traineeEmail,
    trainingName: d.trainingName || '', title: d.title || '', subtitle: d.subtitle || '', location: d.location || '',
    trainingDate: isoFromPrinted(d.trainingDate), issueDate: isoFromPrinted(d.issueDate),
    expiryDate: record.expiryDate || '', noExpiry: record.noExpiry, components: [...(d.components || [])],
    sendEmail: true, note: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const text = (id, label, k, max) => (
    <div><label className={fieldLabelCls} htmlFor={id}>{label}</label><input id={id} className={`mt-1.5 ${fieldCls}`} maxLength={max} value={f[k]} onChange={set(k)} /></div>
  )
  const save = async () => {
    setError('')
    if (!f.noExpiry && !f.expiryDate) { setError('Enter the expiry date, or tick "No expiry".'); return }
    setBusy(true)
    try {
      const body = { ...f, components: f.components.filter((c) => c.trim()), expiryDate: f.noExpiry ? null : f.expiryDate }
      const res = await correctCertificate(token, record.id, body)
      onDone(`Certificate corrected under the same number.${res.email ? ` ${EMAIL_NOTES[res.email] || ''}` : ' The trainee was not emailed.'}`)
    } catch (err) { setError(err.message || 'Could not correct the certificate') } finally { setBusy(false) }
  }
  return (
    <div className="space-y-4 rounded-2xl border-2 border-navy/20 bg-white p-5">
      <p className="text-[13px] font-semibold text-navy">Correct certificate {record.certificateNumber}. The number and QR code stay the same; the verification page shows the corrected details.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {text('c-name', 'Full name', 'traineeName', 100)}
        {text('c-company', 'Company', 'company', 200)}
        <div><label className={fieldLabelCls} htmlFor="c-email">Email (not printed)</label><input id="c-email" type="email" className={`mt-1.5 ${fieldCls}`} maxLength={255} value={f.traineeEmail} onChange={set('traineeEmail')} /></div>
        {text('c-training', 'Training', 'trainingName', 200)}
        {text('c-title', 'Certificate title', 'title', 200)}
        {text('c-subtitle', 'Line under the title', 'subtitle', 255)}
        {text('c-location', 'Location', 'location', 200)}
        <div><label className={fieldLabelCls} htmlFor="c-tdate">Training date</label><input id="c-tdate" type="date" className={`mt-1.5 ${fieldCls}`} value={f.trainingDate} onChange={set('trainingDate')} /></div>
        <div><label className={fieldLabelCls} htmlFor="c-idate">Issue date</label><input id="c-idate" type="date" className={`mt-1.5 ${fieldCls}`} value={f.issueDate} onChange={set('issueDate')} /></div>
        <div>
          <label className={fieldLabelCls} htmlFor="c-expiry">Expiry date</label>
          <input id="c-expiry" type="date" disabled={f.noExpiry} className={`mt-1.5 ${fieldCls} disabled:opacity-40`} value={f.expiryDate || ''} onChange={set('expiryDate')} />
          <label className="mt-2 flex items-center gap-2 text-[12px] font-semibold text-navy/70"><input type="checkbox" className="size-4 accent-[#060e67]" checked={f.noExpiry} onChange={(e) => setF((p) => ({ ...p, noExpiry: e.target.checked }))} /> No expiry</label>
        </div>
      </div>
      <div><span className={fieldLabelCls}>Components</span><div className="mt-2"><ComponentsEditor value={f.components} onChange={(c) => setF((p) => ({ ...p, components: c }))} /></div></div>
      <div><label className={fieldLabelCls} htmlFor="c-note">Reason for the correction (kept in the history)</label><input id="c-note" className={`mt-1.5 ${fieldCls}`} maxLength={1000} value={f.note} onChange={set('note')} placeholder="e.g. Surname misspelled" /></div>
      <label className="flex items-center gap-2 text-[13px] font-semibold text-navy"><input type="checkbox" className="size-4 accent-[#060e67]" checked={f.sendEmail} onChange={(e) => setF((p) => ({ ...p, sendEmail: e.target.checked }))} /> Email the corrected certificate to the trainee</label>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="rounded-xl border-2 border-line px-4 py-2.5 text-[13px] font-bold text-navy">Cancel</button>
        <button type="button" disabled={busy} onClick={save} className="flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{busy && <Loader2 size={14} className="animate-spin" />} Save correction</button>
      </div>
    </div>
  )
}

function RevokeForm({ token, record, onCancel, onDone }) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const revoke = async () => {
    setError('')
    if (!reason.trim()) { setError('Write the reason for revoking this certificate.'); return }
    setBusy(true)
    try { await revokeCertificate(token, record.id, reason); onDone(`Certificate ${record.certificateNumber} was revoked. Its verification page now shows “Revoked”.`) } catch (err) { setError(err.message || 'Could not revoke') } finally { setBusy(false) }
  }
  return (
    <div className="space-y-3 rounded-2xl border-2 border-red-200 bg-white p-5">
      <p className="text-[13px] font-semibold text-red-800">Revoke certificate {record.certificateNumber}? Anyone checking it will see “Revoked”. This cannot be undone; issue a new certificate if needed.</p>
      <label className={fieldLabelCls} htmlFor="rv-reason">Reason (kept in the history, not shown publicly) *</label>
      <textarea id="rv-reason" rows={3} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border-2 border-line p-3 text-[13px] text-navy outline-none focus:border-red-300" />
      {error && <p role="alert" className="text-[13px] font-semibold text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="rounded-xl border-2 border-line px-4 py-2.5 text-[13px] font-bold text-navy">Cancel</button>
        <button type="button" disabled={busy} onClick={revoke} className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-[13px] font-bold text-white disabled:opacity-50">{busy ? <Loader2 size={14} className="animate-spin" /> : <Ban size={14} />} Revoke certificate</button>
      </div>
    </div>
  )
}

// Shown in the review panel for an approved result.
export function IssuedSection({ token, record, onDone }) {
  const passed = record.result === 'passed'
  const [mode, setMode] = useState(null) // 'correct' | 'revoke'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const revoked = Boolean(record.revokedAt)
  const email = EMAIL[record.emailStatus]

  const run = async (fn) => { setBusy(true); setError(''); try { await fn() } catch (err) { setError(err.message || 'Something went wrong') } finally { setBusy(false) } }
  const finish = (msg) => { setMode(null); onDone(msg) }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-navy/60">{passed ? 'Certificate' : 'Result sent'}</h4>
      {passed ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Status</dt><dd className="mt-1"><CertStatusBadge status={record.certificateStatus} /></dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Certificate number</dt><dd className="mt-0.5 text-[13px] font-semibold text-navy">{record.certificateNumber}</dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Expiry date</dt><dd className="mt-0.5 text-[13px] font-semibold text-navy">{record.noExpiry ? 'No expiry' : fmtDay(record.expiryDate)}</dd></div>
          <div><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/45">Verification code</dt><dd className="mt-0.5 font-mono text-[13px] font-semibold text-navy">{record.verifyCode}</dd></div>
          {revoked && <div className="sm:col-span-2"><dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-600">Revoked {fmtDateTime(record.revokedAt)}</dt><dd className="mt-0.5 whitespace-pre-wrap text-[13px] text-red-800">{record.revokeReason}</dd></div>}
        </dl>
      ) : (
        <p className="text-[13px] text-navy/70">The “not passed” email is sent after approval. No certificate was created.</p>
      )}

      <div className="rounded-xl bg-surface p-3 text-[13px]">
        <span className="font-bold text-navy">Email to trainee: </span>
        <span className={`font-semibold ${email?.cls || 'text-navy/60'}`}>{email?.label || '—'}</span>
        {record.emailStatus === 'sent' && record.emailSentAt && <span className="text-navy/55"> · {fmtDateTime(record.emailSentAt)}</span>}
        {record.emailSendCount > 1 && <span className="text-navy/55"> · sent {record.emailSendCount} times</span>}
        {record.emailStatus === 'failed' && record.emailError && <p className="mt-1 text-[12px] text-red-700">{record.emailError}</p>}
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">{error}</p>}

      {mode === 'correct' && <CorrectForm token={token} record={record} onCancel={() => setMode(null)} onDone={finish} />}
      {mode === 'revoke' && <RevokeForm token={token} record={record} onCancel={() => setMode(null)} onDone={finish} />}

      {!mode && (
        <div className="flex flex-wrap gap-2">
          {passed && (
            <button type="button" disabled={busy} onClick={() => run(() => openPrivatePdf(issuedCertificatePath(record.id), token))}
              className="flex items-center gap-1.5 rounded-xl border-2 border-line px-3.5 py-2 text-[12px] font-bold text-navy hover:border-navy"><FileText size={14} /> Open certificate</button>
          )}
          {!revoked && (
            <button type="button" disabled={busy} onClick={() => run(async () => { const r = await resendCertEmail(token, record.id); onDone(`Email resent. ${EMAIL_NOTES[r.email] || ''}`) })}
              className="flex items-center gap-1.5 rounded-xl border-2 border-line px-3.5 py-2 text-[12px] font-bold text-navy hover:border-navy">
              {busy ? <Loader2 size={14} className="animate-spin" /> : record.emailStatus === 'sent' ? <Mail size={14} /> : <RefreshCw size={14} />} Resend email
            </button>
          )}
          {passed && !revoked && (
            <>
              <button type="button" onClick={() => setMode('correct')} className="flex items-center gap-1.5 rounded-xl border-2 border-line px-3.5 py-2 text-[12px] font-bold text-navy hover:border-navy"><PenLine size={14} /> Correct certificate</button>
              <button type="button" onClick={() => setMode('revoke')} className="flex items-center gap-1.5 rounded-xl border-2 border-red-200 px-3.5 py-2 text-[12px] font-bold text-red-600 hover:bg-red-50"><Ban size={14} /> Revoke</button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
