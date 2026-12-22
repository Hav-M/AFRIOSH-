import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react'
import { Loading, EmptyState } from '../training/States.jsx'
import { CertDrawer, ActiveBadge, ActiveToggle, inputCls, labelCls } from './CertDrawer.jsx'
import { fetchCertTrainings, createCertTraining, updateCertTraining } from '../../../lib/certificateApi.js'

const MAX_COMPONENTS = 12
const DEFAULT_TITLE = 'Temporary Certificate of Competence'
const DEFAULT_SUBTITLE = '(Valid Pending Issuance of Original Certificate)'

function TrainingForm({ token, training, onClose, onSaved }) {
  const [f, setF] = useState(() => ({
    name: training?.name || '',
    title: training?.title || DEFAULT_TITLE,
    subtitle: training ? training.subtitle || '' : DEFAULT_SUBTITLE,
    components: training?.components?.length ? [...training.components] : [''],
    isActive: training ? training.isActive : true,
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const setComponent = (i, v) => setF((p) => ({ ...p, components: p.components.map((c, j) => (j === i ? v : c)) }))
  const move = (i, d) => setF((p) => {
    const list = [...p.components]; const j = i + d
    if (j < 0 || j >= list.length) return p
    ;[list[i], list[j]] = [list[j], list[i]]
    return { ...p, components: list }
  })
  const remove = (i) => setF((p) => ({ ...p, components: p.components.length > 1 ? p.components.filter((_, j) => j !== i) : [''] }))
  const add = () => setF((p) => (p.components.length >= MAX_COMPONENTS ? p : { ...p, components: [...p.components, ''] }))

  const save = async () => {
    setError('')
    if (!f.name.trim() || !f.title.trim()) { setError('Training name and certificate title are required.'); return }
    if (!f.components.some((c) => c.trim())) { setError('Add at least one component.'); return }
    setSaving(true)
    try {
      const body = { ...f, components: f.components.filter((c) => c.trim()) }
      const res = training ? await updateCertTraining(token, training.id, body) : await createCertTraining(token, body)
      onSaved(res.item)
    } catch (err) {
      setError(err.message || 'Could not save the training')
    } finally {
      setSaving(false)
    }
  }

  return (
    <CertDrawer eyebrow="Certificate lists" title={training ? 'Edit training' : 'New training'}
      onClose={onClose} onSave={save} saving={saving} error={error}>
      <div>
        <label className={labelCls} htmlFor="tr-name">Training name *</label>
        <input id="tr-name" className={`mt-1.5 ${inputCls}`} value={f.name} onChange={set('name')} maxLength={200} placeholder="e.g. Defensive Driving Training" />
        <p className="mt-1 text-[11px] text-navy/45">Printed on the certificate as the training completed.</p>
      </div>
      <div>
        <label className={labelCls} htmlFor="tr-title">Certificate title *</label>
        <input id="tr-title" className={`mt-1.5 ${inputCls}`} value={f.title} onChange={set('title')} maxLength={200} />
      </div>
      <div>
        <label className={labelCls} htmlFor="tr-sub">Line under the title</label>
        <input id="tr-sub" className={`mt-1.5 ${inputCls}`} value={f.subtitle} onChange={set('subtitle')} maxLength={255} placeholder="Leave empty for none" />
      </div>
      <div>
        <div className="flex items-end justify-between">
          <span className={labelCls}>Components * ({f.components.length}/{MAX_COMPONENTS})</span>
          <button type="button" onClick={add} disabled={f.components.length >= MAX_COMPONENTS}
            className="flex items-center gap-1 text-[11px] font-bold text-accent disabled:opacity-40"><Plus size={13} /> Add component</button>
        </div>
        <p className="mt-1 text-[11px] text-navy/45">Filled in for the trainer, who can adjust them for a session. 150 characters each.</p>
        <ol className="mt-2 space-y-2">
          {f.components.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-5 text-right text-[11px] font-bold text-navy/40">{i + 1}.</span>
              <input aria-label={`Component ${i + 1}`} className={inputCls} value={c} maxLength={150} onChange={(e) => setComponent(i, e.target.value)} />
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="rounded-lg p-1.5 text-navy/50 hover:bg-white disabled:opacity-25"><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === f.components.length - 1} aria-label="Move down" className="rounded-lg p-1.5 text-navy/50 hover:bg-white disabled:opacity-25"><ArrowDown size={14} /></button>
              <button type="button" onClick={() => remove(i)} aria-label="Remove component" className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
            </li>
          ))}
        </ol>
      </div>
      <ActiveToggle checked={f.isActive} onChange={(v) => setF((p) => ({ ...p, isActive: v }))}
        hint="Inactive trainings are hidden from trainers. Records that already use it keep its name." />
    </CertDrawer>
  )
}

export function TrainingsList({ token, onError }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | 'new' | training

  useEffect(() => {
    let cancelled = false
    fetchCertTrainings(token)
      .then((d) => { if (!cancelled) setItems(d.items || []) })
      .catch((err) => { if (!cancelled) onError(err.message || 'Failed to load trainings') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, onError])

  const saved = (item) => {
    setItems((list) => (list.some((t) => t.id === item.id) ? list.map((t) => (t.id === item.id ? item : t)) : [item, ...list]))
    setEditing(null)
  }

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing('new')}
          className="flex h-11 items-center gap-2 rounded-2xl bg-navy px-5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
          <Plus size={16} /> New training
        </button>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? <Loading label="Loading trainings…" /> : items.length === 0 ? (
          <EmptyState icon={GraduationCap} title="No trainings yet" hint="Add the trainings trainers can choose from." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                <tr><th className="px-6 py-5">Training</th><th className="px-6 py-5">Certificate title</th><th className="px-6 py-5">Components</th><th className="px-6 py-5">Status</th><th className="px-6 py-5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {items.map((t) => (
                  <tr key={t.id} className={`transition-colors hover:bg-surface/50 ${t.isActive ? '' : 'opacity-60'}`}>
                    <td className="px-6 py-4 font-bold text-navy">{t.name}</td>
                    <td className="px-6 py-4 text-navy/70">{t.title}{t.subtitle && <span className="block text-[11px] text-navy/45">{t.subtitle}</span>}</td>
                    <td className="px-6 py-4 text-navy/70">{t.components?.length || 0}</td>
                    <td className="px-6 py-4"><ActiveBadge active={t.isActive} /></td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" onClick={() => setEditing(t)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy"><Pencil size={12} /> Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {editing && <TrainingForm token={token} training={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />}
    </>
  )
}
