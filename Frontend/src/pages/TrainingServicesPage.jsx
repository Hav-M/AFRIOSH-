import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingPageHero } from '../components/training/TrainingPageHero.jsx'
import { ServiceCard } from '../components/ui/ServiceCard.jsx'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'
import { useCatalog } from '../context/CatalogContext.jsx'
import { COMING_SOON_DELIVERY_MESSAGE, isComingSoonDeliveryMode } from '../components/enquiry/enquiryShared.js'
import { Reveal } from '../components/ui/Reveal.jsx'

// ── Filter definitions (counts derived from the live catalog) ──────────────────
const lvl = (list, level) => list.filter(c => (c.level || '').toLowerCase() === level).length
const mode = (list, m) => list.filter(c => (c.deliveryModes || []).some(d => d.mode === m)).length

function buildLevelFilters(list) {
  return [
    { id: 'all',          label: 'All',          count: list.length },
    { id: 'all levels',   label: 'All Levels',   count: lvl(list, 'all levels') },
    { id: 'intermediate', label: 'Intermediate', count: lvl(list, 'intermediate') },
    { id: 'advanced',     label: 'Advanced',     count: lvl(list, 'advanced') },
  ]
}

function buildModeFilters(list) {
  return [
    { id: 'all',       label: 'All Modes',  count: list.length },
    { id: 'classroom', label: 'Classroom',  count: mode(list, 'classroom') },
    { id: 'webinar',   label: 'Webinar',    count: mode(list, 'webinar') },
    { id: 'elearning', label: 'E-Learning', count: mode(list, 'elearning') },
  ]
}

function applyFilters(courses, level, modeId) {
  return courses.filter(c => {
    const levelOk = level === 'all' || (c.level || '').toLowerCase() === level
    const modeOk  = modeId === 'all' || (c.deliveryModes || []).some(d => d.mode === modeId)
    return levelOk && modeOk
  })
}

// ── Shared pill ───────────────────────────────────────────────────────────────
function Pill({ label, count, active, onClick, disabled = false, disabledLabel = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={disabled ? disabledLabel : undefined}
      className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ${
        disabled
          ? 'cursor-not-allowed border border-white/10 text-white/35 grayscale'
          : active
          ? 'bg-accent text-white shadow-md shadow-accent/30'
          : 'border border-white/20 text-white/65 hover:border-white/40 hover:text-white'
      }`}
      style={!active && !disabled ? { background: 'rgba(255,255,255,0.07)' } : undefined}
    >
      {label}
      {disabled ? (
        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-black uppercase leading-none text-white/45">
          Soon
        </span>
      ) : (
        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
          active ? 'bg-white/25 text-white' : 'bg-white/10 text-white/65'
        }`}>
          {count}
        </span>
      )}
    </button>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-white/8" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <Search size={28} className="text-white/55" />
      </div>
      <p className="text-lg font-bold text-white/65">No courses match this filter</p>
      <p className="mt-1 text-[13px] text-white/60">Try selecting a different level or delivery mode.</p>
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

// ── Page ──────────────────────────────────────────────────────────────────────
export function TrainingServicesPage() {
  const [levelFilter, setLevelFilter] = useState('all')
  const [modeFilter,  setModeFilter]  = useState('all')

  const [drawerOpen,      setDrawerOpen]      = useState(false)
  const [drawerServiceId, setDrawerServiceId] = useState(null)
  const [modeNotice, setModeNotice] = useState('')

  const { training: courses } = useCatalog()
  const LEVEL_FILTERS = useMemo(() => buildLevelFilters(courses), [courses])
  const MODE_FILTERS = useMemo(() => buildModeFilters(courses), [courses])

  function openDrawer(_mode = null, _modes = null, serviceId = null) {
    setDrawerServiceId(serviceId)
    setDrawerOpen(true)
  }

  const visible = applyFilters(courses, levelFilter, modeFilter)

  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <TrainingPageHero />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">

        {/* ── Section header ── */}
        <Reveal className="relative px-6 sm:px-10">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />

          <h2 className="font-display text-[22px] font-bold tracking-wide text-white sm:text-[26px]">
            Explore All Training Programs
          </h2>
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-info">
            Occupational Health &amp; Safety — Certified Courses
          </p>
          <div className="mt-7 max-w-none space-y-5 text-[15px] leading-relaxed text-sky/85">
            <p>
              Our training programs are designed to meet international occupational health and
              safety standards, delivering practical, evidence-based learning that translates
              directly to safer workplaces. Each course combines regulatory compliance with
              real-world application relevant to African industries and work environments.
            </p>
            <p>
              Browse our certified programs below — covering hazard identification, fire safety,
              emergency response, OH&amp;S management systems, and more — and register your team
              today to build a culture where safety is everyone&apos;s responsibility.
            </p>
          </div>
        </Reveal>

        {/* ── Filters ── */}
        <Reveal delay={100} className="mt-10 flex flex-col gap-3 px-6 sm:px-10">
          {/* Level row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-black uppercase tracking-[0.22em] text-white/60">
              Level
            </span>
            {LEVEL_FILTERS.map(f => (
              <Pill
                key={f.id}
                label={f.label}
                count={f.count}
                active={levelFilter === f.id}
                onClick={() => setLevelFilter(f.id)}
              />
            ))}
          </div>

          {/* Delivery mode row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-black uppercase tracking-[0.22em] text-white/60">
              Mode
            </span>
            {MODE_FILTERS.map(f => {
              const comingSoon = isComingSoonDeliveryMode(f.id)
              return (
                <Pill
                  key={f.id}
                  label={f.label}
                  count={f.count}
                  active={modeFilter === f.id}
                  disabled={comingSoon}
                  disabledLabel={COMING_SOON_DELIVERY_MESSAGE}
                  onClick={() => {
                    if (comingSoon) {
                      setModeNotice(COMING_SOON_DELIVERY_MESSAGE)
                      return
                    }
                    setModeNotice('')
                    setModeFilter(f.id)
                  }}
                />
              )
            })}
          </div>
          {modeNotice && (
            <p className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-[12px] font-semibold text-amber-100/90">
              {modeNotice}
            </p>
          )}
        </Reveal>

        {/* ── Cards / empty state ── */}
        {visible.length === 0 ? (
          <Reveal className="px-6 sm:px-10">
            <EmptyState onReset={() => { setLevelFilter('all'); setModeFilter('all') }} />
          </Reveal>
        ) : (
          <div className="mt-10 grid gap-6 px-6 sm:grid-cols-2 sm:px-10 xl:grid-cols-4">
            {visible.map((course, index) => (
              <Reveal key={course.id} delay={Math.min(index * 60, 360)}>
              <ServiceCard
                id={course.id}
                type="training"
                title={course.title}
                titleLines={course.titleLines}
                image={course.image}
                showHazardIcon={course.showHazardIcon}
                overlayOpacity={course.overlayOpacity}
                onRegister={openDrawer}
                directRegister
                detail={{
                  duration: course.duration,
                  level: course.level,
                  keyPoints: course.keyPoints,
                  deliveryModes: course.deliveryModes,
                }}
              />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Footer />

      <TrainingEnrollmentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        defaultServiceId={drawerServiceId}
      />
    </div>
  )
}
