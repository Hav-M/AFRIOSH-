import { useRef, useState } from 'react'
import { X, Loader2, CheckCircle2 } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'
import { PPE_CATEGORIES } from '../../../constants/ppeCatalog.js'
import { TextField, TextAreaField, SelectField, CheckboxField } from './CatalogFields.jsx'
import { specsToText, textToSpecs } from './catalogSerialize.js'

const CATEGORY_OPTIONS = PPE_CATEGORIES.map((c) => ({ value: c.key, label: c.label }))

export function PpeFormModal({ product, token, onClose, onSaved, createFn, updateFn }) {
  const isEdit = Boolean(product?.dbId)
  const [f, setF] = useState({
    slug: product?.slug ?? '',
    name: product?.name ?? '',
    category: product?.category ?? PPE_CATEGORIES[0].key,
    subtitle: product?.subtitle ?? '',
    standard: product?.standard ?? '',
    description: product?.description ?? '',
    image: product?.image ?? '',
    specs: specsToText(product?.specs),
    featured: Boolean(product?.featured),
    inStock: product?.inStock !== false,
    sortOrder: product?.sortOrder ?? 0,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)

  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }))

  const handleSave = async () => {
    setError('')
    if (!f.slug.trim() || !f.name.trim()) {
      setError('Slug and name are required.')
      return
    }
    const body = {
      slug: f.slug.trim(),
      name: f.name.trim(),
      category: f.category,
      subtitle: f.subtitle,
      standard: f.standard,
      description: f.description,
      image: f.image,
      specs: textToSpecs(f.specs),
      featured: f.featured,
      inStock: f.inStock,
      sortOrder: Number(f.sortOrder) || 0,
    }
    setSaving(true)
    try {
      const saved = isEdit ? await updateFn(token, product.dbId, body) : await createFn(token, body)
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
        aria-label={isEdit ? 'Edit PPE product' : 'New PPE product'}
        className="relative z-10 flex h-full w-full max-w-[560px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]"
      >
        <div className="flex items-center justify-between bg-navy px-8 py-6 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Catalog · PPE</p>
            <h3 className="mt-1 font-display text-lg font-bold">{isEdit ? `Edit: ${product.name}` : 'New PPE Product'}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-8 py-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Slug *" value={f.slug} onChange={set('slug')} disabled={isEdit} placeholder="e.g. ppe-h01" />
            <SelectField label="Category" value={f.category} onChange={set('category')} options={CATEGORY_OPTIONS} />
          </div>
          <TextField label="Name *" value={f.name} onChange={set('name')} />
          <TextField label="Subtitle" value={f.subtitle} onChange={set('subtitle')} />
          <TextField label="Standard" value={f.standard} onChange={set('standard')} placeholder="e.g. EN 397 / ANSI Z89.1" />
          <TextField label="Image URL" value={f.image} onChange={set('image')} />
          <TextAreaField label="Description" value={f.description} onChange={set('description')} rows={3} />
          <TextAreaField label="Specs (one per line, “Label: Value”)" value={f.specs} onChange={set('specs')} rows={5} hint="e.g. Weight: 340 g" />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Sort order" type="number" value={f.sortOrder} onChange={set('sortOrder')} />
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <CheckboxField label="Featured" checked={f.featured} onChange={set('featured')} />
            <CheckboxField label="In stock" checked={f.inStock} onChange={set('inStock')} />
          </div>
          {error && <p className="rounded-xl border border-red-400/30 bg-red-50 p-3 text-[12px] font-medium text-red-600">{error}</p>}
        </div>

        <div className="border-t border-line bg-white p-5">
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Cancel</button>
            <button type="button" onClick={handleSave} disabled={saving} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-30">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} strokeWidth={3} />}
              {isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
