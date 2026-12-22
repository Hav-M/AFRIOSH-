import { useState } from 'react'
import { CheckCircle2, FileText, Loader2, Undo2 } from 'lucide-react'
import { fieldCls, fieldLabelCls, fmtDay } from '../../certificates/certShared.jsx'
import { approveCertRecord, openPrivatePdf, recordPreviewPath } from '../../../lib/certificateApi.js'

const EMAIL_NOTES = {
  sent: 'The email was sent to the trainee.',
  not_configured: 'Email is not set up on this server, so nothing was sent. Use "Resend email" once it is set up.',
  failed: 'The email failed. Use "Resend email" to try again.',
}

// Footer of the review panel for a result waiting for review: approve it
// (with certificate number and expiry for a passed trainee) or return it.
export function ApproveSection({ token, record, batch, onReturn, onDone }) {
  const passed = record.result === 'passed'
  const [certificateNumber, setCertificateNumber] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [noExpiry, setNoExpiry] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const check = () => {
    if (!passed) return null
    if (!certificateNumber.trim()) return 'Enter the certificate number.'
    if (!noExpiry && !expiryDate) return 'Enter the expiry date, or tick "No expiry".'
    if (!noExpiry && expiryDate < batch.issueDate) return 'The expiry date cannot be before the issue date.'
    return null
  }

  const preview = async () => {
    setError('')
    try {
      await openPrivatePdf(recordPreviewPath(record.id, {
        certificateNumber: certificateNumber.trim() || undefined, expiryDate: noExpiry ? undefined : expiryDate || undefined, noExpiry: noExpiry ? 'true' : undefined,
      }), token)
    } catch (err) { setError(err.message || 'Could not open the preview') }
  }

  const start = () => { const e = check(); setError(e || ''); if (!e) setConfirming(true) }

  const approve = async () => {
    setBusy(true); setError('')
    try {
      const res = await approveCertRecord(token, record.id, passed ? { certificateNumber, expiryDate: noExpiry ? null : expiryDate, noExpiry } : {})
      onDone(`Approved. ${passed ? `Certificate ${certificateNumber.trim()} was issued. ` : ''}${EMAIL_NOTES[res.email] || ''}`)
    } catch (err) {
      setError(err.message || 'Could not approve'); setConfirming(false)
    } finally { setBusy(false) }
  }

  return (
    <div className="space-y-4 border-t border-line bg-white p-5">
      {passed ? (
        <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
          <div>
            <label className={fieldLabelCls} htmlFor="ap-number">Certificate number *</label>
            <input id="ap-number" className={`mt-1.5 ${fieldCls}`} maxLength={60} value={certificateNumber} placeholder="e.g. ET-AT-341/26"
              onChange={(e) => { setCertificateNumber(e.target.value); setConfirming(false) }} />
          </div>
          <div>
            <label className={fieldLabelCls} htmlFor="ap-expiry">Expiry date {noExpiry ? '' : '*'}</label>
            <input id="ap-expiry" type="date" disabled={noExpiry} min={batch.issueDate} className={`mt-1.5 ${fieldCls} disabled:opacity-40`} value={expiryDate}
              onChange={(e) => { setExpiryDate(e.target.value); setConfirming(false) }} />
            <label className="mt-2 flex items-center gap-2 text-[12px] font-semibold text-navy/70">
              <input type="checkbox" checked={noExpiry} onChange={(e) => { setNoExpiry(e.target.checked); setConfirming(false) }} className="size-4 accent-[#060e67]" /> No expiry
            </label>
          </div>
        </div>
      ) : (
        <p className="rounded-xl bg-slate-100 p-3 text-[13px] text-slate-700">
          This trainee did not pass. Approving sends the “not passed” email. No certificate, number or QR code is created.
        </p>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">{error}</p>}

      {confirming ? (
        <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
          <p className="text-[13px] font-semibold text-emerald-900">
            {passed
              ? <>Issue certificate <strong>{certificateNumber.trim()}</strong> ({noExpiry ? 'no expiry' : `expires ${fmtDay(expiryDate)}`}) and email it to <strong>{record.traineeEmail}</strong>?</>
              : <>Approve this “not passed” result and email <strong>{record.traineeEmail}</strong>?</>}
            {' '}The record is then locked.
          </p>
          <div className="mt-3 flex gap-3">
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="flex-1 rounded-xl border-2 border-line bg-white py-2.5 text-[13px] font-bold text-navy">Go back</button>
            <button type="button" disabled={busy} onClick={approve} className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-[13px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Yes, approve and send
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onReturn} className="flex items-center gap-2 rounded-2xl border-2 border-orange-300 px-4 py-3 text-[13px] font-bold text-orange-700 transition hover:bg-orange-50">
            <Undo2 size={16} /> Return to trainer
          </button>
          {passed && (
            <button type="button" onClick={preview} className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-3 text-[13px] font-bold text-navy transition hover:border-navy">
              <FileText size={16} /> Preview
            </button>
          )}
          <button type="button" onClick={start} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-[13px] font-bold text-white transition hover:bg-emerald-700">
            <CheckCircle2 size={16} /> {passed ? 'Approve and issue certificate' : 'Approve result'}
          </button>
        </div>
      )}
    </div>
  )
}
