import { useEffect, useState } from 'react'
import { FileText, Loader2, RotateCcw, Save } from 'lucide-react'
import { inputCls, labelCls } from './CertDrawer.jsx'
import { fetchCertWording, saveCertWording, openPrivatePdf, certificateSamplePath } from '../../../lib/certificateApi.js'

// Edit the fixed texts printed on certificates. Each can go back to the
// original. Certificates already issued keep the wording they were issued with.
export function CertificateWordingEditor({ token, onError, onNotice }) {
  const [data, setData] = useState(null) // { fields, defaults, values, overrides }
  const [draft, setDraft] = useState({})
  const [busy, setBusy] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCertWording(token)
      .then((d) => { if (!cancelled) { setData(d); setDraft(d.values) } })
      .catch((err) => { if (!cancelled) onError(err.message || 'Could not load the wording') })
    return () => { cancelled = true }
  }, [token, onError])

  if (!data) return <p className="text-[13px] text-navy/50">Loading wording…</p>

  const changes = Object.fromEntries(data.fields.map((f) => [f.key, draft[f.key]]).filter(([k, v]) => v !== data.values[k]))
  const dirty = Object.keys(changes).length > 0

  const run = async (what, fn) => { setBusy(what); onError(''); try { await fn() } catch (err) { onError(err.message || 'Something went wrong') } finally { setBusy('') } }
  const apply = (d, msg) => { setData(d); setDraft(d.values); onNotice(msg) }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {data.fields.map((f) => {
          const changed = data.overrides[f.key] !== undefined
          return (
            <div key={f.key} className={f.max > 60 ? 'md:col-span-2' : ''}>
              <div className="flex items-end justify-between gap-2">
                <label className={labelCls} htmlFor={`w-${f.key}`}>{f.label}{changed && <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[9px] text-accent">changed</span>}</label>
                {changed && (
                  <button type="button" disabled={Boolean(busy)} onClick={() => run(f.key, async () => apply(await saveCertWording(token, { [f.key]: null }), `“${f.label}” is back to the original.`))}
                    className="flex items-center gap-1 text-[11px] font-bold text-navy/60 hover:text-navy disabled:opacity-40">
                    {busy === f.key ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />} Reset to original
                  </button>
                )}
              </div>
              <input id={`w-${f.key}`} className={`mt-1.5 ${inputCls}`} maxLength={f.max} value={draft[f.key] ?? ''}
                onChange={(e) => setDraft((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={data.defaults[f.key]} />
              <p className="mt-1 text-[11px] text-navy/45">
                {changed ? <>Original: “{data.defaults[f.key]}”. </> : null}{f.note ? `${f.note}. ` : ''}Up to {f.max} characters.
              </p>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        {dirty && (
          <button type="button" onClick={() => setDraft(data.values)} className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-3 text-[12px] font-bold text-navy hover:border-navy">
            <RotateCcw size={15} /> Undo changes
          </button>
        )}
        <button type="button" disabled={Boolean(busy)} onClick={() => run('sample', () => openPrivatePdf(certificateSamplePath('standard'), token))}
          className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-3 text-[12px] font-bold text-navy hover:border-navy disabled:opacity-50">
          {busy === 'sample' ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />} Preview saved wording
        </button>
        <button type="button" disabled={Boolean(busy) || !dirty} onClick={() => run('save', async () => apply(await saveCertWording(token, changes), 'Wording saved. Certificates approved from now on use it.'))}
          className="flex items-center gap-2 rounded-2xl bg-navy px-6 py-3 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-40">
          {busy === 'save' ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save wording
        </button>
      </div>
    </div>
  )
}
