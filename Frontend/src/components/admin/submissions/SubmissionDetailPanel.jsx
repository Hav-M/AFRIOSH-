import { useRef, useState } from 'react'
import { X, Download, Loader2, Save } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'
import { SubmissionStatusBadge } from './SubmissionStatusBadge.jsx'
import { SUBMISSION_STATUS_OPTIONS } from './submissionStatus.js'

// Generic, config-driven detail/edit panel for any public submission inbox.
// Mounted with key={submission.id} by the parent so state inits fresh per row.
export function SubmissionDetailPanel({ submission, config, token, onClose, onUpdated }) {
  const [status, setStatus] = useState(submission.status || 'new')
  const [notes, setNotes] = useState(submission.adminNotes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fileBusy, setFileBusy] = useState('')
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)

  const dirty = status !== (submission.status || 'new') || notes !== (submission.adminNotes || '')

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const data = await config.updateFn(token, submission.id, { status, adminNotes: notes })
      onUpdated?.(data.item)
      onClose()
    } catch (err) {
      setError(err.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handleFile = async (kind) => {
    if (!config.fetchFileUrl) return
    setFileBusy(kind)
    setError('')
    try {
      const url = await config.fetchFileUrl(token, submission.id, kind)
      window.open(url, '_blank', 'noopener')
    } catch (err) {
      setError(err.message || 'Could not open file')
    } finally {
      setFileBusy('')
    }
  }

  const fmtDate = (v) => (v ? new Date(v).toLocaleString() : '—')

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${config.singular} detail`}
        className="relative z-10 flex h-full w-full max-w-[520px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]"
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-navy px-8 py-7 text-white">
          <div className="absolute -right-16 -top-16 size-48 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">{config.title}</p>
              <h3 className="mt-1 font-display text-lg font-bold">{config.heading(submission)}</h3>
              <div className="mt-3"><SubmissionStatusBadge status={submission.status} /></div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-7 space-y-6">
          {/* Detail fields */}
          <dl className="space-y-4">
            {config.detail.map((f) => {
              const value = f.get(submission)
              if (value === null || value === undefined || value === '') return null
              return (
                <div key={f.label}>
                  <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-navy/55">{f.label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-[13px] font-semibold text-navy">{value}</dd>
                </div>
              )
            })}
            <div>
              <dt className="text-[10px] font-black uppercase tracking-[0.18em] text-navy/55">Submitted</dt>
              <dd className="mt-1 text-[13px] font-semibold text-navy">{fmtDate(submission.createdAt)}</dd>
            </div>
          </dl>

          {/* File downloads (job-seekers) */}
          {config.files?.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-navy/55">Documents</p>
              <div className="flex flex-wrap gap-2">
                {config.files.map((file) =>
                  file.has(submission) ? (
                    <button
                      key={file.kind}
                      type="button"
                      onClick={() => handleFile(file.kind)}
                      disabled={fileBusy === file.kind}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-line bg-white px-4 py-2.5 text-[12px] font-bold text-navy transition hover:border-accent hover:text-accent disabled:opacity-50"
                    >
                      {fileBusy === file.kind ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      {file.label}
                    </button>
                  ) : null
                )}
              </div>
            </div>
          )}

          {/* Status + notes editor */}
          <div className="rounded-2xl border border-line/60 bg-white p-5 space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-[0.18em] text-navy/55">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-2 h-11 w-full rounded-xl border-2 border-line bg-surface px-3 text-[13px] font-bold text-navy outline-none transition focus:border-accent/40 focus:bg-white"
              >
                {SUBMISSION_STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-[0.18em] text-navy/55">Admin notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Internal notes about this submission…"
                className="mt-2 w-full rounded-xl border-2 border-line bg-surface p-3 text-[13px] font-medium text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40 focus:bg-white"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-50 p-3">
              <p className="text-[12px] font-medium text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-line bg-white p-5">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-30"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} strokeWidth={3} />}
              Save changes
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
