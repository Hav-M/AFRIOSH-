import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  Star,
  Users,
} from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'
import { getService } from '../constants/serviceCatalog.js'

export function ServiceDetailPage({ type }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const service = getService(type, id)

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

  const meta = [
    service.duration && { icon: Clock, label: 'Duration', value: service.duration },
    service.format && { icon: Layers, label: 'Format', value: service.format },
    service.level && { icon: Star, label: 'Level', value: service.level },
    service.language && { icon: Globe2, label: 'Language', value: service.language },
    service.certificate && { icon: Award, label: 'Certificate', value: service.certificate },
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#060e67]">
      {/* ── Hero ── */}
      <div className="relative min-h-[60vh] w-full overflow-hidden">
        {/* Background image */}
        <img
          src={service.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Dark overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(165deg, rgba(6,14,103,0.97) 0%, rgba(6,14,103,0.88) 45%, rgba(2,4,30,0.75) 100%)',
          }}
        />

        {/* Dot grid */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[50%]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1.5px, transparent 1.5px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
            WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 80%)',
          }}
        />

        {/* Bottom fade into content */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-transparent to-[#060e67]" />

        <Navbar variant="overlay" onGetCertified={() => setDrawerOpen(true)} />

        <div className="relative z-10 mx-auto max-w-[1420px] px-6 pb-16 pt-32 sm:px-10 sm:pt-36">

          {/* Back button */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-[12px] font-bold text-white/70 backdrop-blur-sm transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back
          </button>

          {/* Type pill */}
          <div className="mb-4 flex items-center gap-3">
            <div className="h-[2px] w-6 rounded-full bg-[#fa7304]" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]">
              {type === 'training' ? 'Training Programme' : 'Consulting Service'}
            </span>
          </div>

          {/* Title */}
          <h1 className="max-w-3xl font-['Unbounded'] text-[28px] font-bold leading-tight text-white sm:text-[38px]">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>

          {/* Tagline */}
          {service.tagline && (
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-[#c7dbf4]/75">
              {service.tagline}
            </p>
          )}

          {/* Meta pills row */}
          {meta.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {meta.map(({ icon: Icon, label, value }) => (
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

          {/* Hero CTA */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="group mt-10 inline-flex h-[54px] items-center gap-3 rounded-[28px] bg-[#fa7304] pl-7 pr-5 text-[14px] font-bold text-white shadow-[0_8px_28px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600] hover:shadow-[0_10px_32px_rgba(250,115,4,0.45)]"
          >
            REGISTER NOW
            <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-[1420px] px-6 pb-24 sm:px-10">

        {/* Overview */}
        {service.overview?.length > 0 && (
          <div className="mt-16 grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SectionLabel>Overview</SectionLabel>
              <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-[#c7dbf4]/75">
                {service.overview.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {/* What's Included sidebar */}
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

        {/* Programme / Modules */}
        {service.modules?.length > 0 && (
          <div className="mt-16">
            <SectionLabel>
              {type === 'training' ? 'Programme Outline' : 'Service Scope'}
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

        {/* Bottom CTA */}
        <div className="relative mt-20 overflow-hidden rounded-3xl p-10 text-center sm:p-14"
          style={{
            background: 'radial-gradient(ellipse at 50% 120%, rgba(250,115,4,0.15) 0%, transparent 70%), radial-gradient(ellipse at 0% 0%, rgba(26,56,255,0.12) 0%, transparent 60%), linear-gradient(135deg, #081284 0%, #060e67 50%, #02041e 100%)',
          }}
        >
          {/* Dot grid decoration */}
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
                REGISTER NOW
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex h-[54px] items-center gap-3 rounded-[28px] border border-white/20 px-7 text-[14px] font-bold text-white/70 transition hover:border-white/40 hover:text-white"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            </div>
          </div>
        </div>

      </div>

      <Footer />

      <TrainingEnrollmentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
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
