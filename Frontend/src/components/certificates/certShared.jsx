/* eslint-disable react-refresh/only-export-components -- small shared helpers and components for certificate pages */
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'

export const MAX_COMPONENTS = 12
export const MAX_TRAINEES = 100

export const fieldCls = 'h-11 w-full rounded-xl border-2 border-line bg-white px-4 text-[13px] font-semibold text-navy outline-none transition focus:border-accent/50'
export const fieldLabelCls = 'block text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/55'

// YYYY-MM-DD → DD/MM/YYYY (as printed on the certificate).
export const fmtDay = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '—')
export const fmtDateTime = (s) => (s ? new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—')
// Today in Addis Ababa as YYYY-MM-DD (the server checks the same rule).
export const todayInAddis = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Addis_Ababa' }).format(new Date())

export const RECORD_STATUS = {
  submitted: { label: 'Waiting for review', cls: 'bg-amber-100 text-amber-700' },
  returned: { label: 'Returned', cls: 'bg-orange-100 text-orange-700' },
  approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700' },
}
export const RESULT_LABEL = { passed: 'Passed', not_passed: 'Not passed' }

export function RecordStatusBadge({ status }) {
  const s = RECORD_STATUS[status] || { label: status, cls: 'bg-slate-100 text-slate-600' }
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${s.cls}`}>{s.label}</span>
}

export function ResultBadge({ result }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${result === 'passed' ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-700'}`}>
      {RESULT_LABEL[result] || result}
    </span>
  )
}

// Editable list of training components (add, remove, reorder).
export function ComponentsEditor({ value, onChange, inputClassName = fieldCls, idPrefix = 'comp' }) {
  const list = value.length ? value : ['']
  const set = (i, v) => onChange(list.map((c, j) => (j === i ? v : c)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const next = [...list]; [next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const remove = (i) => onChange(list.length > 1 ? list.filter((_, j) => j !== i) : [''])
  const add = () => { if (list.length < MAX_COMPONENTS) onChange([...list, '']) }
  return (
    <div>
      <ol className="space-y-2">
        {list.map((c, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-5 text-right text-[11px] font-bold text-navy/40">{i + 1}.</span>
            <input id={`${idPrefix}-${i}`} aria-label={`Component ${i + 1}`} className={inputClassName} value={c} maxLength={150} onChange={(e) => set(i, e.target.value)} />
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move component ${i + 1} up`} className="rounded-lg p-1.5 text-navy/50 hover:bg-surface disabled:opacity-25"><ArrowUp size={14} /></button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Move component ${i + 1} down`} className="rounded-lg p-1.5 text-navy/50 hover:bg-surface disabled:opacity-25"><ArrowDown size={14} /></button>
            <button type="button" onClick={() => remove(i)} aria-label={`Remove component ${i + 1}`} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={add} disabled={list.length >= MAX_COMPONENTS}
        className="mt-2 flex items-center gap-1 text-[12px] font-bold text-accent disabled:opacity-40">
        <Plus size={13} /> Add component ({list.length}/{MAX_COMPONENTS})
      </button>
    </div>
  )
}

export const emptyTrainee = () => ({ traineeName: '', traineeEmail: '', company: '', result: '' })

// Editable table of trainees (name, email, company, result).
export function TraineeRowsEditor({ rows, onChange }) {
  const set = (i, k, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const remove = (i) => onChange(rows.length > 1 ? rows.filter((_, j) => j !== i) : [emptyTrainee()])
  const add = () => { if (rows.length < MAX_TRAINEES) onChange([...rows, emptyTrainee()]) }
  return (
    <div>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <fieldset key={i} className="grid gap-3 rounded-xl border-2 border-line bg-white p-4 md:grid-cols-[1.3fr_1.3fr_1fr_auto_auto] md:items-end">
            <legend className="sr-only">Trainee {i + 1}</legend>
            <div>
              <label className={fieldLabelCls} htmlFor={`t-name-${i}`}>{i + 1}. Full name *</label>
              <input id={`t-name-${i}`} className={`mt-1.5 ${fieldCls}`} value={r.traineeName} maxLength={100} onChange={(e) => set(i, 'traineeName', e.target.value)} placeholder="As it should appear on the certificate" />
            </div>
            <div>
              <label className={fieldLabelCls} htmlFor={`t-email-${i}`}>Email *</label>
              <input id={`t-email-${i}`} type="email" className={`mt-1.5 ${fieldCls}`} value={r.traineeEmail} maxLength={255} onChange={(e) => set(i, 'traineeEmail', e.target.value)} />
            </div>
            <div>
              <label className={fieldLabelCls} htmlFor={`t-company-${i}`}>Company *</label>
              <input id={`t-company-${i}`} className={`mt-1.5 ${fieldCls}`} value={r.company} maxLength={200} onChange={(e) => set(i, 'company', e.target.value)} />
            </div>
            <div>
              <span className={fieldLabelCls} id={`t-result-${i}`}>Result *</span>
              <div className="mt-1.5 flex h-11 overflow-hidden rounded-xl border-2 border-line" role="radiogroup" aria-labelledby={`t-result-${i}`}>
                {[['passed', 'Passed'], ['not_passed', 'Not passed']].map(([val, lab]) => (
                  <button key={val} type="button" role="radio" aria-checked={r.result === val} onClick={() => set(i, 'result', val)}
                    className={`whitespace-nowrap px-3 text-[12px] font-bold transition ${r.result === val ? (val === 'passed' ? 'bg-sky-600 text-white' : 'bg-slate-700 text-white') : 'bg-white text-navy/60 hover:bg-surface'}`}>
                    {lab}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => remove(i)} aria-label={`Remove trainee ${i + 1}`} className="flex h-11 items-center justify-center rounded-xl px-3 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
          </fieldset>
        ))}
      </div>
      <button type="button" onClick={add} disabled={rows.length >= MAX_TRAINEES}
        className="mt-3 flex items-center gap-1.5 rounded-xl border-2 border-dashed border-line px-4 py-2.5 text-[12px] font-bold text-navy/70 transition hover:border-navy disabled:opacity-40">
        <Plus size={14} /> Add another trainee
      </button>
    </div>
  )
}

// Checks the trainee rows in the browser before sending (the server checks again).
export function traineeRowsError(rows) {
  const filled = rows.filter((r) => r.traineeName.trim() || r.traineeEmail.trim() || r.company.trim() || r.result)
  if (!filled.length) return 'Add at least one trainee.'
  for (const [i, r] of filled.entries()) {
    if (!r.traineeName.trim() || !r.traineeEmail.trim() || !r.company.trim()) return `Trainee ${i + 1}: fill in the full name, email and company.`
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.traineeEmail.trim())) return `Trainee ${i + 1}: enter a valid email.`
    if (!r.result) return `Trainee ${i + 1}: choose Passed or Not passed.`
  }
  return null
}
export const filledTrainees = (rows) => rows.filter((r) => r.traineeName.trim() || r.traineeEmail.trim() || r.company.trim() || r.result)

// The shared training details: training (fills title and components),
// components, partner, location and dates.
export function BatchDetailsFields({ value, onChange, options, showTitle = false }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  const pickTraining = (id) => {
    const t = options.trainings.find((x) => String(x.id) === String(id))
    onChange({ ...value, trainingId: id, components: t ? [...t.components] : value.components, title: t ? t.title : value.title, subtitle: t ? t.subtitle || '' : value.subtitle })
  }
  const today = todayInAddis()
  return (
    <div className="space-y-5">
      <div>
        <label className={fieldLabelCls} htmlFor="b-training">Training *</label>
        <select id="b-training" className={`mt-1.5 ${fieldCls}`} value={value.trainingId} onChange={(e) => pickTraining(e.target.value)}>
          <option value="">Choose a training…</option>
          {options.trainings.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      {showTitle && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={fieldLabelCls} htmlFor="b-title">Certificate title *</label>
            <input id="b-title" className={`mt-1.5 ${fieldCls}`} value={value.title} maxLength={200} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div>
            <label className={fieldLabelCls} htmlFor="b-subtitle">Line under the title</label>
            <input id="b-subtitle" className={`mt-1.5 ${fieldCls}`} value={value.subtitle} maxLength={255} onChange={(e) => set('subtitle', e.target.value)} />
          </div>
        </div>
      )}
      {value.trainingId && (
        <div>
          <span className={fieldLabelCls}>Components included *</span>
          <p className="mb-2 mt-1 text-[11px] text-navy/50">Filled in from the training. Adjust them if this session was different.</p>
          <ComponentsEditor value={value.components} onChange={(c) => set('components', c)} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={fieldLabelCls} htmlFor="b-partner">Delivered in partnership with</label>
          <select id="b-partner" className={`mt-1.5 ${fieldCls}`} value={value.partnerId ?? ''} onChange={(e) => set('partnerId', e.target.value)}>
            <option value="">No partner (Delivered by Afriosh)</option>
            {options.partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className={fieldLabelCls} htmlFor="b-location">Location *</label>
          <select id="b-location" className={`mt-1.5 ${fieldCls}`} value={value.location} onChange={(e) => set('location', e.target.value)}>
            <option value="">Choose a location…</option>
            {options.locations.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </select>
        </div>
        <div>
          <label className={fieldLabelCls} htmlFor="b-tdate">Training date *</label>
          <input id="b-tdate" type="date" max={today} className={`mt-1.5 ${fieldCls}`} value={value.trainingDate} onChange={(e) => set('trainingDate', e.target.value)} />
        </div>
        <div>
          <label className={fieldLabelCls} htmlFor="b-idate">Issue date *</label>
          <input id="b-idate" type="date" min={value.trainingDate || undefined} className={`mt-1.5 ${fieldCls}`} value={value.issueDate} onChange={(e) => set('issueDate', e.target.value)} />
        </div>
      </div>
    </div>
  )
}

export function batchDetailsError(v) {
  if (!v.trainingId) return 'Choose a training.'
  if (!v.components.some((c) => c.trim())) return 'Add at least one component.'
  if (!v.location) return 'Choose a location.'
  if (!v.trainingDate || !v.issueDate) return 'Enter the training date and the issue date.'
  if (v.trainingDate > todayInAddis()) return 'The training date cannot be in the future.'
  if (v.issueDate < v.trainingDate) return 'The issue date cannot be before the training date.'
  return null
}

// Request body for the shared details.
export const batchBody = (v, { withTitle = false } = {}) => ({
  trainingId: Number(v.trainingId),
  components: v.components.filter((c) => c.trim()),
  partnerId: v.partnerId ? Number(v.partnerId) : null,
  location: v.location,
  trainingDate: v.trainingDate,
  issueDate: v.issueDate,
  ...(withTitle ? { title: v.title, subtitle: v.subtitle } : {}),
})

// Form state from a saved training delivered.
export const batchFormValue = (b) => ({
  trainingId: b.trainingId ? String(b.trainingId) : '',
  components: [...(b.components || [])],
  partnerId: b.partnerId ? String(b.partnerId) : '',
  location: b.location || '',
  trainingDate: b.trainingDate || '',
  issueDate: b.issueDate || '',
  title: b.title || '',
  subtitle: b.subtitle || '',
})
