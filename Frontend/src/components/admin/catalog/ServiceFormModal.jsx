import { useRef, useState } from 'react'
import { X, Loader2, CheckCircle2 } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'
import { TextField, TextAreaField, SelectField, CheckboxField } from './CatalogFields.jsx'
import { linesToText, textToLines } from './catalogSerialize.js'

const TYPE_OPTIONS = [
  { value: 'training', label: 'Training' },
  { value: 'consulting', label: 'Consultancy' },
]

// Mounted with key={service?.dbId ?? 'new'} so state inits fresh.
export function ServiceFormModal({ service, token, onClose, onSaved, createFn, updateFn }) {
  const isEdit = Boolean(service?.dbId)
  const [f, setF] = useState({
    slug: service?.slug ?? '',
    type: service?.type ?? 'training',
    title: service?.title ?? '',
    tagline: service?.tagline ?? '',
    image: service?.image ?? '',
    duration: service?.duration ?? '',
    format: service?.format ?? '',
    level: service?.level ?? '',
    certificate: service?.certificate ?? '',
    language: service?.language ?? '',
    targetAudience: service?.targetAudience ?? '',
    titleLines: linesToText(service?.titleLines),
    keyPoints: linesToText(service?.keyPoints),
    overview: linesToText(service?.overview),
    objectives: linesToText(service?.objectives),
    modules: linesToText(service?.modules),
    includes: linesToText(service?.includes),
    deliveryModes: JSON.stringify(service?.deliveryModes ?? [], null, 2),
    showHazardIcon: Boolean(service?.showHazardIcon),
    isActive: service?.isActive !== false,
    sortOrder: service?.sortOrder ?? 0,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)

  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }))

  // Consultancy is delivered on-site only — it carries no delivery modes.
  const isConsultancy = f.type === 'consulting'

  const handleSave = async () => {
    setError('')
    let deliveryModes = []
    if (!isConsultancy) {
      try {
        deliveryModes = f.deliveryModes.trim() ? JSON.parse(f.deliveryModes) : []
        if (!Array.isArray(deliveryModes)) throw new Error('must be an array')
      } catch {
        setError('Delivery modes must be valid JSON (an array).')
        return
      }
    }
    if (!f.slug.trim() || !f.title.trim()) {
      setError('Slug and title are required.')
      return
    }
    const body = {
      slug: f.slug.trim(),
      type: f.type,
      title: f.title.trim(),
      tagline: f.tagline,
      image: f.image,
      duration: f.duration,
      format: f.format,
      level: f.level,
      certificate: f.certificate,
      language: f.language,
      targetAudience: f.targetAudience,
      titleLines: textToLines(f.titleLines),
      keyPoints: textToLines(f.keyPoints),
      overview: textToLines(f.overview),
      objectives: textToLines(f.objectives),
      modules: textToLines(f.modules),
      includes: textToLines(f.includes),
      deliveryModes,
      showHazardIcon: f.showHazardIcon,
      isActive: f.isActive,
      sortOrder: Number(f.sortOrder) || 0,
    }
    setSaving(true)
    try {
      const saved = isEdit ? await updateFn(token, service.dbId, body) : await createFn(token, body)
      onSaved(saved)
    } catch (err) {
      setError(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit service' : 'New service'}
        className="relative z-10 flex h-full w-full max-w-[640px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]"
      >
        <div className="flex items-center justify-between bg-navy px-8 py-6 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Catalog · Service</p>
            <h3 className="mt-1 font-display text-lg font-bold">{isEdit ? `Edit: ${service.title}` : 'New Service'}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-8 py-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Slug *" value={f.slug} onChange={set('slug')} disabled={isEdit} placeholder="e.g. hazard" />
            <SelectField label="Type" value={f.type} onChange={set('type')} options={TYPE_OPTIONS} disabled={isEdit} />
          </div>
          <TextField label="Title *" value={f.title} onChange={set('title')} />
          <TextField label="Tagline" value={f.tagline} onChange={set('tagline')} />
          <TextField label="Image URL" value={f.image} onChange={set('image')} placeholder="/image.jpg or https://…" />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Duration" value={f.duration} onChange={set('duration')} />
            <TextField label="Format" value={f.format} onChange={set('format')} />
            <TextField label="Level" value={f.level} onChange={set('level')} />
            <TextField label="Certificate" value={f.certificate} onChange={set('certificate')} />
            <TextField label="Language" value={f.language} onChange={set('language')} />
            <TextField label="Sort order" type="number" value={f.sortOrder} onChange={set('sortOrder')} />
          </div>
          <TextAreaField label="Target audience" value={f.targetAudience} onChange={set('targetAudience')} rows={2} />
          <TextAreaField label="Title lines (one per line, optional)" value={f.titleLines} onChange={set('titleLines')} rows={2} hint="Overrides how the title wraps on cards." />
          <TextAreaField label="Key points (one per line)" value={f.keyPoints} onChange={set('keyPoints')} />
          <TextAreaField label="Overview paragraphs (one per line)" value={f.overview} onChange={set('overview')} rows={4} />
          <TextAreaField label="Objectives (one per line)" value={f.objectives} onChange={set('objectives')} rows={4} />
          <TextAreaField label="Modules (one per line)" value={f.modules} onChange={set('modules')} rows={4} />
          <TextAreaField label="Includes (one per line)" value={f.includes} onChange={set('includes')} />
          {/* Delivery modes apply to training only — consultancy is delivered on-site. */}
          {!isConsultancy && (
            <TextAreaField label="Delivery modes (JSON array)" value={f.deliveryModes} onChange={set('deliveryModes')} rows={6} hint='e.g. [{"mode":"classroom","label":"Classroom","duration":"3 Days"}]' />
          )}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <CheckboxField label="Show hazard icon" checked={f.showHazardIcon} onChange={set('showHazardIcon')} />
            <CheckboxField label="Active (visible on site)" checked={f.isActive} onChange={set('isActive')} />
          </div>
          {error && <p className="rounded-xl border border-red-400/30 bg-red-50 p-3 text-[12px] font-medium text-red-600">{error}</p>}
        </div>

        <div className="border-t border-line bg-white p-5">
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Cancel</button>
            <button type="button" onClick={handleSave} disabled={saving} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-30">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} strokeWidth={3} />}
              {isEdit ? 'Save changes' : 'Create service'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
