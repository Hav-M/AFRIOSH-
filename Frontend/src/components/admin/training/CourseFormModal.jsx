import { useEffect, useRef, useState } from 'react'
import { X, Layout, Link, Package, Clock, Banknote, Image as ImageIcon, FileText, CheckCircle2 } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'

/* ─────────────── ModernField ─────────────── */
function ModernField({ label, icon: Icon, required, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <div className="group relative">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65 transition-colors group-focus-within:text-accent">
        {Icon && <Icon size={10} className={focused ? "text-accent" : "text-navy/55"} />}
        {label}
        {required && <span className="text-accent">*</span>}
      </label>
      <div className="relative mt-2">
        <input
          {...props}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`h-11 w-full rounded-xl border-2 bg-surface px-4 text-[13px] font-semibold text-navy outline-none transition-all duration-250 ${
            focused ? "border-accent/40 bg-white shadow-[0_4px_16px_rgba(250,115,4,0.08)]" : "border-line hover:border-line"
          }`}
        />
      </div>
    </div>
  )
}

const EMPTY = {
  title: '',
  slug: '',
  description: '',
  imageUrl: '',
  category: '',
  durationLabel: '',
  priceAmount: '',
  priceCurrency: 'ETB',
  isActive: true,
  sortOrder: 0,
}

export function CourseFormModal({ open, course, onClose, onSave, saving }) {
  const [form, setForm] = useState(EMPTY)
  const panelRef = useRef(null)
  useFocusTrap(panelRef, open)

  // Close on Escape while open (DOM listener only).
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Initialise the form when the modal opens (intentional open-lifecycle sync).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!open) return
    if (course && course.id) {
      setForm({
        title: course.title || '',
        slug: course.slug || '',
        description: course.description || '',
        imageUrl: course.imageUrl || '',
        category: course.category || '',
        durationLabel: course.durationLabel || '',
        priceAmount: course.priceAmount ?? '',
        priceCurrency: course.priceCurrency || 'ETB',
        isActive: course.isActive !== false,
        sortOrder: course.sortOrder ?? 0,
      })
    } else {
      setForm(EMPTY)
    }
  }, [open, course])
  /* eslint-enable react-hooks/set-state-in-effect */

  const set = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [field]: val }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...form,
      priceAmount: form.priceAmount === '' ? null : Number(form.priceAmount),
      sortOrder: Number(form.sortOrder) || 0,
    })
  }

  return (
    <div className={`fixed inset-0 z-[100] transition-opacity duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}>
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={course?.id ? 'Edit training course' : 'New training course'}
        className={`absolute right-0 top-0 h-full w-full max-w-[520px] bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        
        {/* Header */}
        <div className="relative overflow-hidden bg-navy px-8 py-8 text-white">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-accent/20 text-accent">
                <Package size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Course Management</p>
                <h3 className="font-display text-xl font-bold">{course?.id ? 'Edit Training' : 'New Program'}</h3>
              </div>
            </div>
            <button onClick={onClose} className="group flex size-10 items-center justify-center rounded-xl bg-white/5 transition hover:bg-white/10">
              <X size={20} className="text-white/65 transition group-hover:text-white" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex h-[calc(100%-116px)] flex-col">
          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
            
            {/* Essential Info */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Layout size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Identity & Search</h4>
              </div>
              <div className="grid gap-6">
                <ModernField label="Professional Title" icon={Package} value={form.title} onChange={set('title')} required placeholder="e.g. Advanced Digital Marketing" />
                <div className="grid gap-6 sm:grid-cols-2">
                  <ModernField label="URL Slug" icon={Link} value={form.slug} onChange={set('slug')} placeholder="auto-generated" />
                  <ModernField label="Category" icon={Layout} value={form.category} onChange={set('category')} placeholder="e.g. Technology" />
                </div>
              </div>
            </div>

            {/* Logistics */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Logistics & Pricing</h4>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <ModernField label="Course Duration" icon={Clock} value={form.durationLabel} onChange={set('durationLabel')} placeholder="e.g. 12 Weeks" />
                <div className="flex gap-2">
                  <div className="flex-1"><ModernField label="Price" icon={Banknote} type="number" value={form.priceAmount} onChange={set('priceAmount')} placeholder="0.00" /></div>
                  <div className="w-24"><ModernField label="Cur" value={form.priceCurrency} onChange={set('priceCurrency')} /></div>
                </div>
              </div>
            </div>

            {/* Media & Content */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <ImageIcon size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Media & Details</h4>
              </div>
              <div className="grid gap-6">
                <ModernField label="Cover Image URL" icon={ImageIcon} value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://..." />
                <div className="group">
                  <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65 transition-colors group-focus-within:text-accent">
                    <FileText size={10} />
                    Description
                  </label>
                  <textarea 
                    value={form.description} 
                    onChange={set('description')} 
                    rows={4}
                    className="mt-2 w-full rounded-2xl border-2 border-line bg-surface p-4 text-[13px] font-semibold text-navy outline-none transition-all placeholder:text-navy/55 focus:border-accent/40 focus:bg-white focus:shadow-lg"
                    placeholder="Tell us about the learning outcomes..."
                  />
                </div>
              </div>
            </div>

            {/* Configuration */}
            <div className="rounded-[24px] bg-white p-6 border border-line/50 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">Sort Priority</span>
                    <input 
                      type="number" 
                      value={form.sortOrder} 
                      onChange={set('sortOrder')}
                      className="w-16 border-b-2 border-transparent bg-transparent font-display text-lg font-bold text-navy outline-none focus:border-accent"
                    />
                  </div>
                  <div className="h-8 w-px bg-line" />
                  <label className="flex cursor-pointer items-center gap-3">
                    <div className={`relative flex h-6 w-11 items-center rounded-full transition-colors ${form.isActive ? 'bg-accent' : 'bg-slate-200'}`}>
                      <input type="checkbox" className="sr-only" checked={form.isActive} onChange={set('isActive')} />
                      <div className={`h-4 w-4 rounded-full bg-white transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                    <span className="text-[12px] font-bold text-navy">Visible to Public</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-line bg-white p-6">
            <div className="flex gap-4">
              <button 
                type="button" 
                onClick={onClose} 
                className="flex-1 rounded-2xl border-2 border-line py-3.5 text-[13px] font-bold text-navy transition hover:bg-surface hover:border-navy/10"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving || !form.title}
                className="flex-[2] flex items-center justify-center gap-2 rounded-2xl bg-navy py-3.5 text-[13px] font-black uppercase tracking-widest text-white shadow-xl shadow-navy/20 transition-all hover:bg-[#0c157f] disabled:opacity-30 disabled:shadow-none"
              >
                {saving ? (
                  <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                ) : (
                  <><CheckCircle2 size={16} strokeWidth={3} /> Save program details</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
