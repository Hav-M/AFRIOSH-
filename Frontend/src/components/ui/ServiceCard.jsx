import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Clock, Layers, Star } from 'lucide-react'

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
  detail,
}) {
  const [open, setOpen] = useState(false)
  const cardRef = useRef(null)
  const closeTimer = useRef(null)
  const navigate = useNavigate()

  const lines = titleLines ?? (title ? [title] : [])
  const detailPath = id ? `/${type}/${id}` : null
  const hasDetail = Boolean(detail)

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 180)
  }
  const cancelClose = () => clearTimeout(closeTimer.current)

  // Click outside to close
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

      {/* ── Default content ── */}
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
          <h3 className="font-['Unbounded'] text-base font-medium uppercase leading-snug tracking-wide text-white sm:text-lg">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h3>
        </div>
        {hasDetail && (
          <p className="text-[11px] font-medium text-white/40 tracking-wide">Hover for details</p>
        )}
        {!hasDetail && (
          <a
            href="#"
            className="inline-flex h-[41px] min-w-[143px] items-center justify-center rounded-[9px] border border-[#fa7304] px-6 text-sm font-semibold text-white transition hover:bg-[#fa7304]"
          >
            REGISTER
          </a>
        )}
      </div>

      {/* ── Hover overlay panel ── */}
      {hasDetail && (
        <div
          className={`absolute inset-0 flex flex-col rounded-[14px] transition-all duration-300 ease-out ${
            open ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-3'
          }`}
          style={{
            background:
              'linear-gradient(170deg, rgba(6,14,103,0.97) 0%, rgba(2,4,30,0.99) 100%)',
          }}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          {/* Subtle image ghost behind panel */}
          <img
            src={image}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-[0.07]"
          />

          {/* Orange top accent line */}
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-[14px] bg-gradient-to-r from-[#fa7304] via-[#fa7304]/70 to-transparent" />

          <div className="relative flex flex-1 flex-col overflow-hidden p-5">
            {/* Title */}
            <h3 className="font-['Unbounded'] text-[12px] font-bold uppercase leading-snug tracking-wide text-white">
              {lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h3>

            {/* Meta pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {detail.duration && (
                <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/65">
                  <Clock size={8} />
                  {detail.duration}
                </span>
              )}
              {detail.format && (
                <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/65">
                  <Layers size={8} />
                  {detail.format}
                </span>
              )}
              {detail.level && (
                <span className="flex items-center gap-1 rounded-full bg-[#fa7304]/20 px-2.5 py-1 text-[10px] font-bold text-[#fa7304]">
                  <Star size={8} />
                  {detail.level}
                </span>
              )}
            </div>

            {/* Key points */}
            {detail.keyPoints?.length > 0 && (
              <ul className="mt-4 flex-1 space-y-2.5 overflow-hidden">
                {detail.keyPoints.slice(0, 3).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-[11px] leading-snug text-[#c7dbf4]/75">
                    <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-[#fa7304]" />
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
              onClick={(e) => {
                e.stopPropagation()
                onRegister?.()
              }}
              className="flex h-9 w-full items-center justify-center rounded-[9px] bg-[#fa7304] text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600]"
            >
              REGISTER NOW
            </button>
          </div>
        </div>
      )}
    </article>
  )
}
