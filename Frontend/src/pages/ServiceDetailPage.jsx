import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BarChart2,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Globe2,
  GraduationCap,
  Hash,
  HeartPulse,
  Landmark,
  Laptop,
  Monitor,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
  Video,
} from 'lucide-react'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'
import { ConsultingEnquiryDrawer } from '../components/consulting/ConsultingEnquiryDrawer.jsx'
import { useCatalog } from '../context/CatalogContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { startPublicTrainingEnrollment } from '../lib/trainingEnrollmentFlow.js'
import { COMING_SOON_DELIVERY_MESSAGE, isComingSoonDeliveryMode } from '../components/enquiry/enquiryShared.js'

const PAGE_CSS = `
  .detail-grain {
    position: fixed;
    inset: 0;
    z-index: 40;
    pointer-events: none;
    opacity: 0.035;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
`

const MODE_UI = {
  classroom: {
    Icon: GraduationCap,
    color: 'text-[#93b4ff]',
    ring: 'ring-[#93b4ff]/35',
    bg: 'bg-[#1a38ff]/12',
    shell: 'bg-[#1a38ff]/8',
    activeShell: 'bg-[#1a38ff]/18',
    description: () =>
      'In-person delivery with certified facilitators, hands-on exercises, and direct Q&A — built for teams who learn best on site.',
  },
  elearning: {
    Icon: Monitor,
    color: 'text-emerald-300',
    ring: 'ring-emerald-400/35',
    bg: 'bg-emerald-500/10',
    shell: 'bg-emerald-500/8',
    activeShell: 'bg-emerald-500/16',
    description: () =>
      'Self-paced modules you can access from any device, with structured progress tracking at your own schedule.',
  },
  webinar: {
    Icon: Video,
    color: 'text-violet-300',
    ring: 'ring-violet-400/35',
    bg: 'bg-violet-500/10',
    shell: 'bg-violet-500/8',
    activeShell: 'bg-violet-500/16',
    description: () =>
      'Live online sessions with real-time instructor interaction and collaborative discussion from anywhere.',
  },
}

function infoRows(dm, targetAudience) {
  return [
    { Icon: Building2, label: 'Price', value: dm.price ?? 'Contact for pricing' },
    { Icon: Clock, label: 'Duration', value: dm.duration },
    { Icon: BadgeCheck, label: 'Accredited', value: dm.accredited ? 'Yes' : 'No' },
    { Icon: Star, label: 'Credits', value: dm.credits ?? 'None' },
    { Icon: BookOpen, label: 'Unit standard', value: dm.unitStandardTitle ?? 'None' },
    { Icon: Hash, label: 'Unit standard ID', value: dm.unitStandardId ?? 'None' },
    { Icon: Landmark, label: 'SAQA ID', value: dm.saqaId ?? 'None' },
    { Icon: FileText, label: 'Professional body', value: dm.professionalBody ?? 'None' },
    { Icon: HeartPulse, label: 'CPD points', value: dm.cpdPoints ?? 'None' },
    { Icon: BarChart2, label: 'NQF level', value: dm.nqfLevel ?? 'None' },
    { Icon: ShieldCheck, label: 'Prerequisites', value: dm.prerequisites ?? 'None' },
    { Icon: Laptop, label: 'HUB availability', value: dm.hubAvailability ?? 'None' },
    { Icon: UserCheck, label: 'Target groups', value: targetAudience ?? 'None' },
  ]
}

function useRevealOnScroll() {
  const ref = useRef(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const nodes = root.querySelectorAll('[data-reveal]')

    if (reduced) {
      nodes.forEach((n) => n.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [])

  return ref
}

function Eyebrow({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent/90">
      {children}
    </span>
  )
}

function BezelCard({ children, className = '' }) {
  return (
    <div className={`rounded-[2rem] bg-white/[0.04] p-1.5 ring-1 ring-white/10 ${className}`}>
      <div className="rounded-[calc(2rem-0.375rem)] bg-[#070d52]/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
        {children}
      </div>
    </div>
  )
}

function PrimaryButton({ children, onClick, disabled, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group inline-flex w-full items-center justify-between gap-3 rounded-full py-3 pl-6 pr-2 text-[13px] font-bold transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] ${
        disabled
          ? 'cursor-not-allowed bg-white/10 text-white/40'
          : 'bg-accent text-white shadow-[0_16px_48px_rgba(250,115,4,0.28)] hover:bg-accent-hover'
      } ${className}`}
    >
      <span>{children}</span>
      <span className="flex size-9 items-center justify-center rounded-full bg-black/10 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105">
        <ArrowRight size={15} />
      </span>
    </button>
  )
}

function StatTile({ Icon, label, value }) {
  return (
    <BezelCard>
      <div className="flex items-center gap-4 p-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent">
          <Icon size={18} strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/40">{label}</p>
          <p className="mt-1 text-[14px] font-semibold text-white">{value}</p>
        </div>
      </div>
    </BezelCard>
  )
}

function FloatingNav({ listPath, listLabel, ctaLabel, onRegister, disabled }) {
  return (
    <div className="sticky top-5 z-30 mx-auto mb-10 flex w-full max-w-[1420px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-[#060e67]/90 py-2 pl-2 pr-4 shadow-[0_12px_40px_rgba(6,14,103,0.55)] ring-1 ring-white/10 backdrop-blur-xl">
        <Link
          to={listPath}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-[12px] font-semibold text-white/75 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/10 hover:text-white active:scale-[0.98]"
        >
          <ArrowLeft size={14} strokeWidth={1.75} />
          <span className="hidden sm:inline">Back to catalogue</span>
          <span className="sm:hidden">Back</span>
        </Link>
        <span className="hidden h-4 w-px shrink-0 bg-white/12 md:block" aria-hidden />
        <nav className="hidden min-w-0 items-center gap-1.5 truncate text-[11px] font-medium text-white/45 md:flex">
          <Link to="/" className="shrink-0 transition hover:text-white/70">Home</Link>
          <ChevronRight size={11} className="shrink-0 opacity-40" />
          <span className="truncate text-white/65">{listLabel}</span>
        </nav>
      </div>

      <div className="hidden shrink-0 lg:block">
        <PrimaryButton onClick={onRegister} disabled={disabled}>
          {ctaLabel}
        </PrimaryButton>
      </div>
    </div>
  )
}

export function ServiceDetailPage({ type }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [comingSoonNotice, setComingSoonNotice] = useState('')
  const pageRef = useRevealOnScroll()

  const { getService } = useCatalog()
  const service = getService(type, id)
  const firstMode = service?.deliveryModes?.find((m) => !isComingSoonDeliveryMode(m.mode))?.mode
    ?? service?.deliveryModes?.[0]?.mode
    ?? null

  const [activeMode, setActiveMode] = useState(firstMode)

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setActiveMode(firstMode)
    setComingSoonNotice('')
  }, [id, type, firstMode])
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!service) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#04082e] px-6 text-white">
        <p className="text-xl text-sky">Programme not found.</p>
        <Link
          to={type === 'training' ? '/training-services' : '/consulting-services'}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-[13px] font-semibold text-accent transition hover:border-accent/40"
        >
          <ArrowLeft size={16} /> Back to catalogue
        </Link>
      </div>
    )
  }

  const lines = service.titleLines ?? [service.title]
  const isTraining = type === 'training'
  const listPath = isTraining ? '/training-services' : '/consulting-services'
  const listLabel = isTraining ? 'Training programmes' : 'Consultancy services'

  const metaPills = [
    service.duration && { Icon: Clock, label: 'Duration', value: service.duration },
    service.level && { Icon: Star, label: 'Level', value: service.level },
    service.language && { Icon: Globe2, label: 'Language', value: service.language },
    service.certificate && { Icon: Award, label: 'Certificate', value: service.certificate },
  ].filter(Boolean)

  const activeDm = service.deliveryModes?.find((m) => m.mode === activeMode)
  const activeModeUi = activeDm ? MODE_UI[activeDm.mode] ?? MODE_UI.classroom : null
  const activeModeComingSoon = isComingSoonDeliveryMode(activeMode)

  const ctaLabel = !isTraining
    ? 'Request consultancy'
    : activeModeComingSoon
      ? 'Coming soon'
      : activeMode === 'elearning'
        ? 'Sign up for e-learning'
        : activeMode === 'webinar'
          ? 'Sign up for webinar'
          : 'Register now'

  function startEnrollment(mode = activeMode) {
    if (isComingSoonDeliveryMode(mode)) {
      setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE)
      return
    }
    setComingSoonNotice('')

    if (!isTraining) {
      setDrawerOpen(true)
      return
    }

    startPublicTrainingEnrollment({
      mode,
      modes: service.deliveryModes,
      serviceId: id,
      isAuthenticated,
      navigate,
      openClassroomDrawer: () => setDrawerOpen(true),
      onComingSoon: () => setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE),
    })
  }

  return (
    <div id="service-detail-page" ref={pageRef} className="relative min-h-[100dvh] bg-[#04082e] text-white">
      <style>{PAGE_CSS}</style>
      <div className="detail-grain" aria-hidden />

      {/* Ambient mesh */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-[20%] top-[8%] h-[520px] w-[520px] rounded-full bg-[#1a38ff]/20 blur-[120px]" />
        <div className="absolute -right-[10%] top-[35%] h-[440px] w-[440px] rounded-full bg-accent/10 blur-[100px]" />
        <div className="absolute bottom-[10%] left-[30%] h-[360px] w-[360px] rounded-full bg-[#0e1e8a]/30 blur-[90px]" />
      </div>

      <FloatingNav
        listPath={listPath}
        listLabel={listLabel}
        ctaLabel={ctaLabel}
        onRegister={() => startEnrollment()}
        disabled={isTraining && activeModeComingSoon}
      />

      {/* ── Hero: editorial split ── */}
      <header className="relative overflow-hidden pb-6 pt-4 lg:pb-10">
        <div className="mx-auto grid max-w-[1420px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-10">
          <div className="lg:col-span-7" data-reveal style={{ transitionDelay: '0ms' }}>
            <Eyebrow>{isTraining ? 'Training programme' : 'Consultancy service'}</Eyebrow>

            <h1 className="mt-6 font-display text-[clamp(1.75rem,4.5vw,3.25rem)] font-bold leading-[1.05] tracking-tight text-white">
              {lines.map((line) => (
                <span key={line} className="block text-balance">{line}</span>
              ))}
            </h1>

            {service.tagline && (
              <p className="mt-6 max-w-[58ch] text-[17px] leading-relaxed text-sky/70 text-pretty">
                {service.tagline}
              </p>
            )}

            {metaPills.length > 0 && (
              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {metaPills.map(({ Icon, label, value }) => (
                  <StatTile key={label} Icon={Icon} label={label} value={value} />
                ))}
              </div>
            )}

            {isTraining && service.deliveryModes?.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                  Delivery options
                </p>
                <div className="flex flex-wrap gap-2">
                  {service.deliveryModes.map((dm) => {
                    const ui = MODE_UI[dm.mode] ?? MODE_UI.classroom
                    const { Icon } = ui
                    const comingSoon = isComingSoonDeliveryMode(dm.mode)
                    return (
                      <span
                        key={dm.mode}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold ring-1 ${
                          comingSoon
                            ? 'bg-white/[0.03] text-white/35 ring-white/8 grayscale'
                            : `${ui.shell} ${ui.color} ${ui.ring}`
                        }`}
                      >
                        <Icon size={12} strokeWidth={1.75} />
                        {dm.label}
                        {comingSoon && (
                          <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/45">
                            Soon
                          </span>
                        )}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}

            {comingSoonNotice && (
              <p className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-[13px] font-medium text-amber-100/90">
                {comingSoonNotice}
              </p>
            )}

            <div className="mt-10 lg:hidden">
              <PrimaryButton onClick={() => startEnrollment()} disabled={isTraining && activeModeComingSoon}>
                {ctaLabel}
              </PrimaryButton>
            </div>
          </div>

          <div className="relative lg:col-span-5 lg:pt-2" data-reveal style={{ transitionDelay: '120ms' }}>
            <BezelCard className="shadow-[0_32px_64px_rgba(0,0,0,0.4)]">
              <div className="overflow-hidden">
                <div className="aspect-[16/10] max-h-[200px] w-full sm:max-h-[240px] lg:max-h-[280px]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </BezelCard>

            {service.keyPoints?.length > 0 && (
              <div className="relative z-10 mt-4 lg:mt-5">
                <BezelCard>
                  <div className="p-5 sm:p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent/80">
                      {isTraining ? 'Programme highlights' : 'Key outcomes'}
                    </p>
                    <ul className="mt-4 space-y-3">
                      {service.keyPoints.slice(0, 3).map((point) => (
                        <li key={point} className="flex items-start gap-3 text-[13px] leading-relaxed text-sky/75">
                          <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                            <Check size={11} strokeWidth={2.5} />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </BezelCard>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1420px] px-4 pb-32 sm:px-6 lg:px-10">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">

          <div className="min-w-0 space-y-24 lg:col-span-8">

            {service.overview?.length > 0 && (
              <section data-reveal style={{ transitionDelay: '0ms' }} className="py-4">
                <div className="mb-6 flex items-end justify-between gap-6">
                  <div>
                    <Eyebrow>Section 01</Eyebrow>
                    <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                      {isTraining ? 'Programme overview' : 'Service overview'}
                    </h2>
                  </div>
                  <span className="hidden font-display text-[4rem] font-black leading-none text-white/[0.04] sm:block" aria-hidden>
                    01
                  </span>
                </div>
                <div className="max-w-[65ch] space-y-5 text-[16px] leading-[1.75] text-sky/70">
                  {service.overview.map((para, i) => (
                    <p key={i} className="text-pretty">{para}</p>
                  ))}
                </div>
              </section>
            )}

            {/* ── Consultancy-only sections (keep the page balanced) ── */}
            {!isTraining && (
              <>
                <section data-reveal style={{ transitionDelay: '80ms' }} className="py-4">
                  <Eyebrow>Section 02</Eyebrow>
                  <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                    How it works
                  </h2>
                  <p className="mt-3 max-w-xl text-[14px] text-sky/55">
                    A straightforward on-site engagement — with pricing agreed up front.
                  </p>
                  <ol className="mt-10 grid gap-4 sm:grid-cols-3">
                    {[
                      { n: '01', t: 'Share your requirements', d: 'Submit your organisation, site and the service you need through the enquiry form.' },
                      { n: '02', t: 'We agree a price', d: 'Our team reviews your request and contacts you to agree a negotiable price.' },
                      { n: '03', t: 'On-site delivery', d: 'A dedicated consultant carries out the work at your site.' },
                    ].map((s) => (
                      <li key={s.n}>
                        <BezelCard>
                          <div className="h-full p-5">
                            <span className="font-mono text-[13px] font-bold text-accent">{s.n}</span>
                            <p className="mt-3 font-display text-[15px] font-bold text-white">{s.t}</p>
                            <p className="mt-2 text-[13px] leading-relaxed text-sky/65">{s.d}</p>
                          </div>
                        </BezelCard>
                      </li>
                    ))}
                  </ol>
                </section>

                {service.includes?.length > 0 && (
                  <section data-reveal style={{ transitionDelay: '120ms' }} className="py-4">
                    <Eyebrow>Section 03</Eyebrow>
                    <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                      What you&apos;ll receive
                    </h2>
                    <p className="mt-3 max-w-xl text-[14px] text-sky/55">
                      Tangible deliverables handed over at the end of the engagement.
                    </p>
                    <div className="mt-10 grid gap-4 sm:grid-cols-2">
                      {service.includes.map((item, i) => (
                        <BezelCard key={i}>
                          <div className="flex items-center gap-4 p-5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                              <Check size={17} strokeWidth={2.25} />
                            </span>
                            <p className="text-[14px] font-medium text-white/85">{item}</p>
                          </div>
                        </BezelCard>
                      ))}
                    </div>
                  </section>
                )}

                {service.targetAudience && (
                  <section data-reveal style={{ transitionDelay: '160ms' }} className="py-4">
                    <Eyebrow>Section 04</Eyebrow>
                    <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                      Who this is for
                    </h2>
                    <div className="mt-8">
                      <BezelCard>
                        <div className="flex items-start gap-4 p-6">
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                            <Users size={18} strokeWidth={1.75} />
                          </span>
                          <p className="text-[15px] leading-relaxed text-sky/75">{service.targetAudience}</p>
                        </div>
                      </BezelCard>
                    </div>
                  </section>
                )}
              </>
            )}

            {isTraining && service.objectives?.length > 0 && (
              <section data-reveal style={{ transitionDelay: '80ms' }} className="py-4">
                <Eyebrow>Section 02</Eyebrow>
                <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                  What you will learn
                </h2>
                <p className="mt-3 max-w-xl text-[14px] text-sky/55">
                  Clear outcomes so you know exactly what skills and knowledge you will leave with.
                </p>

                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                  {service.objectives.map((obj, i) => (
                    <BezelCard key={i}>
                      <article className="group p-5 transition-colors duration-500 hover:bg-white/[0.02]">
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex size-10 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                            <CheckCircle2 size={17} strokeWidth={1.75} />
                          </div>
                          <span className="font-mono text-[11px] font-medium text-white/25">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <p className="text-[14px] leading-relaxed text-sky/80">{obj}</p>
                      </article>
                    </BezelCard>
                  ))}
                </div>
              </section>
            )}

            {isTraining && service.modules?.length > 0 && (
              <section data-reveal style={{ transitionDelay: '120ms' }} className="py-4">
                <Eyebrow>Section 03</Eyebrow>
                <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                  Course outline
                </h2>
                <p className="mt-3 max-w-xl text-[14px] text-sky/55">
                  A step-by-step breakdown of every module covered in this programme.
                </p>

                <ol className="mt-10 space-y-3">
                  {service.modules.map((mod, i) => (
                    <li key={i}>
                      <BezelCard>
                        <div className="flex items-center gap-4 p-4 sm:p-5">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent/12 font-mono text-[12px] font-bold text-accent">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <p className="text-[14px] font-medium leading-snug text-white/85">{mod}</p>
                        </div>
                      </BezelCard>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {isTraining && service.deliveryModes?.length > 0 && activeDm && (
              <section data-reveal style={{ transitionDelay: '160ms' }} className="py-4">
                <Eyebrow>Section 04</Eyebrow>
                <h2 className="mt-4 font-display text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-tight text-white">
                  Delivery &amp; accreditation
                </h2>
                <p className="mt-3 max-w-xl text-[14px] text-sky/55">
                  Select a delivery mode to view duration, pricing, and accreditation details.
                </p>

                <div className="mt-10 grid gap-3 sm:grid-cols-3">
                  {service.deliveryModes.map((dm) => {
                    const ui = MODE_UI[dm.mode] ?? MODE_UI.classroom
                    const { Icon } = ui
                    const isActive = dm.mode === activeMode
                    const comingSoon = isComingSoonDeliveryMode(dm.mode)
                    return (
                      <button
                        key={dm.mode}
                        type="button"
                        disabled={comingSoon}
                        onClick={() => {
                          if (comingSoon) {
                            setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE)
                            return
                          }
                          setComingSoonNotice('')
                          setActiveMode(dm.mode)
                        }}
                        className={`text-left transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] ${
                          comingSoon ? 'cursor-not-allowed opacity-45 grayscale' : ''
                        }`}
                      >
                        <BezelCard className={isActive ? `ring-1 ${ui.ring}` : ''}>
                          <div className={`p-5 ${isActive ? ui.activeShell : ''}`}>
                            <div className={`mb-3 flex size-11 items-center justify-center rounded-2xl ${ui.bg}`}>
                              <Icon size={18} strokeWidth={1.75} className={ui.color} />
                            </div>
                            <p className="text-[14px] font-bold text-white">{dm.label}</p>
                            <p className="mt-1 font-mono text-[11px] text-sky/50">{dm.duration}</p>
                            {comingSoon && (
                              <span className="mt-2 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/45">
                                Coming soon
                              </span>
                            )}
                          </div>
                        </BezelCard>
                      </button>
                    )
                  })}
                </div>

                {activeModeUi && (
                  <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-sky/60">
                    {activeModeUi.description(isTraining)}
                  </p>
                )}

                <BezelCard className="mt-8">
                  <div className="border-b border-white/8 px-6 py-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
                      Programme details — {activeDm.label}
                    </p>
                  </div>
                  <dl>
                    {infoRows(activeDm, service.targetAudience).map(({ Icon, label, value }, i) => (
                      <div
                        key={label}
                        className={`grid gap-2 border-t border-white/6 px-6 py-4 sm:grid-cols-[200px_1fr] sm:gap-6 ${
                          i % 2 === 0 ? 'bg-white/[0.015]' : ''
                        }`}
                      >
                        <dt className="flex items-center gap-2 text-[12px] font-medium text-sky/50">
                          <Icon size={13} strokeWidth={1.75} className="shrink-0 text-accent/75" />
                          {label}
                        </dt>
                        <dd className={`text-[14px] leading-relaxed ${
                          value === 'None' || value === 'Contact for pricing'
                            ? 'italic text-white/40'
                            : 'text-white/88'
                        }`}>
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </BezelCard>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28" data-reveal style={{ transitionDelay: '100ms' }}>
              <BezelCard>
                <div className="p-6">
                  <Eyebrow>{isTraining ? 'Enrolment' : 'Enquiry'}</Eyebrow>
                  <h3 className="mt-4 font-display text-[22px] font-bold leading-snug text-white">
                    {isTraining ? 'Reserve your place' : 'Start a consultancy'}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-sky/60">
                    {isTraining
                      ? 'Register delegates and move your team toward safer, compliant operations.'
                      : 'Share your requirements and we will carry out the work on-site. Pricing is negotiable.'}
                  </p>

                  {isTraining && activeDm && (
                    <div className="mt-5 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/8">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Selected mode</p>
                      <p className="mt-1 text-[15px] font-semibold text-white">{activeDm.label}</p>
                      <p className="mt-0.5 font-mono text-[12px] text-sky/55">{activeDm.duration}</p>
                    </div>
                  )}

                  {comingSoonNotice && (
                    <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2.5 text-[12px] font-medium text-amber-100/90">
                      {comingSoonNotice}
                    </p>
                  )}

                  <div className="mt-6 hidden lg:block">
                    <PrimaryButton onClick={() => startEnrollment()} disabled={isTraining && activeModeComingSoon} className="w-full justify-between">
                      {ctaLabel}
                    </PrimaryButton>
                  </div>
                </div>
              </BezelCard>

              {/* For consultancy these live in the main column (see above) to keep the page balanced. */}
              {isTraining && service.includes?.length > 0 && (
                <BezelCard>
                  <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <BookOpen size={15} strokeWidth={1.75} className="text-accent" />
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent/80">Included</p>
                    </div>
                    <ul className="space-y-3">
                      {service.includes.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-[14px] text-sky/70">
                          <Check size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-accent" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </BezelCard>
              )}

              {isTraining && service.targetAudience && (
                <BezelCard>
                  <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <Users size={15} strokeWidth={1.75} className="text-accent" />
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent/80">Who should attend</p>
                    </div>
                    <p className="text-[14px] leading-relaxed text-sky/65">{service.targetAudience}</p>
                  </div>
                </BezelCard>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#060e67]/95 p-4 backdrop-blur-xl lg:hidden">
        <PrimaryButton onClick={() => startEnrollment()} disabled={isTraining && activeModeComingSoon} className="w-full justify-between">
          {ctaLabel}
        </PrimaryButton>
      </div>

      {isTraining ? (
        <TrainingEnrollmentDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          defaultMode="classroom"
          availableModes={service.deliveryModes}
          defaultServiceId={id}
        />
      ) : (
        <ConsultingEnquiryDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          defaultMode={activeMode}
          availableModes={service.deliveryModes}
          defaultServiceId={id}
        />
      )}
    </div>
  )
}
