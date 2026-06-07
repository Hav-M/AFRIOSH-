import {
  HardHat,
  Handshake,
  GraduationCap,
  Zap,
  TrendingUp,
  Users,
  ClipboardCheck,
  Target,
  Eye,
  CheckCircle2,
} from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'
import { assets } from '../constants/figmaAssets.js'

const coreValues = [
  { icon: HardHat, label: 'Safety First', desc: 'People always come before productivity.' },
  { icon: Handshake, label: 'Integrity', desc: 'Transparent, honest relationships at every level.' },
  { icon: GraduationCap, label: 'Excellence', desc: 'High-quality outcomes in every engagement.' },
  { icon: Zap, label: 'Empowerment', desc: 'Equipping teams with real, applicable skills.' },
  { icon: TrendingUp, label: 'Continuous Improvement', desc: 'Always evolving to stay ahead of industry demands.' },
  { icon: Users, label: 'Collaboration', desc: 'Working alongside clients as true partners.' },
  { icon: ClipboardCheck, label: 'Commitment to Compliance', desc: 'Helping organizations meet and exceed regulatory standards.' },
]

const highlights = [
  { value: '50+', label: 'Projects Completed' },
  { value: '1K+', label: 'Professionals Trained' },
  { value: '10+', label: 'Partner Companies' },
]

export function AboutSection({ showBanner = true }) {
  return (
    <section id="about" className="relative w-full overflow-hidden scroll-mt-24 bg-[#060e67]">
      {showBanner && (
        <SectionBanner
          image={assets.aboutBanner}
          eyebrow="WHO WE ARE"
          title="KNOW MORE ABOUT US"
          description="Discover our story, mission, and the values that drive every decision we make."
          number="01"
        />
      )}

      <div
        className={`relative z-10 mx-auto max-w-[1420px] px-6 sm:px-10 ${
          showBanner ? 'pt-8 pb-16 sm:pt-10 sm:pb-24' : 'pb-16 pt-4 sm:pb-24'
        }`}
      >

        {/* ── YOUR SAFETY PARTNER ── */}
        <div className="relative">
          {/* Halftone dot background — sits behind images only, not over text */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-0"
            style={{
              left: 'calc(50% - 50vw)',
              width: '100vw',
              backgroundImage:
                'radial-gradient(circle, rgba(199,219,244,0.18) 2px, transparent 2px)',
              backgroundSize: '36px 36px',
              maskImage:
                'linear-gradient(to left, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 30%, transparent 55%)',
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 30%, transparent 55%)',
            }}
          />

          <div className="relative z-10 grid items-center gap-16 lg:grid-cols-2 lg:gap-20">

            {/* Left: text + stats */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <div className="h-[2px] w-8 rounded-full bg-[#fa7304]" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]">
                  African Occupational Safety
                </span>
              </div>
              <h3 className="font-['Unbounded'] text-[26px] font-semibold leading-snug text-[#ecf2ff] sm:text-[32px]">
                Your Trusted<br className="hidden sm:block" /> Safety Partner
              </h3>
              <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#c7dbf4]/80">
                <p>
                  <span className="font-semibold text-white">Afriosh</span> emerged from a
                  shared vision among experienced professionals who recognized the growing need
                  for specialized occupational safety expertise in the ever-evolving global
                  workforce. As industries face new challenges and regulatory changes, there was a
                  clear demand for a training and consulting institute that could deliver both{' '}
                  <span className="font-semibold text-white">
                    in-depth knowledge and practical solutions
                  </span>
                  .
                </p>
                <p>
                  Our team brings{' '}
                  <span className="font-semibold text-white">
                    decades of hands-on expertise
                  </span>{' '}
                  in occupational health and safety — delivering high-quality training,
                  comprehensive consulting, and tailored solutions that empower organizations to
                  exceed industry standards.
                </p>
              </div>

              {/* Mini stat pills */}
              <div className="mt-10 flex flex-wrap gap-3">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 px-5 py-3 backdrop-blur-sm"
                  >
                    <span className="font-['Unbounded'] text-[20px] font-bold text-[#fa7304]">
                      {h.value}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#c7dbf4]/55">
                      {h.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: overlapping images */}
            <div className="relative mx-auto w-full max-w-[460px]">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-6 z-10 h-28 w-32"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(199,219,244,0.6) 2px, transparent 2px)',
                  backgroundSize: '14px 14px',
                }}
              />

              <div className="mr-auto w-[78%] overflow-hidden rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <div className="aspect-square">
                  <img
                    src="/about-image-1.jpg"
                    alt="Safety training session with workers in protective gear"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>

              <div
                className="ml-auto -mt-[26%] w-[72%] overflow-hidden rounded-[20px]"
                style={{ boxShadow: '0 0 0 6px #060e67, 0 28px 60px rgba(0,0,0,0.65)' }}
              >
                <div className="aspect-square">
                  <img
                    src="/about-image-2.jpg"
                    alt="Safety professionals in full PPE on site"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>

              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-6 -left-6 z-10 h-28 w-28"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(199,219,244,0.6) 2px, transparent 2px)',
                  backgroundSize: '14px 14px',
                }}
              />
            </div>
          </div>
        </div>

        {/* ── BENTO GRID: Mission / Vision / Core Values ── */}
        <div className="mt-28 space-y-5">

          {/* Row 1: Mission (2/3) + Vision (1/3) */}
          <div className="grid gap-5 lg:grid-cols-3">

            {/* Mission */}
            <div
              className="relative overflow-hidden rounded-3xl lg:col-span-2"
              style={{
                background:
                  'radial-gradient(ellipse at 0% 100%, #0e1e8a 0%, #060e67 50%, #02041e 100%)',
              }}
            >
              {/* Watermark */}
              <span
                aria-hidden
                className="pointer-events-none absolute right-8 top-4 select-none font-['Unbounded'] text-[130px] font-black leading-none"
                style={{ color: 'rgba(255,255,255,0.04)' }}
              >
                01
              </span>

              {/* Orange left accent bar */}
              <div className="absolute bottom-8 left-0 top-8 w-1 rounded-r-full bg-gradient-to-b from-[#fa7304] via-[#fa7304]/50 to-transparent" />

              {/* Subtle corner glow */}
              <div className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full bg-[#fa7304]/6 blur-3xl" />

              <div className="relative p-8 sm:p-10">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fa7304]/15 text-[#fa7304]">
                    <Target size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]/80">
                    Our Mission
                  </span>
                </div>

                <h3 className="font-['Unbounded'] text-[22px] font-bold leading-tight text-white sm:text-[26px]">
                  Empowering Safe<br />Workplaces Globally
                </h3>

                <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-[#c7dbf4]/70">
                  To provide expert training and consulting services that promote occupational
                  health and safety standards. We are dedicated to empowering organizations to
                  protect their workforce, reduce risks, and cultivate a culture of safety that
                  results in sustainable operational success.
                </p>

                <div className="mt-8 flex flex-wrap gap-2.5">
                  {['Expert Training', 'Risk Reduction', 'Compliance', 'Safety Culture'].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#fa7304]/20 bg-[#fa7304]/8 px-3.5 py-1.5 text-[11px] font-semibold text-[#fa7304]/80"
                      >
                        {tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* Vision */}
            <div
              className="relative overflow-hidden rounded-3xl"
              style={{
                background:
                  'linear-gradient(145deg, #fa7304 0%, #d45f00 55%, #b34e00 100%)',
              }}
            >
              {/* Decorative circles */}
              <div className="pointer-events-none absolute -right-12 -top-12 size-52 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 size-40 rounded-full bg-black/10" />

              {/* Watermark */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-4 right-6 select-none font-['Unbounded'] text-[110px] font-black leading-none"
                style={{ color: 'rgba(255,255,255,0.07)' }}
              >
                02
              </span>

              <div className="relative p-8 sm:p-10">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Eye size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70">
                    Our Vision
                  </span>
                </div>

                <h3 className="font-['Unbounded'] text-[22px] font-bold leading-tight text-white sm:text-[24px]">
                  A World Where Every Workplace Is Safe
                </h3>

                <p className="mt-5 text-[14px] leading-relaxed text-white/70">
                  To create a world where every workplace is safe, healthy, and conducive to
                  the well-being of all employees — from factory floors to corporate offices.
                </p>

                <div className="mt-8 flex items-center gap-2.5 text-[12px] font-bold text-white/60">
                  <span className="size-2 animate-pulse rounded-full bg-white/60" />
                  Zero harm for every worker, everywhere.
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Core Values */}
          <div className="overflow-hidden rounded-3xl border border-white/6 bg-white/[0.03] p-8 sm:p-10 backdrop-blur-sm">

            <div className="mb-8 flex items-start justify-between gap-6">
              <div>
                <div className="mb-2.5 flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fa7304]/15 text-[#fa7304]">
                    <CheckCircle2 size={16} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]/80">
                    Core Values
                  </span>
                </div>
                <h3 className="font-['Unbounded'] text-[18px] font-bold text-white sm:text-[20px]">
                  What We Stand For
                </h3>
              </div>
              <span
                aria-hidden
                className="hidden shrink-0 select-none font-['Unbounded'] text-[72px] font-black leading-none xl:block"
                style={{ color: 'rgba(255,255,255,0.04)' }}
              >
                03
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {coreValues.map(({ icon: Icon, label, desc }) => (
                <div
                  key={label}
                  className="group flex items-start gap-3.5 rounded-2xl border border-white/6 bg-white/[0.04] p-4 transition-all duration-300 hover:border-[#fa7304]/30 hover:bg-[#fa7304]/5"
                >
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#fa7304]/12 text-[#fa7304] transition-colors group-hover:bg-[#fa7304]/22">
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold leading-tight text-white">{label}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#c7dbf4]/45">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
