import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, AlertCircle } from 'lucide-react'
import { COUNTRY_CODES, DEFAULT_COUNTRY } from '../../constants/countryCodes.js'

// ── Country code dropdown ─────────────────────────────────────────────────────
function CountryCodeSelect({ selected, onChange }) {
  const [open, setOpen]   = useState(false)
  const [query, setQuery] = useState('')
  const containerRef      = useRef(null)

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

  return (
    <div ref={containerRef} className="relative shrink-0">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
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
            <Search size={13} className="shrink-0 text-white/35" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code…"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-white/25"
            />
          </div>

          {/* List */}
          <ul className="max-h-[220px] overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-[12px] text-white/35">No results</li>
            ) : (
              filtered.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => { onChange(c); setOpen(false); setQuery('') }}
                    className={`flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] transition hover:bg-white/8 ${
                      selected.code === c.code ? 'bg-white/10' : ''
                    }`}
                    style={selected.code === c.code ? { background: 'rgba(255,255,255,0.10)' } : undefined}
                  >
                    <span className="text-[16px] leading-none">{c.flag}</span>
                    <span className="min-w-0 flex-1 truncate text-white/80">{c.name}</span>
                    <span className="shrink-0 text-white/40">{c.dial}</span>
                  </button>
                </li>
              ))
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

  const borderCls = error
    ? 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
    : 'border-white/15 focus:border-[#fa7304]/50 focus:ring-[#fa7304]/15'

  const inputBase =
    `w-full rounded-xl border px-4 text-[14px] text-white outline-none transition ` +
    `placeholder:text-white/25 focus:ring-1 ${borderCls}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
        {label}
        {required && <span className="ml-0.5 text-[#fa7304]">*</span>}
      </label>

      {phone ? (
        <div
          className={`flex overflow-hidden rounded-xl border transition focus-within:ring-1 ${
            error
              ? 'border-red-400/60 focus-within:border-red-400 focus-within:ring-red-400/20'
              : 'border-white/15 focus-within:border-[#fa7304]/50 focus-within:ring-[#fa7304]/15'
          }`}
          style={inputStyle}
        >
          <CountryCodeSelect selected={countryCode} onChange={setCountryCode} />
          <input
            id={name}
            name={name}
            type="tel"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            aria-invalid={!!error}
            className="min-w-0 flex-1 bg-transparent px-4 py-3 text-[14px] text-white outline-none placeholder:text-white/25"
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
          className={`${inputBase} h-[46px]`}
          style={inputStyle}
        />
      )}

      {error && (
        <div className="flex items-center gap-1.5">
          <AlertCircle size={12} className="shrink-0 text-red-400" />
          <p className="text-[11px] font-medium text-red-400">{error}</p>
        </div>
      )}
    </div>
  )
}
