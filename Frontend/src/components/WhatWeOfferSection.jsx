import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Search, BookOpen, Briefcase, ArrowRight, X } from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'
import { ServiceCard } from './ui/ServiceCard.jsx'
import { trainingCatalog, consultingCatalog } from '../constants/serviceCatalog.js'

// ─── search index ─────────────────────────────────────────────────────────────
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
      item.type.toLowerCase().includes(q),
  ).slice(0, 8)
}

// ─── filter definitions (based on real catalog data) ─────────────────────────
const FILTERS = [
  { id: 'all',        label: 'All',          group: 'type',  count: 11 },
  { id: 'training',   label: 'Training',     group: 'type',  count: trainingCatalog.length },
  { id: 'consulting', label: 'Consulting',   group: 'type',  count: consultingCatalog.length },
  { id: 'intermediate', label: 'Intermediate', group: 'level', count: [...trainingCatalog, ...consultingCatalog].filter(i => i.level.toLowerCase().includes('intermediate')).length },
  { id: 'advanced',   label: 'Advanced',     group: 'level', count: [...trainingCatalog, ...consultingCatalog].filter(i => i.level.toLowerCase().includes('advanced') || i.level.toLowerCase().includes('expert')).length },
]

function applyFilter(items, filterId) {
  if (filterId === 'all') return items
  if (filterId === 'training') return items.filter((i) => i.type === 'training')
  if (filterId === 'consulting') return items.filter((i) => i.type === 'consulting')
  if (filterId === 'intermediate') return items.filter((i) => i.level.toLowerCase().includes('intermediate'))
  if (filterId === 'advanced') return items.filter((i) => i.level.toLowerCase().includes('advanced') || i.level.toLowerCase().includes('expert'))
  return items
}

// ─── OfferSearchBar ───────────────────────────────────────────────────────────
function OfferSearchBar() {
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [activeIdx, setActiveIdx] = useState(-1)

  useEffect(() => {
    setSuggestions(searchItems(query))
    setActiveIdx(-1)
  }, [query])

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
          ? 'border-[#060e67]/30 shadow-md ring-2 ring-[#060e67]/10'
          : 'border-[#c8d8ee]'
      }`}>
        <Search size={20} className="shrink-0 text-[#060e67]/35" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search trainings & consulting services…"
          className="min-w-0 flex-1 bg-transparent text-[15px] italic text-[#060e67] outline-none placeholder:text-[#a9b4c2]/80"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setSuggestions([]); inputRef.current?.focus() }}
            className="shrink-0 text-[#060e67]/30 hover:text-[#060e67]/60 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        <div className="h-5 w-px shrink-0 bg-[#c8d8ee]" />
        <button
          type="button"
          onClick={handleSearch}
          className="shrink-0 text-[14px] font-bold tracking-wide text-[#060e67]/55 transition hover:text-[#fa7304]"
        >
          SEARCH
        </button>
      </div>

      {/* ── Suggestions dropdown (light theme) ── */}
      {showSuggestions && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(6,14,103,0.15)] ring-1 ring-[#060e67]/8">

          {/* header */}
          <div className="flex items-center justify-between border-b border-[#e8f2ff] px-5 py-3">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#060e67]/35">
              {suggestions.length} result{suggestions.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
            </span>
            <div className="flex gap-1.5">
              {suggestions.some((s) => s.type === 'training') && (
                <span className="rounded-full bg-[#fa7304]/10 px-2 py-0.5 text-[9px] font-bold text-[#fa7304]">
                  Training
                </span>
              )}
              {suggestions.some((s) => s.type === 'consulting') && (
                <span className="rounded-full bg-[#060e67]/8 px-2 py-0.5 text-[9px] font-bold text-[#060e67]/60">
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
                      ? 'bg-[#e8f2ff] ring-1 ring-[#060e67]/10'
                      : 'hover:bg-[#f4f8ff]'
                  }`}
                >
                  {/* type icon */}
                  <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                    item.type === 'training'
                      ? 'bg-[#fa7304]/10 text-[#fa7304]'
                      : 'bg-[#060e67]/8 text-[#060e67]/60'
                  }`}>
                    {item.type === 'training'
                      ? <BookOpen size={14} />
                      : <Briefcase size={14} />
                    }
                  </div>

                  {/* text */}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-tight text-[#060e67] group-hover:text-[#060e67]">
                      {item.title}
                    </p>
                    {item.tagline && (
                      <p className="mt-0.5 truncate text-[11px] text-[#060e67]/45">{item.tagline}</p>
                    )}
                  </div>

                  {/* meta */}
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      item.type === 'training'
                        ? 'bg-[#fa7304]/10 text-[#fa7304]'
                        : 'bg-[#060e67]/8 text-[#060e67]/50'
                    }`}>
                      {item.type}
                    </span>
                    {item.duration && (
                      <span className="text-[10px] text-[#060e67]/30">{item.duration}</span>
                    )}
                  </div>

                  <ArrowRight
                    size={14}
                    className="shrink-0 text-[#060e67]/15 transition-colors group-hover:text-[#fa7304]"
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* footer */}
          <div className="border-t border-[#e8f2ff] px-5 py-3">
            <button
              type="button"
              onClick={handleSearch}
              className="flex items-center gap-2 text-[11px] font-semibold text-[#060e67]/30 transition hover:text-[#060e67]/70"
            >
              <Search size={11} />
              Press Enter to go to the best match
            </button>
          </div>
        </div>
      )}

      {/* ── No results ── */}
      {showEmpty && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full overflow-hidden rounded-2xl bg-white px-6 py-5 shadow-[0_16px_48px_rgba(6,14,103,0.15)] ring-1 ring-[#060e67]/8">
          <p className="text-[13px] font-semibold text-[#060e67]/50">
            No results for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-[11px] text-[#060e67]/30">
            Try a keyword like "fire", "hazard" or "confined".
          </p>
        </div>
      )}
    </div>
  )
}

// ─── FilterPills ──────────────────────────────────────────────────────────────
function FilterPills({ active, onSelect }) {
  const typeFilters  = FILTERS.filter((f) => f.group === 'type')
  const levelFilters = FILTERS.filter((f) => f.group === 'level')

  return (
    <div className="flex flex-col gap-2">
      {/* Row 1 — type */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#060e67]/30">
          Type
        </span>
        {typeFilters.map((f) => (
          <FilterPill key={f.id} filter={f} active={active === f.id} onSelect={onSelect} />
        ))}
      </div>

      {/* Row 2 — level */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#060e67]/30">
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
          ? 'bg-[#fa7304] text-white shadow-md shadow-[#fa7304]/25'
          : 'bg-white text-[#060e67]/65 ring-1 ring-[#c8d8ee] hover:bg-[#e8f2ff] hover:text-[#060e67] hover:ring-[#060e67]/25'
      }`}
    >
      {filter.label}
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
        active ? 'bg-white/25 text-white' : 'bg-[#060e67]/8 text-[#060e67]/40'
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
      <h3 className="shrink-0 font-['Unbounded'] text-xl font-medium tracking-wide text-[#060e67] sm:text-[25px]">
        {children}
      </h3>
      <div className="h-px flex-1 bg-[#060e67]/12" />
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#060e67]/6">
        <Search size={28} className="text-[#060e67]/25" />
      </div>
      <p className="text-lg font-bold text-[#060e67]/40">No services match this filter</p>
      <p className="mt-1 text-[13px] text-[#060e67]/30">Try selecting a different category or level.</p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 rounded-full bg-[#fa7304] px-6 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#e86600]"
      >
        Show All
      </button>
    </div>
  )
}

// ─── WhatWeOfferSection ───────────────────────────────────────────────────────
export function WhatWeOfferSection({ onGetCertified }) {
  const [activeFilter, setActiveFilter] = useState('all')

  const allItems = [...trainingCatalog, ...consultingCatalog]
  const visibleItems = applyFilter(allItems, activeFilter)
  const visibleTraining = visibleItems.filter((i) => i.type === 'training')
  const visibleConsulting = visibleItems.filter((i) => i.type === 'consulting')

  const isEmpty = visibleTraining.length === 0 && visibleConsulting.length === 0

  return (
    <section id="services" className="w-full scroll-mt-24 bg-[#e8f2ff]">
      <SectionBanner
        image="/services-banner.jpg"
        eyebrow="OUR SERVICES"
        title="WHAT WE OFFER"
        description="Comprehensive occupational safety training and consulting solutions for every industry."
        number="02"
        objectPosition="center 40%"
        sectionBg="rgb(232,242,255)"
      />

      <div className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16">

        {/* ── Search + Filters row ── */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <OfferSearchBar />
          <FilterPills active={activeFilter} onSelect={setActiveFilter} />
        </div>

        {isEmpty ? (
          <EmptyState onReset={() => setActiveFilter('all')} />
        ) : (
          <>
            {/* Training Services */}
            {visibleTraining.length > 0 && (
              <div className="mt-8">
                <SectionTitle>TRAINING SERVICES</SectionTitle>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleTraining.map((service) => (
                    <ServiceCard
                      key={service.id}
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
                  ))}
                </div>
                {activeFilter === 'all' || activeFilter === 'training' ? (
                  <Link
                    to="/training-services"
                    className="mt-8 inline-flex items-center gap-2 text-base font-medium text-[#fa7304] hover:underline"
                  >
                    SEE MORE
                    <ChevronDown size={20} className="-rotate-90" />
                  </Link>
                ) : null}
              </div>
            )}

            {/* Consulting Services */}
            {visibleConsulting.length > 0 && (
              <div id="consulting-services" className={`scroll-mt-24 ${visibleTraining.length > 0 ? 'mt-14' : 'mt-8'}`}>
                <SectionTitle>CONSULTING SERVICES</SectionTitle>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleConsulting.map((service) => (
                    <ServiceCard
                      key={service.id}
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
                  ))}
                </div>
                {activeFilter === 'all' || activeFilter === 'consulting' ? (
                  <Link
                    to="/consulting-services"
                    className="mt-8 inline-flex items-center gap-2 text-base font-medium text-[#fa7304] hover:underline"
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
