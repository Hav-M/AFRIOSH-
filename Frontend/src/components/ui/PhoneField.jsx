import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { COUNTRY_CODES, DEFAULT_COUNTRY } from '../../constants/countryCodes.js'

// Reusable phone input with a searchable country-code picker (every country in
// COUNTRY_CODES is selectable). Controlled: `value` is the full
// "<dial> <national>" string and `onChange` receives that same combined string,
// so it drops into any form that stores the phone as a single field.
//
// `theme` switches between the light drawers ('light') and the dark marketing
// forms ('dark'). Styling is intentionally self-contained.

const dialForValue = (value) => {
  const v = String(value || '').trim()
  if (!v.startsWith('+')) return null
  // Longest dial match wins (e.g. +251 before +2).
  const match = [...COUNTRY_CODES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((c) => v.startsWith(c.dial))
  return match || null
}

function CountryCodeSelect({ selected, onChange, theme }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const containerRef = useRef(null)
  const listRef = useRef(null)
  const dark = theme === 'dark'

  const filtered = query.trim()
    ? COUNTRY_CODES.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.dial.includes(query) ||
          c.code.toLowerCase().includes(query.toLowerCase()),
      )
    : COUNTRY_CODES

  useEffect(() => {
    function onDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector('[data-active="true"]')
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [activeIdx, open])

  const choose = (c) => { onChange(c); setOpen(false); setQuery(''); setActiveIdx(0) }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[activeIdx]) choose(filtered[activeIdx]) }
    else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); setQuery(''); setActiveIdx(0) }
  }

  const triggerCls = dark
    ? 'flex h-full items-center gap-1.5 border-r border-white/15 px-3 text-[13px] font-semibold text-white/70 transition hover:text-white'
    : 'flex h-full items-center gap-1.5 border-r border-[#e2e8f5] px-3 text-[13px] font-semibold text-navy/70 transition hover:text-navy'

  const panelStyle = dark
    ? { background: '#0d1a6b', border: '1px solid rgba(255,255,255,0.12)' }
    : { background: '#ffffff', border: '1px solid #e2e8f5' }

  const optBase = dark ? 'text-white/80' : 'text-navy/80'
  const dialText = dark ? 'text-white/65' : 'text-navy/55'

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country dialing code, selected ${selected.name} ${selected.dial}`}
        className={triggerCls}
      >
        <span className="text-[16px] leading-none">{selected.flag}</span>
        <span className="hidden sm:inline">{selected.dial}</span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-[260px] overflow-hidden rounded-xl shadow-[0_16px_48px_rgba(6,14,103,0.28)]"
          style={panelStyle}
        >
          <div className={`flex items-center gap-2 border-b px-3 py-2.5 ${dark ? 'border-white/10' : 'border-[#eef0f8]'}`}>
            <Search size={13} className={`shrink-0 ${dark ? 'text-white/60' : 'text-navy/45'}`} />
            <input
              autoFocus
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveIdx(0) }}
              onKeyDown={handleKeyDown}
              aria-label="Search country or dialing code"
              placeholder="Search country or code…"
              className={`min-w-0 flex-1 bg-transparent text-[13px] outline-none ${dark ? 'text-white placeholder:text-white/55' : 'text-navy placeholder:text-navy/45'}`}
            />
          </div>

          <ul ref={listRef} role="listbox" aria-label="Country dialing codes" className="max-h-[220px] overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className={`px-4 py-3 text-[12px] ${dark ? 'text-white/60' : 'text-navy/50'}`}>No results</li>
            ) : (
              filtered.map((c, idx) => {
                const isSelected = selected.code === c.code
                const isActive = idx === activeIdx
                const activeBg = dark
                  ? (isActive ? 'bg-white/[0.14]' : isSelected ? 'bg-white/10' : '')
                  : (isActive ? 'bg-navy/[0.06]' : isSelected ? 'bg-navy/[0.04]' : '')
                return (
                  <li
                    key={c.code}
                    role="option"
                    aria-selected={isSelected}
                    data-active={isActive}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => choose(c)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-[13px] transition ${activeBg}`}
                  >
                    <span className="text-[16px] leading-none">{c.flag}</span>
                    <span className={`min-w-0 flex-1 truncate ${optBase}`}>{c.name}</span>
                    <span className={`shrink-0 ${dialText}`}>{c.dial}</span>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

export function PhoneField({
  label,
  value,
  onChange,
  required = false,
  placeholder = 'Phone number',
  theme = 'light',
  error = '',
  className = '',
}) {
  const dark = theme === 'dark'
  const [country, setCountry] = useState(() => dialForValue(value) || DEFAULT_COUNTRY)

  // National part = full value minus the leading dial code (for display).
  const national = useMemo(() => {
    const v = String(value || '')
    if (v.startsWith(country.dial)) return v.slice(country.dial.length).trim()
    return v.replace(/^\+\d+\s*/, '')
  }, [value, country])

  const emit = (dial, nat) => {
    const combined = nat.trim() === '' ? '' : `${dial} ${nat.trim()}`
    onChange(combined)
  }

  const handleCountry = (c) => { setCountry(c); emit(c.dial, national) }

  const wrapCls = dark
    ? `flex overflow-hidden rounded-xl border transition focus-within:ring-1 ${
        error ? 'border-red-400/60 focus-within:ring-red-400/20' : 'border-white/15 focus-within:border-accent/50 focus-within:ring-accent/15'
      }`
    : `flex overflow-hidden rounded-xl border-2 bg-white transition focus-within:ring-1 ${
        error ? 'border-rose-300 focus-within:ring-rose-200' : 'border-[#f0f2f8] focus-within:border-accent/40 focus-within:ring-accent/10'
      }`
  const wrapStyle = dark ? { background: 'rgba(255,255,255,0.07)' } : undefined

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className={`text-[10px] font-[900] uppercase tracking-[0.18em] ${dark ? 'text-white/50' : 'text-navy/65'}`}>
          {label}{required && <span className="ml-0.5 text-accent">*</span>}
        </label>
      )}
      <div className={wrapCls} style={wrapStyle}>
        <CountryCodeSelect selected={country} onChange={handleCountry} theme={theme} />
        <input
          type="tel"
          placeholder={placeholder}
          value={national}
          onChange={(e) => emit(country.dial, e.target.value)}
          aria-invalid={!!error}
          className={`min-w-0 flex-1 bg-transparent px-4 ${dark ? 'py-3 text-[14px] text-white placeholder:text-white/55' : 'h-12 text-[13px] font-semibold text-navy placeholder:text-navy/55'} outline-none`}
        />
      </div>
      {error && <p className={`text-[11px] font-medium ${dark ? 'text-red-400' : 'text-rose-600'}`}>{error}</p>}
    </div>
  )
}
