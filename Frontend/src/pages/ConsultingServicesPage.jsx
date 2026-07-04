import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { ServiceCard } from '../components/ui/ServiceCard.jsx'
import { ConsultingEnquiryDrawer, OTHER_SERVICE_ID } from '../components/consulting/ConsultingEnquiryDrawer.jsx'
import { ConsultingPageHero } from '../components/consulting/ConsultingPageHero.jsx'
import { useCatalog } from '../context/CatalogContext.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

// ── "Add your own" tile — same footprint as a ServiceCard ─────────────────────
function AddYourOwnCard({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex h-[378px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[14px] border-2 border-dashed border-white/20 bg-white/[0.04] p-6 text-center transition-all hover:border-accent/60 hover:bg-accent/[0.06]"
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-white/8 text-white/70 transition-all group-hover:bg-accent group-hover:text-white">
        <Plus size={30} strokeWidth={2.25} />
      </div>
      <div>
        <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
          My service isn't listed
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-sky/70">
          Don't see what you need? Tell us about your own consultancy service and we'll get back to you.
        </p>
      </div>
      <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-accent/50 px-4 py-1.5 text-[12px] font-bold text-accent transition group-hover:bg-accent group-hover:text-white">
        Add your own now
      </span>
    </button>
  )
}

// ── Filter definitions (counts derived from the live catalog) ──────────────────
const lvl = (list, level) => list.filter(c => (c.level || '').toLowerCase() === level).length
const mode = (list, m) => list.filter(c => (c.deliveryModes || []).some(d => d.mode === m)).length

function buildLevelFilters(list) {
  return [
    { id: 'all',         label: 'All',         count: list.length },
    { id: 'expert',      label: 'Expert',      count: lvl(list, 'expert') },
    { id: 'all sectors', label: 'All Sectors', count: lvl(list, 'all sectors') },
  ]
}

function buildModeFilters(list) {
  return [
    { id: 'all',       label: 'All',             count: list.length },
    { id: 'classroom', label: 'On-Site',         count: mode(list, 'classroom') },
    { id: 'webinar',   label: 'Remote / Online', count: mode(list, 'webinar') },
  ]
}

function applyFilters(services, level, modeId) {
  return services.filter(s => {
    const levelOk = level === 'all' || (s.level || '').toLowerCase() === level
    const modeOk  = modeId === 'all' || (s.deliveryModes || []).some(d => d.mode === modeId)
    return levelOk && modeOk
  })
}

// ── Shared pill ───────────────────────────────────────────────────────────────
function Pill({ label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ${
        active
          ? 'bg-accent text-white shadow-md shadow-accent/30'
          : 'border border-white/20 text-white/65 hover:border-white/40 hover:text-white'
      }`}
      style={!active ? { background: 'rgba(255,255,255,0.07)' } : undefined}
    >
      {label}
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
        active ? 'bg-white/25 text-white' : 'bg-white/10 text-white/65'
      }`}>
        {count}
      </span>
    </button>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <Search size={28} className="text-white/55" />
      </div>
      <p className="text-lg font-bold text-white/65">No services match this filter</p>
      <p className="mt-1 text-[13px] text-white/60">Try selecting a different category or delivery type.</p>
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
export function ConsultingServicesPage() {
  const [levelFilter, setLevelFilter] = useState('all')
  const [modeFilter,  setModeFilter]  = useState('all')

  const [drawerOpen,      setDrawerOpen]      = useState(false)
  const [drawerMode,      setDrawerMode]      = useState(null)
  const [drawerModes,     setDrawerModes]     = useState(null)
  const [drawerServiceId, setDrawerServiceId] = useState(null)

  const { consulting: services } = useCatalog()
  const LEVEL_FILTERS = useMemo(() => buildLevelFilters(services), [services])
  const MODE_FILTERS = useMemo(() => buildModeFilters(services), [services])

  function openDrawer(mode = null, modes = null, serviceId = null) {
    setDrawerMode(mode)
    setDrawerModes(modes)
    setDrawerServiceId(serviceId)
    setDrawerOpen(true)
  }

  const visible = applyFilters(services, levelFilter, modeFilter)

  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <ConsultingPageHero />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">

        {/* ── Section header ── */}
        <Reveal className="relative px-6 sm:px-10">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />

          <h2 className="font-display text-[22px] font-bold tracking-wide text-white sm:text-[26px]">
            Explore All Consultancy Services
          </h2>
          <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-info">
            Occupational Health &amp; Safety — Expert Advisory
          </p>
          <div className="mt-7 max-w-none space-y-5 text-[15px] leading-relaxed text-sky/85">
            <p>
              Our consultancy services are delivered by experienced OH&amp;S specialists who bring
              deep technical expertise and practical field knowledge to every engagement. We help
              organizations assess their current risk exposure, close compliance gaps, and build
              management systems that hold up under audit and in practice.
            </p>
            <p>
              Browse our service offerings below — covering HAZOP studies, safety audits, fire
              risk assessments, equipment inspection programs, and more — and reach out to our
              team to discuss a consultancy engagement tailored to your operations.
            </p>
          </div>
        </Reveal>

        {/* ── Filters ── */}
        <Reveal delay={100} className="mt-10 flex flex-col gap-3 px-6 sm:px-10">
          {/* Level / expertise row */}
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

          {/* Delivery row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-black uppercase tracking-[0.22em] text-white/60">
              Delivery
            </span>
            {MODE_FILTERS.map(f => (
              <Pill
                key={f.id}
                label={f.label}
                count={f.count}
                active={modeFilter === f.id}
                onClick={() => setModeFilter(f.id)}
              />
            ))}
          </div>
        </Reveal>

        {/* ── Cards / empty state ── */}
        {visible.length === 0 ? (
          <Reveal className="px-6 sm:px-10">
            <EmptyState onReset={() => { setLevelFilter('all'); setModeFilter('all') }} />
            <div className="mx-auto mt-8 max-w-sm">
              <AddYourOwnCard onClick={() => openDrawer(null, null, OTHER_SERVICE_ID)} />
            </div>
          </Reveal>
        ) : (
          <div className="mt-10 grid gap-6 px-6 sm:grid-cols-2 sm:px-10 xl:grid-cols-4">
            {visible.map((service, index) => (
              <Reveal key={service.id} delay={Math.min(index * 60, 360)}>
              <ServiceCard
                id={service.id}
                type="consulting"
                title={service.title}
                titleLines={service.titleLines}
                image={service.image}
                showHazardIcon={service.showHazardIcon}
                overlayOpacity={service.overlayOpacity}
                onRegister={openDrawer}
                detail={{
                  duration: service.duration,
                  level: service.level,
                  keyPoints: service.keyPoints,
                  deliveryModes: service.deliveryModes,
                }}
              />
              </Reveal>
            ))}
            <Reveal delay={Math.min(visible.length * 60, 360)}>
              <AddYourOwnCard onClick={() => openDrawer(null, null, OTHER_SERVICE_ID)} />
            </Reveal>
          </div>
        )}
      </section>

      <Footer />

      <ConsultingEnquiryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        defaultMode={drawerMode}
        availableModes={drawerModes}
        defaultServiceId={drawerServiceId}
      />
    </div>
  )
}
