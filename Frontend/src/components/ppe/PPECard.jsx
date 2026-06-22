import { useEffect, useRef, useState } from 'react'
import {
  HardHat, Eye, Ear, Wind, Hand, Footprints, Shirt, ArrowDownToLine,
  ArrowRight, CheckCircle2, ShieldCheck,
} from 'lucide-react'
import { CATEGORY_THEME } from '../../constants/ppeCatalog.js'

const CATEGORY_ICONS = {
  head:        HardHat,
  eye:         Eye,
  hearing:     Ear,
  respiratory: Wind,
  hand:        Hand,
  foot:        Footprints,
  body:        Shirt,
  fall:        ArrowDownToLine,
}

export function PPECard({ item, onEnquire }) {
  const [open, setOpen] = useState(false)
  const cardRef    = useRef(null)
  const closeTimer = useRef(null)

  const theme = CATEGORY_THEME[item.category] ?? CATEGORY_THEME.head
  const Icon  = CATEGORY_ICONS[item.category] ?? HardHat

  const scheduleClose = () => { closeTimer.current = setTimeout(() => setOpen(false), 180) }
  const cancelClose   = () => clearTimeout(closeTimer.current)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <article
      ref={cardRef}
      className="group relative h-[340px] cursor-pointer overflow-hidden rounded-[16px] border border-white/8 transition-all duration-300 hover:border-white/20 hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
      onMouseEnter={() => { cancelClose(); setOpen(true)  }}
      onMouseLeave={() => scheduleClose()}
    >
      {/* ── Default face ── */}
      <div
        className={`absolute inset-0 flex flex-col transition-opacity duration-250 ${open ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      >
        {/* Top image panel */}
        <div
          className="relative flex h-[200px] shrink-0 flex-col items-center justify-center overflow-hidden"
        >
          {/* Real product photo */}
          {item.image && (
            <img
              src={item.image}
              alt={item.name}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          )}
          {/* Category-colour gradient overlay */}
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(145deg, ${theme.from}70 0%, ${theme.to}98 100%)` }}
          />
          {/* Dot watermark over overlay */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          {/* Category icon badge */}
          <div
            className="relative flex size-[56px] items-center justify-center rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)' }}
          >
            <Icon size={26} className={theme.icon} />
          </div>

          {/* Standard badge */}
          <div
            className={`absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold ${theme.badge}`}
          >
            <ShieldCheck size={9} />
            {item.standard}
          </div>

          {/* Featured badge */}
          {item.featured && (
            <div className="absolute right-3 top-3 rounded-full bg-accent/90 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-white">
              Featured
            </div>
          )}

          {/* Out of stock */}
          {!item.inStock && (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)' }}>
              <span className="rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
                Enquire for Availability
              </span>
            </div>
          )}
        </div>

        {/* Bottom info */}
        <div className="flex flex-1 flex-col justify-between p-4" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">{item.subtitle}</p>
            <h3 className="mt-1 font-display text-[13px] font-bold leading-snug text-white">
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setOpen(true) }}
            className="mt-2 self-start rounded-full border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold text-white/75 transition hover:border-accent hover:text-white"
          >
            View specs
          </button>
        </div>
      </div>

      {/* ── Hover panel ── */}
      <div
        className={`absolute inset-0 flex flex-col rounded-[16px] transition-all duration-300 ease-out ${
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
        style={{ background: 'linear-gradient(170deg, rgba(6,14,103,0.97) 0%, rgba(2,4,30,0.99) 100%)' }}
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
      >
        {/* Category-coloured top accent */}
        <div
          className="absolute left-0 right-0 top-0 h-[3px] rounded-t-[16px]"
          style={{ background: `linear-gradient(to right, ${theme.from}, transparent)` }}
        />

        <div className="relative flex flex-1 flex-col overflow-hidden p-5">
          {/* Title row */}
          <div className="flex items-start gap-2.5">
            <div
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: 'rgba(255,255,255,0.08)' }}
            >
              <Icon size={15} className={theme.icon} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/60">{item.subtitle}</p>
              <h3 className="font-display text-[12px] font-bold leading-snug text-white">{item.name}</h3>
            </div>
          </div>

          {/* Description */}
          <p className="mt-3 text-[11px] leading-relaxed text-white/50">{item.description}</p>

          {/* Specs list */}
          <ul className="mt-4 flex-1 space-y-2 overflow-hidden">
            {item.specs.slice(0, 4).map((s) => (
              <li key={s.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[10px] text-white/65">
                  <CheckCircle2 size={9} className="shrink-0 text-accent/60" />
                  {s.label}
                </span>
                <span className="text-[10px] font-semibold text-white/70">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Buttons */}
        <div className="relative flex flex-col gap-2 p-4 pt-0">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEnquire?.(item) }}
            className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] text-[12px] font-bold text-white transition hover:brightness-110"
            style={{ background: '#fa7304', boxShadow: '0 4px 14px rgba(250,115,4,0.4)' }}
          >
            Contact to Order
            <ArrowRight size={12} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEnquire?.(item) }}
            className="flex h-8 w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/15 bg-white/5 text-[11px] font-semibold text-white/65 transition hover:border-white/30 hover:text-white/90"
          >
            Get a Quote
          </button>
        </div>
      </div>
    </article>
  )
}
