import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Mail, Phone, Search, ChevronDown, Clock,
  BookOpen, Briefcase, ArrowRight, Zap,
} from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'
import { trainingCatalog, consultingCatalog } from '../constants/serviceCatalog.js'

// ─── catalog helpers ──────────────────────────────────────────────────────────
const ALL_ITEMS = [
  ...trainingCatalog.map((t) => ({ ...t, href: `/training/${t.id}` })),
  ...consultingCatalog.map((c) => ({ ...c, href: `/consulting/${c.id}` })),
]

function searchItems(query) {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return ALL_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      (item.tagline ?? '').toLowerCase().includes(q) ||
      (item.category ?? '').toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q),
  ).slice(0, 8)
}

// ─── static config ────────────────────────────────────────────────────────────
const mainLinks = [
  { label: 'Home', path: '/' },
  { label: 'Training Services', path: '/training-services' },
  { label: 'Consulting Services', path: '/consulting-services' },
  { label: 'Networking', path: '/networking' },
  { label: 'PPE', path: '/ppe' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

const SOCIALS = [
  {
    label: 'Facebook',
    svg: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    label: 'LinkedIn',
    svg: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'Twitter',
    svg: <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />,
  },
]

const CERT_BADGES = ['NEBOSH', 'IOSH', 'ISO 45001']

function isLinkActive(pathname, link) {
  if (link.path === '/') return pathname === '/'
  return pathname.startsWith(link.path)
}

// ─── SearchBar ────────────────────────────────────────────────────────────────
function SearchBar() {
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const [catalogOpen, setCatalogOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [activeIdx, setActiveIdx] = useState(-1)

  // update suggestions on query change
  useEffect(() => {
    setSuggestions(searchItems(query))
    setActiveIdx(-1)
  }, [query])

  // close panels when clicking outside
  useEffect(() => {
    function onDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setCatalogOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const goTo = useCallback(
    (item) => {
      const href = item.href ?? (item.type === 'training' ? `/training/${item.id}` : `/consulting/${item.id}`)
      navigate(href)
      setQuery('')
      setCatalogOpen(false)
    },
    [navigate],
  )

  const handleSearch = useCallback(() => {
    const results = searchItems(query)
    if (!results.length) return
    goTo(activeIdx >= 0 ? results[activeIdx] : results[0])
  }, [query, activeIdx, goTo])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        handleSearch()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((p) => Math.min(p + 1, suggestions.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((p) => Math.max(p - 1, -1))
      } else if (e.key === 'Escape') {
        setCatalogOpen(false)
        setQuery('')
        inputRef.current?.blur()
      }
    },
    [handleSearch, suggestions.length],
  )

  const showCatalog = catalogOpen && query.length === 0
  const showSuggestions = query.length > 0 && suggestions.length > 0
  const showEmpty = query.length > 1 && suggestions.length === 0

  return (
    <div ref={containerRef} className="relative hidden w-full lg:block">

      {/* ── pill ── */}
      <div className="flex items-center overflow-hidden rounded-[999px] bg-[#060e67] ring-1 ring-white/10 transition-all focus-within:ring-[#fa7304]/60">

        {/* Left — catalog toggle */}
        <button
          type="button"
          onClick={() => {
            setCatalogOpen((p) => !p)
            setQuery('')
            setTimeout(() => inputRef.current?.focus(), 50)
          }}
          className={`flex shrink-0 items-center gap-1.5 border-r border-white/15 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/[0.08] ${
            catalogOpen ? 'bg-white/[0.08]' : ''
          }`}
        >
          All Trainings
          <ChevronDown
            size={11}
            className={`opacity-55 transition-transform duration-300 ${catalogOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (e.target.value) setCatalogOpen(false)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search trainings & services…"
          className="min-w-0 flex-1 bg-transparent px-4 text-[13px] italic text-white/80 outline-none placeholder:text-white/35"
          autoComplete="off"
        />

        {/* Right — search button */}
        <button
          type="button"
          onClick={handleSearch}
          aria-label="Search"
          className="flex shrink-0 items-center justify-center px-4 py-2.5 text-white/50 transition hover:bg-white/[0.08] hover:text-[#fa7304]"
        >
          <Search size={15} />
        </button>
      </div>

      {/* ── Catalog Dropdown ── */}
      {showCatalog && (
        <div
          className="absolute left-0 top-[calc(100%+12px)] z-[60] w-[700px] overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          style={{
            background: 'linear-gradient(145deg,#060e67 0%,#0a1480 100%)',
          }}
        >
          {/* header */}
          <div className="flex items-center justify-between border-b border-white/[0.09] px-6 py-4">
            <div className="flex items-center gap-2">
              <Zap size={13} className="text-[#fa7304]" />
              <span className="text-[11px] font-black uppercase tracking-[0.28em] text-white/35">
                Browse Programs
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#fa7304]/20 px-3 py-0.5 text-[10px] font-bold text-[#fa7304]">
                {trainingCatalog.length} Trainings
              </span>
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-[10px] font-bold text-white/45">
                {consultingCatalog.length} Services
              </span>
            </div>
          </div>

          {/* two-column body */}
          <div className="grid grid-cols-2 divide-x divide-white/[0.08]">

            {/* Training column */}
            <div className="flex flex-col p-3">
              {/* column header */}
              <div className="mb-2 flex items-center gap-2 px-3 py-1">
                <div className="flex size-5 items-center justify-center rounded-md bg-[#fa7304]/20">
                  <BookOpen size={10} className="text-[#fa7304]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#fa7304]/80">
                  Training Services
                </span>
              </div>

              <ul className="flex-1 space-y-0.5">
                {trainingCatalog.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goTo(item)}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all hover:bg-white/[0.08]"
                    >
                      {/* orange accent dot */}
                      <span className="mt-px size-1.5 shrink-0 rounded-full bg-[#fa7304]/50 transition-colors group-hover:bg-[#fa7304]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold leading-tight text-white/80 group-hover:text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[10px] text-white/30">{item.duration}</p>
                      </div>
                      <ArrowRight
                        size={11}
                        className="shrink-0 text-transparent transition-colors group-hover:text-[#fa7304]"
                      />
                    </button>
                  </li>
                ))}
              </ul>

              {/* footer link */}
              <Link
                to="/training-services"
                onClick={() => setCatalogOpen(false)}
                className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#fa7304]/20 px-3 py-2 text-[10px] font-bold text-[#fa7304]/60 transition hover:border-[#fa7304]/50 hover:bg-[#fa7304]/10 hover:text-[#fa7304]"
              >
                <ArrowRight size={10} />
                View all training services
              </Link>
            </div>

            {/* Consulting column */}
            <div className="flex flex-col p-3">
              {/* column header */}
              <div className="mb-2 flex items-center gap-2 px-3 py-1">
                <div className="flex size-5 items-center justify-center rounded-md bg-[#a8c0e8]/15">
                  <Briefcase size={10} className="text-[#a8c0e8]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#a8c0e8]/80">
                  Consulting Services
                </span>
              </div>

              <ul className="flex-1 space-y-0.5">
                {consultingCatalog.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goTo(item)}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all hover:bg-white/[0.08]"
                    >
                      {/* blue accent dot */}
                      <span className="mt-px size-1.5 shrink-0 rounded-full bg-[#a8c0e8]/40 transition-colors group-hover:bg-[#a8c0e8]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold leading-tight text-white/80 group-hover:text-white">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[10px] text-white/30">{item.duration}</p>
                      </div>
                      <ArrowRight
                        size={11}
                        className="shrink-0 text-transparent transition-colors group-hover:text-[#a8c0e8]"
                      />
                    </button>
                  </li>
                ))}
              </ul>

              {/* footer link */}
              <Link
                to="/consulting-services"
                onClick={() => setCatalogOpen(false)}
                className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#a8c0e8]/20 px-3 py-2 text-[10px] font-bold text-[#a8c0e8]/50 transition hover:border-[#a8c0e8]/40 hover:bg-[#a8c0e8]/10 hover:text-[#a8c0e8]"
              >
                <ArrowRight size={10} />
                View all consulting services
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Search Suggestions ── */}
      {showSuggestions && (
        <div
          className="absolute left-0 top-[calc(100%+12px)] z-[60] w-full overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          style={{ background: 'linear-gradient(145deg,#060e67 0%,#0a1480 100%)' }}
        >
          {/* count header */}
          <div className="flex items-center justify-between border-b border-white/[0.09] px-5 py-3">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/30">
              {suggestions.length} result{suggestions.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
            </span>
            <div className="flex gap-1.5">
              {suggestions.some((s) => s.type === 'training') && (
                <span className="rounded-full bg-[#fa7304]/20 px-2 py-0.5 text-[9px] font-bold text-[#fa7304]">
                  Training
                </span>
              )}
              {suggestions.some((s) => s.type === 'consulting') && (
                <span className="rounded-full bg-[#a8c0e8]/20 px-2 py-0.5 text-[9px] font-bold text-[#a8c0e8]">
                  Consulting
                </span>
              )}
            </div>
          </div>

          {/* suggestion list */}
          <ul className="p-2">
            {suggestions.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goTo(item)}
                  className={`group flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left transition-all ${
                    idx === activeIdx
                      ? 'bg-white/[0.14] ring-1 ring-white/10'
                      : 'hover:bg-white/[0.08]'
                  }`}
                >
                  {/* type pill */}
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-wider ${
                      item.type === 'training'
                        ? 'bg-[#fa7304]/20 text-[#fa7304]'
                        : 'bg-[#a8c0e8]/15 text-[#a8c0e8]'
                    }`}
                  >
                    {item.type}
                  </span>

                  {/* text */}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-tight text-white/85 transition-colors group-hover:text-white">
                      {item.title}
                    </p>
                    {item.tagline && (
                      <p className="mt-0.5 truncate text-[11px] text-white/35">{item.tagline}</p>
                    )}
                  </div>

                  {/* duration badge */}
                  {item.duration && (
                    <span className="shrink-0 text-[10px] font-semibold text-white/25 group-hover:text-white/40">
                      {item.duration}
                    </span>
                  )}

                  <ArrowRight
                    size={14}
                    className={`shrink-0 transition-colors ${
                      item.type === 'training'
                        ? 'text-transparent group-hover:text-[#fa7304]'
                        : 'text-transparent group-hover:text-[#a8c0e8]'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* footer hint */}
          <div className="border-t border-white/[0.08] px-5 py-3">
            <button
              type="button"
              onClick={handleSearch}
              className="flex items-center gap-2 text-[11px] font-semibold text-white/30 transition hover:text-white/60"
            >
              <Search size={11} />
              Press Enter to go to the best match
            </button>
          </div>
        </div>
      )}

      {/* ── No results ── */}
      {showEmpty && (
        <div
          className="absolute left-0 top-[calc(100%+12px)] z-[60] w-full overflow-hidden rounded-2xl px-6 py-5 shadow-[0_24px_64px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          style={{ background: 'linear-gradient(145deg,#060e67 0%,#0a1480 100%)' }}
        >
          <p className="text-[13px] font-semibold text-white/40">
            No results for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-[11px] text-white/25">
            Try a keyword like "fire", "hazard" or "confined".
          </p>
        </div>
      )}
    </div>
  )
}

// ─── NavbarContent ────────────────────────────────────────────────────────────
function NavbarContent({ pathname, isOverlay, onGetCertified }) {
  const bg = isOverlay ? 'bg-[#e8f2ff]/20 backdrop-blur-md' : 'bg-[#e8f2ff]'

  return (
    <div className="w-full">

      {/* ── Row 1: Trust strip ── */}
      <div className={`border-b border-[#c8d8ee] py-1.5 ${bg}`}>
        <div className="mx-auto flex max-w-[1420px] items-center justify-between px-6 lg:px-10">
          <div className="hidden items-center gap-1.5 lg:flex">
            <Clock size={11} className="shrink-0 text-[#060e67]/40" />
            <span className="text-[11px] font-medium text-[#060e67]/50">
              Mon – Fri &nbsp;·&nbsp; 8:00 AM – 5:00 PM EAT
            </span>
          </div>
          <div className="flex flex-1 items-center justify-center gap-3">
            <div className="hidden h-px w-14 bg-[#060e67]/12 lg:block" />
            <p className="text-center text-[12px] italic text-[#060e67]/55">
              Trusted by industries, institutions, and safety professionals across Africa
            </p>
            <div className="hidden h-px w-14 bg-[#060e67]/12 lg:block" />
          </div>
          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#060e67]/30">Follow</span>
            {SOCIALS.map(({ label, svg }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="text-[#060e67]/35 transition-colors hover:text-[#fa7304]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {svg}
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 2: Search · Logo · Contact ── */}
      <div className={`border-b border-[#c8d8ee] py-4 ${bg}`}>
        <div className="mx-auto max-w-[1420px] px-6 lg:px-10">
          <div className="flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8">

            {/* Col 1 — functional search bar */}
            <SearchBar />

            {/* Col 2 — Logo */}
            <Link to="/" className="shrink-0 lg:flex lg:justify-center">
              <img src={assets.logo} alt="Afriosh" className="h-9 w-auto object-contain" />
            </Link>

            {/* Col 3 — Contact info */}
            <div className="hidden items-center justify-end gap-0 lg:flex">
              <div className="flex items-center gap-3 pr-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
                  <Phone size={17} />
                </div>
                <div className="leading-snug">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#060e67]/45">Call us now:</p>
                  <p className="text-[13px] font-bold text-[#fa7304]">+251 98 784 5020</p>
                  <p className="text-[13px] font-bold text-[#fa7304]">+251 90 176 7779</p>
                </div>
              </div>
              <div className="mx-1 h-10 w-px bg-[#060e67]/10" />
              <div className="flex items-center gap-3 pl-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
                  <Mail size={17} />
                </div>
                <div className="leading-snug">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#060e67]/45">Email us:</p>
                  <a
                    href="mailto:info@afriosh.com"
                    className="text-[13px] font-bold text-[#fa7304] transition hover:underline"
                  >
                    info@afriosh.com
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Row 3: Main nav + cert badges + CTA ── */}
      <div className={`py-2.5 ${bg}`}>
        <div className="mx-auto flex max-w-[1420px] items-center px-6 lg:px-10">
          <nav aria-label="Main navigation" className="flex flex-1 flex-wrap items-center gap-x-0.5 gap-y-1 text-sm">
            {mainLinks.map((link) => {
              const active = isLinkActive(pathname, link)
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-all hover:bg-[#060e67]/[0.06] hover:text-[#fa7304] ${
                    active
                      ? "bg-[#fa7304]/10 text-[#fa7304] after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-[2px] after:rounded-full after:bg-[#fa7304] after:content-['']"
                      : isOverlay
                      ? 'text-white/90'
                      : 'text-[#060e67]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden items-center divide-x divide-[#060e67]/[0.08] xl:flex">
              {CERT_BADGES.map((b) => (
                <span
                  key={b}
                  className="px-3 text-[10px] font-black uppercase tracking-wider text-[#060e67]/40 first:pl-0 last:pr-3"
                >
                  {b}
                </span>
              ))}
            </div>
            <div className="hidden h-6 w-px bg-[#060e67]/15 xl:block" />
            <button
              type="button"
              onClick={onGetCertified}
              className="shrink-0 rounded-lg bg-[#fa7304] px-7 py-2.5 text-sm font-bold text-white transition hover:bg-[#e86600] active:scale-[0.98]"
            >
              GET CERTIFIED
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}

// ─── Navbar (exported) ────────────────────────────────────────────────────────
export function Navbar({ variant = 'default', onGetCertified }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const isOverlay = variant === 'overlay'
  const handleGetCertified =
    onGetCertified ?? (() => navigate('/', { state: { openTrainingDrawer: true } }))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {isOverlay ? (
        <header className="absolute inset-x-0 top-0 z-40 w-full px-4 pt-3">
          <NavbarContent pathname={pathname} isOverlay onGetCertified={handleGetCertified} />
        </header>
      ) : (
        <header className="relative z-30 w-full px-4 pt-3 shadow-sm">
          <NavbarContent pathname={pathname} isOverlay={false} onGetCertified={handleGetCertified} />
        </header>
      )}

      {/* Sticky glassmorphic mini-bar */}
      <div
        className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 py-3 transition-all duration-500 ${
          scrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="flex w-full max-w-[1100px] items-center gap-6 rounded-full px-4 py-2.5"
          style={{
            background: 'linear-gradient(135deg, rgba(6,14,103,0.55) 0%, rgba(10,22,140,0.45) 100%)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.08) inset',
          }}
        >
          <Link to="/" className="shrink-0">
            <div className="rounded-xl px-3 py-1.5" style={{ background: 'rgba(232,242,255,0.92)' }}>
              <img src={assets.logo} alt="Afriosh" className="h-6 w-auto object-contain" />
            </div>
          </Link>
          <div className="h-6 w-px shrink-0 bg-white/20" />
          <nav className="hidden flex-1 items-center justify-center gap-6 text-sm font-medium md:flex">
            {mainLinks.map((link) => {
              const active = isLinkActive(pathname, link)
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`relative transition-colors duration-200 ${
                    active
                      ? "text-[#fa7304] after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#fa7304] after:content-['']"
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <div className="hidden h-6 w-px shrink-0 bg-white/20 md:block" />
          <button
            type="button"
            onClick={handleGetCertified}
            className="shrink-0 rounded-full bg-[#fa7304] px-6 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#e86600] hover:shadow-[0_0_20px_rgba(250,115,4,0.45)]"
          >
            GET CERTIFIED
          </button>
        </div>
      </div>
    </>
  )
}
