import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, AlertCircle } from 'lucide-react'
import { COUNTRY_CODES, DEFAULT_COUNTRY } from '../../constants/countryCodes.js'

// ── Country code dropdown ─────────────────────────────────────────────────────
function CountryCodeSelect({ selected, onChange }) {
  const [open, setOpen]   = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const containerRef      = useRef(null)
  const listRef           = useRef(null)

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

  // Keep the keyboard-active option scrolled into view (no setState — no effect-sync warning).
  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector('[data-active="true"]')
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [activeIdx, open])

  const listId = 'cc-listbox'
  const optionId = (c) => `cc-opt-${c.code}`

  const choose = (c) => { onChange(c); setOpen(false); setQuery(''); setActiveIdx(0) }

  const onSearchChange = (e) => { setQuery(e.target.value); setActiveIdx(0) }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[activeIdx]) choose(filtered[activeIdx])
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      setQuery('')
      setActiveIdx(0)
    }
  }

  const activeDescendant = open && filtered[activeIdx] ? optionId(filtered[activeIdx]) : undefined

  return (
    <div ref={containerRef} className="relative shrink-0">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country dialing code, selected ${selected.name} ${selected.dial}`}
        className="flex h-full items-center gap-1.5 border-r border-white/15 px-3 text-[13px] font-semibold text-white/70 transition hover:text-white"
      >
        <span className="text-[16px] leading-none">{selected.flag}</span>
        <span className="hidden sm:inline">{selected.dial}</span>
        <ChevronDown
          size={12}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute left-0 top-[calc(100%+6px)] z-50 w-[260px] overflow-hidden rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.5)]"
          style={{ background: '#0d1a6b', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          {/* Search */}
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
            <Search size={13} className="shrink-0 text-white/60" />
            <input
              autoFocus
              value={query}
              onChange={onSearchChange}
              onKeyDown={handleKeyDown}
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={activeDescendant}
              aria-autocomplete="list"
              aria-label="Search country or dialing code"
              placeholder="Search country or code…"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-white/55"
            />
          </div>

          {/* List */}
          <ul ref={listRef} id={listId} role="listbox" aria-label="Country dialing codes" className="max-h-[220px] overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-[12px] text-white/60">No results</li>
            ) : (
              filtered.map((c, idx) => {
                const isSelected = selected.code === c.code
                const isActive = idx === activeIdx
                return (
                  <li
                    key={c.code}
                    id={optionId(c)}
                    role="option"
                    aria-selected={isSelected}
                    data-active={isActive}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => choose(c)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-left text-[13px] transition ${
                      isActive ? 'bg-white/[0.14]' : isSelected ? 'bg-white/10' : ''
                    }`}
                  >
                    <span className="text-[16px] leading-none">{c.flag}</span>
                    <span className="min-w-0 flex-1 truncate text-white/80">{c.name}</span>
                    <span className="shrink-0 text-white/65">{c.dial}</span>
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

// ── Main FormField ────────────────────────────────────────────────────────────
export function FormField({
  label,
  name,
  placeholder,
  required = false,
  type = 'text',
  multiline = false,
  rows = 3,
  phone = false,
  value,
  onChange,
  error = '',
}) {
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY)
  const inputStyle = { background: 'rgba(255,255,255,0.07)' }

  // For phone fields the submitted `value` is the full "<dial> <national>" string.
  // The text input shows only the national part (dial prefix stripped for display).
  const nationalNumber = phone ? String(value || '').replace(/^\+\d+\s*/, '') : value

  const emitPhone = (dial, national) => {
    const combined = national.trim() === '' ? '' : `${dial} ${national}`
    onChange({ target: { name, value: combined } })
  }

  const handleCountryChange = (c) => {
    setCountryCode(c)
    emitPhone(c.dial, nationalNumber)
  }

  const errorId = `${name}-error`
  const describedBy = error ? errorId : undefined

  const borderCls = error
    ? 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
    : 'border-white/15 focus:border-accent/50 focus:ring-accent/15'

  const inputBase =
    `w-full rounded-xl border px-4 text-[14px] text-white outline-none transition ` +
    `placeholder:text-white/55 focus:ring-1 ${borderCls}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
        {label}
        {required && <span className="ml-0.5 text-accent">*</span>}
      </label>

      {phone ? (
        <div
          className={`flex overflow-hidden rounded-xl border transition focus-within:ring-1 ${
            error
              ? 'border-red-400/60 focus-within:border-red-400 focus-within:ring-red-400/20'
              : 'border-white/15 focus-within:border-accent/50 focus-within:ring-accent/15'
          }`}
          style={inputStyle}
        >
          <CountryCodeSelect selected={countryCode} onChange={handleCountryChange} />
          <input
            id={name}
            name={name}
            type="tel"
            placeholder={placeholder}
            value={nationalNumber}
            onChange={(e) => emitPhone(countryCode.dial, e.target.value)}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className="min-w-0 flex-1 bg-transparent px-4 py-3 text-[14px] text-white outline-none placeholder:text-white/55"
          />
        </div>
      ) : multiline ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${inputBase} resize-y py-3`}
          style={inputStyle}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${inputBase} h-[46px]`}
          style={inputStyle}
        />
      )}

      {error && (
        <div id={errorId} role="alert" className="flex items-center gap-1.5">
          <AlertCircle size={12} className="shrink-0 text-red-400" />
          <p className="text-[11px] font-medium text-red-400">{error}</p>
        </div>
      )}
    </div>
  )
}
