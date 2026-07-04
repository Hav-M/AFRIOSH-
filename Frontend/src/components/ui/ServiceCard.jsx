import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Clock, GraduationCap, Monitor, Star, Video, X } from 'lucide-react'
import { COMING_SOON_DELIVERY_MESSAGE, isComingSoonDeliveryMode } from '../enquiry/enquiryShared.js'

// ── Delivery mode badge config ────────────────────────────────────────────────
const MODE_CONFIG = {
  classroom: {
    Icon: GraduationCap,
    bg: 'bg-royal/30',
    text: 'text-[#93b4ff]',
    border: 'border-royal/40',
  },
  elearning: {
    Icon: Monitor,
    bg: 'bg-emerald-900/40',
    text: 'text-emerald-300',
    border: 'border-emerald-700/40',
  },
  webinar: {
    Icon: Video,
    bg: 'bg-violet-900/40',
    text: 'text-violet-300',
    border: 'border-violet-700/40',
  },
}

function DeliveryBadge({ mode, label, comingSoon = false }) {
  const cfg = MODE_CONFIG[mode] ?? MODE_CONFIG.classroom
  const { Icon } = cfg
  return (
    <span
      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
        comingSoon ? 'border-white/10 bg-white/5 text-white/40 grayscale' : `${cfg.bg} ${cfg.text} ${cfg.border}`
      }`}
    >
      <Icon size={8} />
      {label}
      {comingSoon && <span className="text-[8px] uppercase opacity-70">Soon</span>}
    </span>
  )
}

export function ServiceCard({
  id,
  type = 'training',
  title,
  titleLines,
  image,
  showHazardIcon = false,
  overlayOpacity = 0.46,
  className = '',
  onRegister,
  directRegister = false,
  detail,
}) {
  const [open, setOpen] = useState(false)
  const [pickingMode, setPickingMode] = useState(false)
  const [comingSoonNotice, setComingSoonNotice] = useState('')
  const cardRef = useRef(null)
  const closeTimer = useRef(null)
  const navigate = useNavigate()

  const lines = titleLines ?? (title ? [title] : [])
  const detailPath = id ? `/${type}/${id}` : null
  const hasDetail = Boolean(detail)

  // Close both the panel and the mode picker together (no effect-syncing).
  const close = () => { setOpen(false); setPickingMode(false); setComingSoonNotice('') }
  const scheduleClose = () => {
    closeTimer.current = setTimeout(close, 180)
  }
  const cancelClose = () => clearTimeout(closeTimer.current)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) close()
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  function handleRegisterClick(e) {
    e.stopPropagation()
    const modes = detail?.deliveryModes ?? []
    // Consulting has no delivery format to choose, and direct-register training
    // cards both open the drawer straight away — never the format picker.
    if (type === 'consulting' || (directRegister && type === 'training')) {
      onRegister?.(null, modes, id, type)
      close()
      return
    }
    if (modes.length > 1) {
      setPickingMode(true)
    } else {
      onRegister?.(modes[0]?.mode ?? null, modes, id, type)
    }
  }

  return (
    <article
      ref={cardRef}
      className={`relative h-[378px] overflow-hidden rounded-[14px] ${hasDetail ? 'cursor-pointer' : ''} ${className}`}
      onMouseEnter={() => { if (hasDetail) { cancelClose(); setOpen(true) } }}
      onMouseLeave={() => { if (hasDetail) scheduleClose() }}
    >
      {/* Background image */}
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />

      {/* Base overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(8, 18, 132, ${overlayOpacity})` }}
      />

      {/* ── Default face ── */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-between p-6 text-center transition-opacity duration-200 ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-2">
          {showHazardIcon && (
            <AlertTriangle
              className="size-10 shrink-0 fill-yellow-400 text-yellow-500"
              strokeWidth={1.5}
              aria-hidden
            />
          )}
          <h3 className="font-display text-base font-medium uppercase leading-snug tracking-wide text-white sm:text-lg">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h3>
        </div>
        {hasDetail && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setOpen(true) }}
            className="rounded-full border border-white/30 px-4 py-1.5 text-[11px] font-semibold tracking-wide text-white/80 transition hover:border-accent hover:text-white"
          >
            View details
          </button>
        )}
        {!hasDetail && (
          <a
            href="#"
            className="inline-flex h-[41px] min-w-[143px] items-center justify-center rounded-[9px] border border-accent px-6 text-sm font-semibold text-white transition hover:bg-accent"
          >
            REGISTER
          </a>
        )}
      </div>

      {/* ── Hover panel ── */}
      {hasDetail && (
        <div
          className={`absolute inset-0 flex flex-col rounded-[14px] transition-all duration-300 ease-out ${
            open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(170deg, rgba(6,14,103,0.97) 0%, rgba(2,4,30,0.99) 100%)',
          }}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          {/* Ghost image */}
          <img
            src={image}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-[0.07]"
          />

          {/* Orange top accent */}
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-[14px] bg-gradient-to-r from-accent via-accent/70 to-transparent" />

          <div className="relative flex flex-1 flex-col overflow-hidden p-5">
            {/* Title */}
            <h3 className="font-display text-[12px] font-bold uppercase leading-snug tracking-wide text-white">
              {lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h3>

            {/* Meta row: duration + level */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {detail.duration && (
                <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/65">
                  <Clock size={8} />
                  {detail.duration}
                </span>
              )}
              {detail.level && (
                <span className="flex items-center gap-1 rounded-full bg-accent/20 px-2.5 py-1 text-[10px] font-bold text-accent">
                  <Star size={8} />
                  {detail.level}
                </span>
              )}
            </div>

            {/* Delivery mode badges (training only — consultancy has no formats) */}
            {type !== 'consulting' && detail.deliveryModes?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {detail.deliveryModes.map((dm) => (
                  <DeliveryBadge key={dm.mode} mode={dm.mode} label={dm.label} comingSoon={isComingSoonDeliveryMode(dm.mode)} />
                ))}
              </div>
            )}

            {/* Key points */}
            {detail.keyPoints?.length > 0 && (
              <ul className="mt-4 flex-1 space-y-2.5 overflow-hidden">
                {detail.keyPoints.slice(0, 3).map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-[11px] leading-snug text-sky/75"
                  >
                    <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-accent" />
                    {pt}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Buttons */}
          <div className="relative flex flex-col gap-2 p-4 pt-2">
            {detailPath && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  navigate(detailPath)
                }}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-[9px] border border-white/15 bg-white/8 text-[12px] font-bold text-white transition hover:border-white/30 hover:bg-white/14"
              >
                VIEW {type === 'training' ? 'TRAINING' : 'SERVICE'}
                <ArrowRight size={12} />
              </button>
            )}
            <button
              type="button"
              onClick={handleRegisterClick}
              className="flex h-9 w-full items-center justify-center rounded-[9px] bg-accent text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(250,115,4,0.35)] transition hover:bg-accent-hover"
            >
              REGISTER NOW
            </button>
          </div>

          {/* ── Mode picker overlay ── */}
          {pickingMode && (
            <div
              className="absolute inset-0 flex flex-col rounded-[14px] p-4"
              style={{ background: 'linear-gradient(170deg, rgba(6,14,103,0.98) 0%, rgba(2,4,30,1) 100%)' }}
            >
              <img src={image} alt="" aria-hidden className="absolute inset-0 h-full w-full rounded-[14px] object-cover opacity-[0.07]" />
              <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-[14px] bg-gradient-to-r from-accent via-accent/70 to-transparent" />

              <div className="relative flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">
                  Choose your format
                </p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setPickingMode(false) }}
                  className="flex size-6 items-center justify-center rounded-full bg-white/10 text-white/50 transition hover:bg-white/20 hover:text-white"
                >
                  <X size={12} />
                </button>
              </div>

              <div className="relative mt-2 flex flex-1 flex-col justify-center gap-2.5">
                {(detail?.deliveryModes ?? []).map((dm) => {
                  const cfg = MODE_CONFIG[dm.mode] ?? MODE_CONFIG.classroom
                  const { Icon } = cfg
                  const comingSoon = isComingSoonDeliveryMode(dm.mode)
                  return (
                    <button
                      key={dm.mode}
                      type="button"
                      disabled={comingSoon}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (comingSoon) {
                          setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE)
                          return
                        }
                        setComingSoonNotice('')
                        onRegister?.(dm.mode, detail.deliveryModes, id, type)
                        setPickingMode(false)
                      }}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                        comingSoon
                          ? 'cursor-not-allowed border-white/10 bg-white/5 opacity-50 grayscale'
                          : `hover:brightness-125 ${cfg.bg} ${cfg.border}`
                      }`}
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                        <Icon size={16} className={comingSoon ? 'text-white/40' : cfg.text} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[12px] font-bold leading-tight ${comingSoon ? 'text-white/45' : cfg.text}`}>
                          {dm.label}
                          {comingSoon && (
                            <span className="ml-2 rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-white/55">
                              Coming soon
                            </span>
                          )}
                        </p>
                        {dm.duration && (
                          <p className="mt-0.5 text-[10px] text-white/65">{dm.duration}</p>
                        )}
                      </div>
                      {!comingSoon && <ArrowRight size={12} className="shrink-0 text-white/55" />}
                    </button>
                  )
                })}
              </div>

              {comingSoonNotice && (
                <p className="relative mt-3 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-center text-[10px] font-semibold leading-snug text-amber-100/90">
                  {comingSoonNotice}
                </p>
              )}

              <div className="relative mt-3 text-center">
                <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/55">
                  Select a format to continue
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  )
}
