import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  Monitor,
  Star,
  Users,
  Video,
  BookOpen,
  BadgeCheck,
  Building2,
  FileText,
  Hash,
  Landmark,
  HeartPulse,
  BarChart2,
  ShieldCheck,
  Laptop,
  UserCheck,
} from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'
import { ConsultingEnquiryDrawer } from '../components/consulting/ConsultingEnquiryDrawer.jsx'
import { getService } from '../constants/serviceCatalog.js'

// ── Delivery mode display config ──────────────────────────────────────────────
const MODE_UI = {
  classroom: {
    Icon: GraduationCap,
    color: 'text-[#93b4ff]',
    bg: 'bg-[#1a3bcc]/20',
    border: 'border-[#1a3bcc]/30',
    activeBg: 'bg-[#1a3bcc]/30',
    activeBorder: 'border-[#93b4ff]/50',
    description: (isTraining) =>
      `This ${isTraining ? 'course' : 'service'} is delivered in-person at your facility or a designated venue, with hands-on instruction from certified facilitators.`,
  },
  elearning: {
    Icon: Monitor,
    color: 'text-emerald-300',
    bg: 'bg-emerald-900/20',
    border: 'border-emerald-700/30',
    activeBg: 'bg-emerald-900/30',
    activeBorder: 'border-emerald-400/50',
    description: (isTraining) =>
      `This ${isTraining ? 'course' : 'service'} is available as self-paced online learning, accessible from any device at any time.`,
  },
  webinar: {
    Icon: Video,
    color: 'text-violet-300',
    bg: 'bg-violet-900/20',
    border: 'border-violet-700/30',
    activeBg: 'bg-violet-900/30',
    activeBorder: 'border-violet-400/50',
    description: (isTraining) =>
      `This ${isTraining ? 'course' : 'service'} is delivered live online via video conference, with real-time interaction with the instructor.`,
  },
}

// ── Course info table rows ────────────────────────────────────────────────────
function infoRows(dm, targetAudience) {
  return [
    { Icon: Building2,  label: `${dm.label} Price`,          value: dm.price ?? 'Contact for pricing' },
    { Icon: Clock,      label: `${dm.label} Duration`,        value: dm.duration },
    { Icon: BadgeCheck, label: 'Accredited',                  value: dm.accredited ? 'Yes' : 'No' },
    { Icon: Star,       label: 'Credits',                     value: dm.credits ?? 'None' },
    { Icon: BookOpen,   label: 'Unit Standard Title',         value: dm.unitStandardTitle ?? 'None' },
    { Icon: Hash,       label: 'Unit Standard ID',            value: dm.unitStandardId ?? 'None' },
    { Icon: Landmark,   label: 'SAQA ID',                     value: dm.saqaId ?? 'None' },
    { Icon: FileText,   label: 'Professional Body',           value: dm.professionalBody ?? 'None' },
    { Icon: HeartPulse, label: 'CPD Points',                  value: dm.cpdPoints ?? 'None' },
    { Icon: BarChart2,  label: 'NQF Level',                   value: dm.nqfLevel ?? 'None' },
    { Icon: ShieldCheck,label: 'Prerequisites',               value: dm.prerequisites ?? 'None' },
    { Icon: Laptop,     label: 'HUB Availability',            value: dm.hubAvailability ?? 'None' },
    { Icon: UserCheck,  label: 'Target Groups',               value: targetAudience ?? 'None' },
  ]
}

export function ServiceDetailPage({ type }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const service = getService(type, id)

  const firstMode = service?.deliveryModes?.[0]?.mode ?? null
  const [activeMode, setActiveMode] = useState(firstMode)

  // Reset active tab when navigating between detail pages
  useEffect(() => {
    setActiveMode(service?.deliveryModes?.[0]?.mode ?? null)
  }, [id, type]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!service) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060e67] text-white">
        <Navbar variant="overlay" />
        <p className="mt-32 text-xl text-[#c7dbf4]">Service not found.</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-6 flex items-center gap-2 text-[#fa7304] hover:underline"
        >
          <ArrowLeft size={16} /> Go back
        </button>
      </div>
    )
  }

  const lines = service.titleLines ?? [service.title]
  const isTraining = type === 'training'

  const metaPills = [
    service.duration   && { Icon: Clock,   label: 'Duration',    value: service.duration },
    service.level      && { Icon: Star,    label: 'Level',       value: service.level },
    service.language   && { Icon: Globe2,  label: 'Language',    value: service.language },
    service.certificate && { Icon: Award,  label: 'Certificate', value: service.certificate },
  ].filter(Boolean)

  const activeDm = service.deliveryModes?.find((m) => m.mode === activeMode)
  const activeModeUi = activeDm ? MODE_UI[activeDm.mode] ?? MODE_UI.classroom : null

  const ctaLabel = isTraining
    ? activeMode === 'elearning' ? 'SIGN UP FOR E-LEARNING'
    : activeMode === 'webinar'   ? 'SIGN UP FOR WEBINAR'
    : 'REGISTER NOW'
    : activeMode === 'webinar'   ? 'REQUEST WEBINAR CONSULTATION'
    : 'REQUEST CONSULTATION'

  return (
    <div className="min-h-screen bg-[#060e67]">

      {/* ── Hero ── */}
      <div className="relative min-h-[60vh] w-full overflow-hidden">
        <img src={service.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(165deg, rgba(6,14,103,0.97) 0%, rgba(6,14,103,0.88) 45%, rgba(2,4,30,0.75) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[50%]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1.5px, transparent 1.5px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
            WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
          }}
        />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-[#060e67]" />

        <Navbar variant="overlay" onGetCertified={() => setDrawerOpen(true)} />

        <div className="relative z-10 mx-auto max-w-[1420px] px-6 pb-16 pt-32 sm:px-10 sm:pt-36">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[12px] font-bold text-white/70 backdrop-blur-sm transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft size={14} /> Back
          </button>

          <div className="mb-4 flex items-center gap-3">
            <div className="h-[2px] w-6 rounded-full bg-[#fa7304]" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]">
              {isTraining ? 'Training Programme' : 'Consulting Service'}
            </span>
          </div>

          <h1 className="max-w-3xl font-['Unbounded'] text-[28px] font-bold leading-tight text-white sm:text-[38px]">
            {lines.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </h1>

          {service.tagline && (
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-[#c7dbf4]/75">
              {service.tagline}
            </p>
          )}

          {/* Meta pills */}
          {metaPills.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {metaPills.map(({ Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2 backdrop-blur-sm"
                >
                  <Icon size={13} className="text-[#fa7304]" />
                  <span className="text-[11px] font-semibold text-white/50">{label}:</span>
                  <span className="text-[12px] font-bold text-white">{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Delivery mode badges row */}
          {service.deliveryModes?.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/30">
                Delivery
              </span>
              {service.deliveryModes.map((dm) => {
                const ui = MODE_UI[dm.mode] ?? MODE_UI.classroom
                const { Icon } = ui
                return (
                  <span
                    key={dm.mode}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${ui.bg} ${ui.color} ${ui.border}`}
                  >
                    <Icon size={10} />
                    {dm.label}
                  </span>
                )
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="group mt-10 inline-flex h-[54px] items-center gap-3 rounded-[28px] bg-[#fa7304] pl-7 pr-5 text-[14px] font-bold text-white shadow-[0_8px_28px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600] hover:shadow-[0_10px_32px_rgba(250,115,4,0.45)]"
          >
            {ctaLabel}
            <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-[1420px] px-6 pb-24 sm:px-10">

        {/* Overview + What's included */}
        {service.overview?.length > 0 && (
          <div className="mt-16 grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SectionLabel>Overview</SectionLabel>
              <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-[#c7dbf4]/75">
                {service.overview.map((para, i) => <p key={i}>{para}</p>)}
              </div>
            </div>

            {service.includes?.length > 0 && (
              <div className="rounded-3xl border border-white/8 bg-white/[0.04] p-6">
                <p className="mb-5 text-[10px] font-black uppercase tracking-[0.28em] text-[#fa7304]/80">
                  What's Included
                </p>
                <ul className="space-y-3">
                  {service.includes.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[13px] text-[#c7dbf4]/70">
                      <Check size={14} className="mt-0.5 shrink-0 text-[#fa7304]" />
                      {item}
                    </li>
                  ))}
                </ul>
                {service.targetAudience && (
                  <div className="mt-8 border-t border-white/8 pt-6">
                    <div className="mb-3 flex items-center gap-2">
                      <Users size={13} className="text-[#fa7304]" />
                      <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#fa7304]/80">
                        Who Should Attend
                      </p>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#c7dbf4]/65">
                      {service.targetAudience}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Learning Objectives */}
        {service.objectives?.length > 0 && (
          <div className="mt-16">
            <SectionLabel>What You'll Learn</SectionLabel>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.objectives.map((obj, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-2xl border border-white/6 bg-white/[0.04] p-5"
                >
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[#fa7304]/15 text-[#fa7304]">
                    <CheckCircle2 size={14} />
                  </div>
                  <p className="text-[14px] leading-snug text-[#c7dbf4]/80">{obj}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Course Outline / Programme Modules */}
        {service.modules?.length > 0 && (
          <div className="mt-16">
            <SectionLabel>
              {isTraining ? 'Course Outline' : 'Service Scope'}
            </SectionLabel>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {service.modules.map((mod, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-2xl border border-white/6 bg-white/[0.03] px-5 py-4"
                >
                  <span className="font-['Unbounded'] text-[13px] font-bold text-[#fa7304]/50">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] font-medium text-[#c7dbf4]/75">{mod}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Course Information (tabbed by delivery mode) ── */}
        {service.deliveryModes?.length > 0 && activeDm && (
          <div className="mt-16">
            <SectionLabel>Course Information</SectionLabel>

            <div className="mt-6 overflow-hidden rounded-3xl border border-white/8 bg-white/[0.03]">

              {/* Tab bar */}
              <div className="flex border-b border-white/8">
                {service.deliveryModes.map((dm) => {
                  const ui = MODE_UI[dm.mode] ?? MODE_UI.classroom
                  const { Icon } = ui
                  const isActive = dm.mode === activeMode
                  return (
                    <button
                      key={dm.mode}
                      type="button"
                      onClick={() => setActiveMode(dm.mode)}
                      className={`relative flex flex-1 items-center justify-center gap-2 px-4 py-4 text-[13px] font-bold transition-all sm:px-6 ${
                        isActive
                          ? `${ui.color} ${ui.activeBg}`
                          : 'text-white/35 hover:bg-white/[0.04] hover:text-white/60'
                      }`}
                    >
                      <Icon size={14} />
                      <span className="hidden sm:inline">{dm.label}</span>
                      {/* Active underline */}
                      {isActive && (
                        <span
                          className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${ui.activeBorder} bg-current`}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Tab content */}
              <div className="p-6 sm:p-8">
                {/* Mode description */}
                <p className="mb-8 max-w-2xl text-[14px] leading-relaxed text-[#c7dbf4]/60">
                  {activeModeUi?.description(isTraining)}
                </p>

                {/* Info table */}
                <div className="overflow-hidden rounded-2xl border border-white/6">
                  {infoRows(activeDm, service.targetAudience).map(({ Icon, label, value }, i) => (
                    <div
                      key={label}
                      className={`flex items-start gap-4 px-5 py-3.5 ${
                        i % 2 === 0 ? 'bg-white/[0.025]' : 'bg-transparent'
                      }`}
                    >
                      {/* Icon + label */}
                      <div className="flex w-[210px] shrink-0 items-center gap-2.5">
                        <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#fa7304]/12 text-[#fa7304]">
                          <Icon size={11} />
                        </div>
                        <span className="text-[12px] font-semibold text-[#c7dbf4]/50">{label}</span>
                      </div>
                      {/* Value */}
                      <span className={`text-[13px] leading-relaxed ${
                        value === 'None' || value === 'Contact for pricing'
                          ? 'text-white/35 italic'
                          : 'text-white/80'
                      }`}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div
          className="relative mt-20 overflow-hidden rounded-3xl p-10 text-center sm:p-14"
          style={{
            background:
              'radial-gradient(ellipse at 50% 120%, rgba(250,115,4,0.15) 0%, transparent 70%), radial-gradient(ellipse at 0% 0%, rgba(26,56,255,0.12) 0%, transparent 60%), linear-gradient(135deg, #081284 0%, #060e67 50%, #02041e 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative z-10">
            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]/80">
              Ready to get started?
            </p>
            <h3 className="font-['Unbounded'] text-[22px] font-bold text-white sm:text-[26px]">
              Secure Your Place Today
            </h3>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-[#c7dbf4]/60">
              Register now and take the next step in building a safer, stronger workplace.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="group inline-flex h-[54px] items-center gap-3 rounded-[28px] bg-[#fa7304] pl-7 pr-5 text-[14px] font-bold text-white shadow-[0_8px_28px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600]"
              >
                {ctaLabel}
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex h-[54px] items-center gap-3 rounded-[28px] border border-white/20 px-7 text-[14px] font-bold text-white/70 transition hover:border-white/40 hover:text-white"
              >
                <ArrowLeft size={16} /> Back
              </button>
            </div>
          </div>
        </div>

      </div>

      <Footer />

      {isTraining ? (
        <TrainingEnrollmentDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          defaultMode={activeMode}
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

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-[2px] w-6 rounded-full bg-[#fa7304]" />
      <h2 className="font-['Unbounded'] text-[15px] font-bold uppercase tracking-[0.12em] text-white">
        {children}
      </h2>
      <div className="h-px flex-1 bg-white/8" />
    </div>
  )
}
