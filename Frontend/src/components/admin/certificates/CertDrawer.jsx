import { useRef } from 'react'
import { CheckCircle2, Loader2, X } from 'lucide-react'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'

export const inputCls = 'h-11 w-full rounded-xl border-2 border-line bg-surface px-4 text-[13px] font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white'
export const labelCls = 'block text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/55'

// Right-side panel used by the certificate admin forms (same look as the
// Users page "New user" panel).
export function CertDrawer({ eyebrow, title, onClose, onSave, saving, saveLabel = 'Save', error, children }) {
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)
  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-label={title}
        className="relative z-10 flex h-full w-full max-w-[560px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]">
        <div className="flex items-center justify-between bg-navy px-8 py-6 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">{eyebrow}</p>
            <h3 className="mt-1 font-display text-lg font-bold">{title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-8 py-7">
          {children}
          {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-50 p-3 text-[12px] font-medium text-red-600">{error}</p>}
        </div>
        <div className="border-t border-line bg-white p-5">
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Cancel</button>
            <button type="button" onClick={onSave} disabled={saving} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-30">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} strokeWidth={3} />} {saveLabel}
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}

export function ActiveBadge({ active }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

export function ActiveToggle({ checked, onChange, hint }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-line bg-white p-4">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-[#060e67]" />
      <span>
        <span className="block text-[13px] font-bold text-navy">Active</span>
        <span className="block text-[12px] text-navy/55">{hint}</span>
      </span>
    </label>
  )
}
