import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Search, BookOpen, Briefcase, ArrowRight, X } from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'
import { ServiceCard } from './ui/ServiceCard.jsx'
import { useCatalog } from '../context/CatalogContext.jsx'

const SERVICES_BANNER_CSS = `
  #services-banner.is-inview [data-reveal] { opacity: 1; transform: none; }
  #services-banner [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #services-banner:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #services-banner:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #services-banner:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

const SERVICES_CONTENT_CSS = `
  #services-content.is-inview [data-reveal] { opacity: 1; transform: none; }
  #services-content [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #services-content:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #services-content:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #services-content:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

function cardDirection(index) {
  return index % 2 === 0 ? 'from-left' : 'from-right'
}

function useScrollZone() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true)
      return
    }

    let done = false
    const activate = () => {
      if (done) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.bottom > 0 && rect.top < vh * 0.82) {
        done = true
        setInView(true)
        observer.disconnect()
      }
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) activate() }),
      { rootMargin: '0px 0px -6% 0px', threshold: [0, 0.08, 0.15, 0.25] },
    )

    observer.observe(el)
    window.addEventListener('scroll', activate, { passive: true })
    const timer = window.setTimeout(activate, 120)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', activate)
      clearTimeout(timer)
    }
  }, [])

  return [ref, inView]
}

// ─── search index ─────────────────────────────────────────────────────────────
function buildAllItems(training, consulting) {
  return [
    ...training.map((t) => ({ ...t, href: `/training/${t.id}` })),
    ...consulting.map((c) => ({ ...c, href: `/consulting/${c.id}` })),
  ]
}

function searchItems(query, items) {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      (item.tagline ?? '').toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q),
  ).slice(0, 8)
}

// ─── filter definitions (counts derived from the live catalog) ───────────────
const hasLevel = (i, s) => (i.level || '').toLowerCase().includes(s)
function buildFilters(items) {
  return [
    { id: 'all',          label: 'All',          group: 'type',  count: items.length },
    { id: 'training',     label: 'Training',     group: 'type',  count: items.filter((i) => i.type === 'training').length },
    { id: 'consulting',   label: 'Consulting',   group: 'type',  count: items.filter((i) => i.type === 'consulting').length },
    { id: 'intermediate', label: 'Intermediate', group: 'level', count: items.filter((i) => hasLevel(i, 'intermediate')).length },
    { id: 'advanced',     label: 'Advanced',     group: 'level', count: items.filter((i) => hasLevel(i, 'advanced') || hasLevel(i, 'expert')).length },
  ]
}

function applyFilter(items, filterId) {
  if (filterId === 'all') return items
  if (filterId === 'training') return items.filter((i) => i.type === 'training')
  if (filterId === 'consulting') return items.filter((i) => i.type === 'consulting')
  if (filterId === 'intermediate') return items.filter((i) => hasLevel(i, 'intermediate'))
  if (filterId === 'advanced') return items.filter((i) => hasLevel(i, 'advanced') || hasLevel(i, 'expert'))
  return items
}

// ─── OfferSearchBar ───────────────────────────────────────────────────────────
function OfferSearchBar() {
  const navigate = useNavigate()
  const { training, consulting } = useCatalog()
  const allItems = useMemo(() => buildAllItems(training, consulting), [training, consulting])
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [activeIdx, setActiveIdx] = useState(-1)

  // Suggestions are derived from the query; reset highlight when it changes.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setSuggestions(searchItems(query, allItems))
    setActiveIdx(-1)
  }, [query, allItems])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    function onDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setSuggestions([])
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const goTo = useCallback(
    (item) => {
      navigate(item.href)
      setQuery('')
      setSuggestions([])
    },
    [navigate],
  )

  const handleSearch = useCallback(() => {
    const results = searchItems(query, allItems)
    if (!results.length) return
    goTo(activeIdx >= 0 ? results[activeIdx] : results[0])
  }, [query, activeIdx, goTo, allItems])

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
        setQuery('')
        setSuggestions([])
        inputRef.current?.blur()
      }
    },
    [handleSearch, suggestions.length],
  )

  const showSuggestions = suggestions.length > 0
  const showEmpty = query.length > 1 && suggestions.length === 0

  return (
    <div ref={containerRef} className="relative flex-1 lg:max-w-[701px]">

      {/* ── pill ── */}
      <div className={`flex h-[51px] items-center gap-3 rounded-[24px] border bg-white px-4 shadow-sm transition-all ${
        showSuggestions || showEmpty
          ? 'border-navy/30 shadow-md ring-2 ring-navy/10'
          : 'border-[#c8d8ee]'
      }`}>
        <Search size={20} className="shrink-0 text-navy/65" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search trainings & consulting services…"
          className="min-w-0 flex-1 bg-transparent text-[15px] italic text-navy outline-none placeholder:text-[#a9b4c2]/80"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setSuggestions([]); inputRef.current?.focus() }}
            className="shrink-0 text-navy/60 hover:text-navy/60 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        <div className="h-5 w-px shrink-0 bg-[#c8d8ee]" />
        <button
          type="button"
          onClick={handleSearch}
          className="shrink-0 text-[14px] font-bold tracking-wide text-navy/55 transition hover:text-accent"
        >
          SEARCH
        </button>
      </div>

      {/* ── Suggestions dropdown (light theme) ── */}
      {showSuggestions && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(6,14,103,0.15)] ring-1 ring-navy/8">

          {/* header */}
          <div className="flex items-center justify-between border-b border-mist px-5 py-3">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-navy/65">
              {suggestions.length} result{suggestions.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
            </span>
            <div className="flex gap-1.5">
              {suggestions.some((s) => s.type === 'training') && (
                <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-bold text-accent">
                  Training
                </span>
              )}
              {suggestions.some((s) => s.type === 'consulting') && (
                <span className="rounded-full bg-navy/8 px-2 py-0.5 text-[9px] font-bold text-navy/60">
                  Consulting
                </span>
              )}
            </div>
          </div>

          {/* items */}
          <ul className="p-2">
            {suggestions.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goTo(item)}
                  className={`group flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left transition-all ${
                    idx === activeIdx
                      ? 'bg-mist ring-1 ring-navy/10'
                      : 'hover:bg-[#f4f8ff]'
                  }`}
                >
                  {/* type icon */}
                  <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                    item.type === 'training'
                      ? 'bg-accent/10 text-accent'
                      : 'bg-navy/8 text-navy/60'
                  }`}>
                    {item.type === 'training'
                      ? <BookOpen size={14} />
                      : <Briefcase size={14} />
                    }
                  </div>

                  {/* text */}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-tight text-navy group-hover:text-navy">
                      {item.title}
                    </p>
                    {item.tagline && (
                      <p className="mt-0.5 truncate text-[11px] text-navy/45">{item.tagline}</p>
                    )}
                  </div>

                  {/* meta */}
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      item.type === 'training'
                        ? 'bg-accent/10 text-accent'
                        : 'bg-navy/8 text-navy/50'
                    }`}>
                      {item.type}
                    </span>
                    {item.duration && (
                      <span className="text-[10px] text-navy/60">{item.duration}</span>
                    )}
                  </div>

                  <ArrowRight
                    size={14}
                    className="shrink-0 text-navy/15 transition-colors group-hover:text-accent"
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* footer */}
          <div className="border-t border-mist px-5 py-3">
            <button
              type="button"
              onClick={handleSearch}
              className="flex items-center gap-2 text-[11px] font-semibold text-navy/60 transition hover:text-navy/70"
            >
              <Search size={11} />
              Press Enter to go to the best match
            </button>
          </div>
        </div>
      )}

      {/* ── No results ── */}
      {showEmpty && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full overflow-hidden rounded-2xl bg-white px-6 py-5 shadow-[0_16px_48px_rgba(6,14,103,0.15)] ring-1 ring-navy/8">
          <p className="text-[13px] font-semibold text-navy/50">
            No results for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-[11px] text-navy/60">
            Try a keyword like "fire", "hazard" or "confined".
          </p>
        </div>
      )}
    </div>
  )
}

// ─── FilterPills ──────────────────────────────────────────────────────────────
function FilterPills({ active, onSelect, filters }) {
  const typeFilters  = filters.filter((f) => f.group === 'type')
  const levelFilters = filters.filter((f) => f.group === 'level')

  return (
    <div className="flex flex-col gap-2">
      {/* Row 1 — type */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-navy/60">
          Type
        </span>
        {typeFilters.map((f) => (
          <FilterPill key={f.id} filter={f} active={active === f.id} onSelect={onSelect} />
        ))}
      </div>

      {/* Row 2 — level */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-navy/60">
          Level
        </span>
        {levelFilters.map((f) => (
          <FilterPill key={f.id} filter={f} active={active === f.id} onSelect={onSelect} />
        ))}
      </div>
    </div>
  )
}

function FilterPill({ filter, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(filter.id)}
      className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ${
        active
          ? 'bg-accent text-white shadow-md shadow-accent/25'
          : 'bg-white text-navy/65 ring-1 ring-[#c8d8ee] hover:bg-mist hover:text-navy hover:ring-navy/25'
      }`}
    >
      {filter.label}
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
        active ? 'bg-white/25 text-white' : 'bg-navy/8 text-navy/70'
      }`}>
        {filter.count}
      </span>
    </button>
  )
}

// ─── SectionTitle ─────────────────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <div className="mb-8 flex items-center gap-6">
      <h2 className="shrink-0 font-display text-xl font-medium tracking-wide text-navy sm:text-[25px]">
        {children}
      </h2>
      <div className="h-px flex-1 bg-navy/12" />
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-navy/6">
        <Search size={28} className="text-navy/55" />
      </div>
      <p className="text-lg font-bold text-navy/70">No services match this filter</p>
      <p className="mt-1 text-[13px] text-navy/60">Try selecting a different category or level.</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 rounded-full bg-accent px-6 py-2.5 text-[13px] font-bold text-white transition hover:bg-accent-hover"
      >
        Show All
      </button>
    </div>
  )
}

// ─── WhatWeOfferSection ───────────────────────────────────────────────────────
export function WhatWeOfferSection({ onGetCertified }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [bannerRef, bannerInView] = useScrollZone()
  const [contentRef, contentInView] = useScrollZone()

  const { training, consulting } = useCatalog()
  const allItems = useMemo(() => [...training, ...consulting], [training, consulting])
  const filters = useMemo(() => buildFilters(allItems), [allItems])
  const visibleItems = applyFilter(allItems, activeFilter)
  const visibleTraining = visibleItems.filter((i) => i.type === 'training')
  const visibleConsulting = visibleItems.filter((i) => i.type === 'consulting')

  const isEmpty = visibleTraining.length === 0 && visibleConsulting.length === 0

  return (
    <section id="services" className="w-full scroll-mt-24 bg-mist">
      <style>{SERVICES_BANNER_CSS}{SERVICES_CONTENT_CSS}</style>

      <div ref={bannerRef} id="services-banner" className={bannerInView ? 'is-inview' : ''}>
        <SectionBanner
          image="/services-banner.jpg"
          number="02"
          objectPosition="center 40%"
          sectionBg="rgb(232,242,255)"
        >
          <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="mb-4 flex items-center gap-3">
            <div className="size-[5px] rounded-full bg-accent" />
            <span className="text-[10px] font-black uppercase tracking-[0.38em] text-accent/75">
              OUR SERVICES
            </span>
          </div>
          <h2
            data-reveal="from-up"
            style={{ transitionDelay: '80ms' }}
            className="font-display text-[32px] font-bold leading-tight text-white sm:text-[42px]"
          >
            WHAT WE OFFER
          </h2>
          <p
            data-reveal="from-right"
            style={{ transitionDelay: '160ms' }}
            className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-sky/65"
          >
            Comprehensive occupational safety training and consulting solutions for every industry.
          </p>
        </SectionBanner>
      </div>

      <div
        ref={contentRef}
        id="services-content"
        className={`mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16 ${contentInView ? 'is-inview' : ''}`}
      >

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="flex-1">
            <OfferSearchBar />
          </div>
          <div data-reveal="from-right" style={{ transitionDelay: '100ms' }}>
            <FilterPills active={activeFilter} onSelect={setActiveFilter} filters={filters} />
          </div>
        </div>

        {isEmpty ? (
          <EmptyState onReset={() => setActiveFilter('all')} />
        ) : (
          <>
            {/* Training Services */}
            {visibleTraining.length > 0 && (
              <div className="mt-8">
                <div data-reveal="from-left" style={{ transitionDelay: '0ms' }}>
                  <SectionTitle>TRAINING SERVICES</SectionTitle>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleTraining.map((service, index) => (
                    <div
                      key={service.id}
                      data-reveal={cardDirection(index)}
                      style={{ transitionDelay: `${index * 80}ms` }}
                    >
                    <ServiceCard
                      id={service.id}
                      type="training"
                      title={service.title}
                      titleLines={service.titleLines}
                      image={service.image}
                      showHazardIcon={service.showHazardIcon}
                      overlayOpacity={service.overlayOpacity}
                      onRegister={onGetCertified}
                      detail={{
                        duration: service.duration,
                        level: service.level,
                        keyPoints: service.keyPoints,
                        deliveryModes: service.deliveryModes,
                      }}
                    />
                    </div>
                  ))}
                </div>
                {activeFilter === 'all' || activeFilter === 'training' ? (
                  <Link
                    to="/training-services"
                    data-reveal="from-up"
                    style={{ transitionDelay: '120ms' }}
                    className="mt-8 inline-flex items-center gap-2 text-base font-medium text-accent hover:underline"
                  >
                    SEE MORE
                    <ChevronDown size={20} className="-rotate-90" />
                  </Link>
                ) : null}
              </div>
            )}

            {visibleConsulting.length > 0 && (
              <div id="consulting-services" className={`scroll-mt-24 ${visibleTraining.length > 0 ? 'mt-14' : 'mt-8'}`}>
                <div data-reveal="from-right" style={{ transitionDelay: '0ms' }}>
                  <SectionTitle>CONSULTING SERVICES</SectionTitle>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleConsulting.map((service, index) => (
                    <div
                      key={service.id}
                      data-reveal={cardDirection(index + 1)}
                      style={{ transitionDelay: `${index * 80}ms` }}
                    >
                    <ServiceCard
                      id={service.id}
                      type="consulting"
                      title={service.title}
                      titleLines={service.titleLines}
                      image={service.image}
                      showHazardIcon={service.showHazardIcon}
                      overlayOpacity={service.overlayOpacity}
                      onRegister={onGetCertified}
                      detail={{
                        duration: service.duration,
                        level: service.level,
                        keyPoints: service.keyPoints,
                        deliveryModes: service.deliveryModes,
                      }}
                    />
                    </div>
                  ))}
                </div>
                {activeFilter === 'all' || activeFilter === 'consulting' ? (
                  <Link
                    to="/consulting-services"
                    data-reveal="from-up"
                    style={{ transitionDelay: '120ms' }}
                    className="mt-8 inline-flex items-center gap-2 text-base font-medium text-accent hover:underline"
                  >
                    SEE MORE
                    <ChevronDown size={20} className="-rotate-90" />
                  </Link>
                ) : null}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
