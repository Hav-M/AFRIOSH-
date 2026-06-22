import { useEffect, useRef, useState } from 'react'
import { X, Calendar, Clock, MapPin, Users, CheckCircle2, AlertCircle } from 'lucide-react'
import { SESSION_STATUS_OPTIONS } from './enrollmentConstants.js'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'

function toDatetimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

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
  startsAt: '',
  endsAt: '',
  location: '',
  maxSeats: 25,
  status: 'open',
}

export function SessionFormModal({ open, session, courseTitle, onClose, onSave, saving }) {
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
    if (session) {
      setForm({
        startsAt: toDatetimeLocal(session.startsAt),
        endsAt: toDatetimeLocal(session.endsAt),
        location: session.location || '',
        maxSeats: session.maxSeats ?? 25,
        status: session.status || 'open',
      })
    } else {
      setForm(EMPTY)
    }
  }, [open, session])
  /* eslint-enable react-hooks/set-state-in-effect */

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      location: form.location,
      maxSeats: Number(form.maxSeats) || 25,
      status: form.status,
    })
  }

  return (
    <div className={`fixed inset-0 z-[110] transition-opacity duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}>
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={session ? 'Edit session' : 'New session'}
        className={`absolute right-0 top-0 h-full w-full max-w-[480px] bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        
        {/* Header */}
        <div className="relative overflow-hidden bg-accent px-8 py-8 text-white">
          <div className="absolute -left-10 -top-10 size-40 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/20 text-white">
                <Calendar size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70">Session Scheduler</p>
                <h3 className="font-display text-xl font-bold">{session ? 'Edit Session' : 'New Session'}</h3>
              </div>
            </div>
            <button onClick={onClose} className="group flex size-10 items-center justify-center rounded-xl bg-white/10 transition hover:bg-white/20">
              <X size={20} className="text-white/60 transition group-hover:text-white" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex h-[calc(100%-116px)] flex-col">
          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
            
            {/* Course Context Pill */}
            {courseTitle && (
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm border border-line/50">
                <div className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-accent">
                  <AlertCircle size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-widest text-navy/60">Target Program</p>
                  <p className="truncate text-sm font-bold text-navy">{courseTitle}</p>
                </div>
              </div>
            )}

            {/* Timeframe */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Timing</h4>
              </div>
              <div className="grid gap-6">
                <ModernField label="Starts At" icon={Calendar} type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} />
                <ModernField label="Expected End Time" icon={Clock} type="datetime-local" value={form.endsAt} onChange={set('endsAt')} />
              </div>
            </div>

            {/* Location & Scale */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Venue & Capacity</h4>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <ModernField label="Location / URL" icon={MapPin} value={form.location} onChange={set('location')} placeholder="e.g. Bole Campus" />
                <ModernField label="Max Attendees" icon={Users} type="number" min={1} value={form.maxSeats} onChange={set('maxSeats')} />
              </div>
            </div>

            {/* Status Selector */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-accent" />
                <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">Current Status</h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {SESSION_STATUS_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, status: o.value }))}
                    className={`flex flex-col items-center justify-center rounded-[20px] border-2 p-4 transition-all ${
                      form.status === o.value
                        ? 'border-accent bg-white shadow-lg shadow-accent/10'
                        : 'border-line bg-white/50 hover:bg-white'
                    }`}
                  >
                    <span className={`text-[12px] font-bold ${form.status === o.value ? 'text-navy' : 'text-navy/70'}`}>
                      {o.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-line bg-white p-6">
            <div className="flex gap-4">
              <button 
                type="button" 
                onClick={onClose} 
                className="flex-1 rounded-2xl border-2 border-line py-3.5 text-[13px] font-bold text-navy transition hover:bg-surface"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving || !form.startsAt}
                className="flex-[2] flex items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 text-[13px] font-black uppercase tracking-widest text-white shadow-xl shadow-accent/20 transition-all hover:bg-accent-dark disabled:opacity-30 disabled:shadow-none"
              >
                {saving ? (
                  <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                ) : (
                  <><CheckCircle2 size={16} strokeWidth={3} /> {session ? 'Update Schedule' : 'Launch Session'}</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
