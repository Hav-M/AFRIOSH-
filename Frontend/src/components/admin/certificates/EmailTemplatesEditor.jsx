import { useEffect, useRef, useState } from 'react'
import { Eye, Loader2, RotateCcw, Save } from 'lucide-react'
import { inputCls, labelCls } from './CertDrawer.jsx'
import { fetchEmailTemplates, saveEmailTemplate, previewEmailTemplate } from '../../../lib/certificateApi.js'

const TYPES = [
  { key: 'certificate', label: 'Certificate email', hint: 'Sent with the certificate PDF attached when a passed result is approved.' },
  { key: 'notPassed', label: '“Not passed” email', hint: 'Sent when a “not passed” result is approved. No certificate is attached.' },
]

// Edit the two emails to trainees. Placeholders like {{trainee_name}} are
// filled in when the email is sent; the server refuses unknown ones.
export function EmailTemplatesEditor({ token, onError, onSaved }) {
  const [templates, setTemplates] = useState(null)
  const [type, setType] = useState('certificate')
  const [draft, setDraft] = useState(null) // { subject, body }
  const [preview, setPreview] = useState(null) // { subject, html }
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const bodyRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    fetchEmailTemplates(token)
      .then((d) => { if (!cancelled) { setTemplates(d.templates); setDraft({ subject: d.templates.certificate.subject, body: d.templates.certificate.body }) } })
      .catch((err) => { if (!cancelled) onError(err.message || 'Could not load the emails') })
    return () => { cancelled = true }
  }, [token, onError])

  if (!templates || !draft) return <p className="text-[13px] text-navy/50">Loading emails…</p>

  const saved = templates[type]
  const dirty = draft.subject !== saved.subject || draft.body !== saved.body

  const switchTo = (key) => {
    if (dirty && !window.confirm('Discard your unsaved changes to this email?')) return
    setType(key); setDraft({ subject: templates[key].subject, body: templates[key].body }); setPreview(null); setError('')
  }

  const insert = (name) => {
    const el = bodyRef.current
    const token_ = `{{${name}}}`
    if (!el) { setDraft((d) => ({ ...d, body: d.body + token_ })); return }
    const start = el.selectionStart ?? draft.body.length
    const end = el.selectionEnd ?? draft.body.length
    const body = draft.body.slice(0, start) + token_ + draft.body.slice(end)
    setDraft((d) => ({ ...d, body }))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + token_.length, start + token_.length) })
  }

  const run = async (what, fn) => { setBusy(what); setError(''); try { await fn() } catch (err) { setError(err.message || 'Something went wrong') } finally { setBusy('') } }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Email">
        {TYPES.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={type === t.key} onClick={() => switchTo(t.key)}
            className={`rounded-xl px-4 py-2.5 text-[12px] font-black uppercase tracking-wider transition ${type === t.key ? 'bg-navy text-white' : 'border-2 border-line bg-white text-navy/60 hover:border-navy hover:text-navy'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-[12px] text-navy/55">{TYPES.find((t) => t.key === type).hint}</p>

      <div>
        <label className={labelCls} htmlFor="tpl-subject">Subject *</label>
        <input id="tpl-subject" className={`mt-1.5 ${inputCls}`} maxLength={200} value={draft.subject} onChange={(e) => { setDraft({ ...draft, subject: e.target.value }); setPreview(null) }} />
      </div>
      <div>
        <label className={labelCls} htmlFor="tpl-body">Message *</label>
        <textarea id="tpl-body" ref={bodyRef} rows={14} maxLength={10000} value={draft.body}
          onChange={(e) => { setDraft({ ...draft, body: e.target.value }); setPreview(null) }}
          className="mt-1.5 w-full rounded-xl border-2 border-line bg-surface p-4 font-mono text-[13px] leading-relaxed text-navy outline-none transition focus:border-accent/40 focus:bg-white" />
        <div className="mt-2">
          <span className="text-[11px] font-bold text-navy/55">Insert a placeholder (filled in for each trainee): </span>
          <span className="mt-1 inline-flex flex-wrap gap-1.5">
            {saved.placeholders.map((p) => (
              <button key={p} type="button" onClick={() => insert(p)} className="rounded-lg border border-line bg-white px-2 py-1 font-mono text-[11px] font-semibold text-navy transition hover:border-navy">{`{{${p}}}`}</button>
            ))}
          </span>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-[13px] font-semibold text-red-700">{error}</p>}

      <div className="flex flex-wrap justify-end gap-3">
        {dirty && (
          <button type="button" onClick={() => { setDraft({ subject: saved.subject, body: saved.body }); setPreview(null); setError('') }}
            className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-3 text-[12px] font-bold text-navy hover:border-navy"><RotateCcw size={15} /> Undo changes</button>
        )}
        <button type="button" disabled={Boolean(busy)} onClick={() => run('preview', async () => { const p = await previewEmailTemplate(token, type, draft); setPreview(p) })}
          className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-3 text-[12px] font-bold text-navy hover:border-navy disabled:opacity-50">
          {busy === 'preview' ? <Loader2 size={15} className="animate-spin" /> : <Eye size={15} />} Preview
        </button>
        <button type="button" disabled={Boolean(busy) || !dirty} onClick={() => run('save', async () => {
          const d = await saveEmailTemplate(token, type, draft)
          setTemplates(d.templates); setDraft({ subject: d.templates[type].subject, body: d.templates[type].body })
          onSaved(`${TYPES.find((t) => t.key === type).label} saved. The next email uses the new text.`)
        })} className="flex items-center gap-2 rounded-2xl bg-navy px-6 py-3 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-40">
          {busy === 'save' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save email
        </button>
      </div>

      {preview && (
        <div className="overflow-hidden rounded-2xl border-2 border-line">
          <p className="border-b border-line bg-surface px-4 py-2 text-[12px] text-navy/70"><strong>Subject:</strong> {preview.subject} <span className="text-navy/40">(sample values)</span></p>
          <iframe title="Email preview" sandbox="" srcDoc={preview.html} className="h-[520px] w-full bg-white" />
        </div>
      )}
    </div>
  )
}
