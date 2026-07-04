import { Link } from 'react-router-dom'
import {
  ArrowRight, Target, Eye,
  HardHat, Handshake, GraduationCap, Zap, TrendingUp, Users, ClipboardCheck,
} from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { AboutPageHero } from '../components/about/AboutPageHero.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'
// import { TeamSection } from '../components/TeamSection.jsx'

// ── Data ──────────────────────────────────────────────────────────────────────

const stats = [
  { value: '50+',  label: 'Projects Completed'       },
  { value: '1K+',  label: 'Professionals Trained'     },
  { value: '10+',  label: 'Partner Organisations'     },
  { value: '6+',   label: 'Years of Experience'       },
]

const milestones = [
  {
    year: '2019',
    title: 'Afriosh Founded',
    body: 'Established in Addis Ababa by a group of certified OHS practitioners who recognized the critical gap between international safety standards and the realities faced by African workplaces.',
  },
  {
    year: '2020',
    title: 'First Training Cohort',
    body: 'Delivered foundational occupational health and safety programmes to our first cohort of professionals, spanning hazard identification, fire safety, and emergency response.',
  },
  {
    year: '2021',
    title: 'NEBOSH-Aligned Curriculum',
    body: 'Aligned our full training catalogue to internationally recognised NEBOSH standards, ensuring every graduate holds qualifications respected across global industries.',
  },
  {
    year: '2022',
    title: 'Consultancy Division Launched',
    body: 'Expanded beyond training to offer specialist consultancy services — HAZOP studies, compliance audits, fire risk assessments, and OH&S management system implementations.',
  },
  {
    year: '2023',
    title: '1,000 Professionals Milestone',
    body: 'Reached the landmark of training over 1,000 occupational health and safety professionals, spanning construction, manufacturing, healthcare, and public sector organisations.',
  },
  {
    year: '2024',
    title: 'Pan-African Expansion',
    body: 'Extended service delivery across multiple African countries, establishing partnerships with regional employers and safety bodies committed to raising continental safety standards.',
  },
]

const values = [
  { icon: HardHat,       label: 'Safety First',                desc: 'People always come before productivity. Every decision we make starts with that principle.' },
  { icon: Handshake,     label: 'Integrity',                   desc: 'Transparent, honest relationships with every client, partner, and learner — no exceptions.' },
  { icon: GraduationCap, label: 'Excellence',                  desc: 'We hold ourselves to the highest standard in every training delivered and every report issued.' },
  { icon: Zap,           label: 'Empowerment',                 desc: 'We equip teams with practical, immediately applicable skills — not theory that stays in a binder.' },
  { icon: TrendingUp,    label: 'Continuous Improvement',      desc: 'We evolve our programmes and practices to stay ahead of industry demands and regulatory change.' },
  { icon: Users,         label: 'Collaboration',               desc: 'We work alongside clients as embedded partners, not external vendors parachuting in briefly.' },
  { icon: ClipboardCheck,'label': 'Commitment to Compliance', desc: 'We help organisations meet and exceed regulatory requirements — and understand why they matter.' },
]

const quickLinks = [
  { label: 'Training Services',   to: '/training-services'   },
  { label: 'Consultancy Services', to: '/consulting-services' },
  { label: 'Networking',          to: '/networking'          },
  { label: 'Contact Us',          to: '/contact'             },
]

// ── Sections ──────────────────────────────────────────────────────────────────

function WhoWeAre() {
  return (
    <section className="mx-auto max-w-[1420px] px-6 py-10 sm:px-10 sm:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

        {/* Left: text */}
        <div>
          <Reveal direction="left">
          <div className="mb-5 flex items-center gap-3">
            <div className="h-[2px] w-8 rounded-full bg-accent" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">
              Our Story
            </span>
          </div>

          <h2 className="font-display text-[26px] font-bold leading-snug text-white sm:text-[32px]">
            Born From the<br className="hidden sm:block" /> Field, Built for Africa
          </h2>
          </Reveal>

          <Reveal direction="left" delay={120}>
          <div className="mt-7 space-y-5 text-[15px] leading-relaxed text-sky/75">
            <p>
              <span className="font-semibold text-white">Afriosh</span> was founded by safety
              practitioners who spent years on job sites, in mines, and inside facilities across
              Africa — watching preventable incidents happen because organisations lacked the
              right knowledge, systems, or culture.
            </p>
            <p>
              We built Afriosh to close that gap. Not with imported generic curricula, but with
              programmes shaped by African realities: local regulations, multilingual workforces,
              sector-specific hazards, and the operational constraints real organisations face.
            </p>
            <p>
              Today we serve organisations across construction, manufacturing, healthcare,
              and energy — providing training that sticks, consultancy that delivers measurable
              results, and a professional network that connects talent with opportunity.
            </p>
          </div>
          </Reveal>

          {/* Stats row */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={Math.min(i * 60, 360)}>
              <div
                className="rounded-2xl border border-white/8 p-4 text-center"
                style={{ background: 'rgba(255,255,255,0.04)' }}
              >
                <p className="font-display text-[22px] font-bold text-accent">{s.value}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-white/65">{s.label}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Right: overlapping images */}
        <Reveal direction="right" delay={120} className="relative mx-auto w-full max-w-[460px]">
          {/* Dot accent — top right */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-6 -top-6 z-10 h-28 w-28"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(199,219,244,0.55) 2px, transparent 2px)',
              backgroundSize: '14px 14px',
            }}
          />

          {/* Primary image */}
          <div className="mr-auto w-[78%] overflow-hidden rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <img
              src="/about-image-1.jpg"
              alt="Afriosh safety training session"
              className="aspect-square w-full object-cover object-center"
            />
          </div>

          {/* Secondary image — overlapping */}
          <div
            className="ml-auto -mt-[26%] w-[72%] overflow-hidden rounded-[20px]"
            style={{ boxShadow: '0 0 0 6px #060e67, 0 28px 60px rgba(0,0,0,0.65)' }}
          >
            <img
              src="/about-image-2.jpg"
              alt="Afriosh team in the field"
              className="aspect-square w-full object-cover object-top"
            />
          </div>

          {/* Dot accent — bottom left */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-6 -left-6 z-10 h-28 w-28"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(199,219,244,0.55) 2px, transparent 2px)',
              backgroundSize: '14px 14px',
            }}
          />
        </Reveal>
      </div>
    </section>
  )
}

function OurJourney() {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #060e67 0%, #07117a 50%, #060e67 100%)',
      }}
    >
      {/* Subtle dot grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(199,219,244,0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative mx-auto max-w-[1420px] px-6 py-10 sm:px-10 sm:py-16">
        <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_800px_minmax(0,1fr)] xl:items-start xl:gap-10">

          {/* ── Left decorative col (xl only) ── */}
          <div className="hidden xl:flex xl:flex-col xl:items-end xl:pt-[72px]">
            <div className="flex flex-col items-center gap-4">
              <div className="h-14 w-px bg-gradient-to-b from-transparent to-accent/50" />
              <span
                className="font-display text-[10px] font-black uppercase tracking-[0.35em] text-white/55"
                style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}
              >
                Since 2019
              </span>
              <div className="h-14 w-px bg-gradient-to-b from-accent/50 to-transparent" />
              <div
                className="mt-1 rounded-2xl border border-white/8 px-5 py-4 text-center"
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <p className="font-display text-[28px] font-bold text-accent">6</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">Milestones</p>
              </div>
              <div className="h-10 w-px bg-gradient-to-b from-accent/25 to-transparent" />
            </div>
          </div>

          {/* ── Center: header + timeline ── */}
          <div>
            <Reveal className="mb-10 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/55">Our Journey</span>
              </div>
              <h2 className="font-display text-[24px] font-bold text-white sm:text-[30px]">
                How We Got Here
              </h2>
              <p className="mx-auto mt-4 max-w-[520px] text-[14px] leading-relaxed text-white/45">
                From a founding vision in Addis Ababa to a pan-African safety institution — every milestone has been driven by one goal: fewer injuries, safer workplaces.
              </p>
            </Reveal>

            <div className="relative mx-auto max-w-[800px]">
              <div className="absolute left-[19px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-accent via-accent/40 to-transparent sm:left-[23px]" />
              <div className="space-y-10">
                {milestones.map((m, i) => (
                  <Reveal key={m.year} delay={Math.min(i * 60, 360)}>
                  <div className="relative flex gap-8 sm:gap-10">
                    <div className="relative flex-shrink-0">
                      <div
                        className="relative z-10 flex size-10 items-center justify-center rounded-full border-2 border-accent sm:size-12"
                        style={{ background: '#060e67', boxShadow: '0 0 0 4px rgba(250,115,4,0.15)' }}
                      >
                        <span className="font-display text-[9px] font-black text-accent sm:text-[10px]">
                          {m.year}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`flex-1 rounded-2xl border p-5 sm:p-6 transition-all duration-300 hover:border-white/15 ${
                        i === milestones.length - 1 ? 'border-accent/30' : 'border-white/8'
                      }`}
                      style={{
                        background: i === milestones.length - 1
                          ? 'rgba(250,115,4,0.06)'
                          : 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-[14px] font-bold text-white sm:text-[15px]">
                          {m.title}
                        </h3>
                        {i === milestones.length - 1 && (
                          <span className="shrink-0 rounded-full bg-accent/20 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-accent">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-white/50">{m.body}</p>
                    </div>
                  </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right decorative col (xl only) ── */}
          <div className="hidden xl:flex xl:flex-col xl:items-start xl:pt-[72px]">
            <div
              className="rounded-2xl border border-white/8 p-6"
              style={{ background: 'rgba(255,255,255,0.03)', minWidth: '168px' }}
            >
              <p className="font-display text-[22px] font-bold leading-tight text-white">
                2019<br /><span className="text-accent">—</span><br />2024
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                Years of Impact
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { color: 'bg-accent',      label: '1,000+ Trained'    },
                  { color: 'bg-info',      label: 'Pan-African Reach' },
                  { color: 'bg-accent/50',   label: 'NEBOSH-Aligned'    },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className={`size-1.5 shrink-0 rounded-full ${color}`} />
                    <span className="text-[12px] font-semibold text-white/50">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="ml-3 mt-4 h-12 w-px bg-gradient-to-b from-accent/30 to-transparent" />
          </div>

        </div>
      </div>
    </section>
  )
}

function MissionVision() {
  return (
    <section className="mx-auto max-w-[1420px] px-6 pt-10 pb-4 sm:px-10 sm:pt-16 sm:pb-6">
      <Reveal className="mb-8 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <span className="h-1.5 w-1.5 rounded-full bg-info" />
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/55">Purpose & Direction</span>
        </div>
        <h2 className="font-display text-[24px] font-bold text-white sm:text-[30px]">
          What Drives Us
        </h2>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Mission */}
        <Reveal direction="left">
        <div
          className="relative overflow-hidden rounded-3xl border border-white/8 p-8 sm:p-10"
          style={{ background: 'linear-gradient(145deg, rgba(250,115,4,0.08) 0%, rgba(6,14,103,0.6) 60%)' }}
        >
          {/* Watermark */}
          <span aria-hidden className="pointer-events-none absolute right-6 bottom-4 select-none font-display text-[120px] font-black leading-none" style={{ color: 'rgba(250,115,4,0.06)' }}>M</span>

          {/* Top accent */}
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-accent via-accent/50 to-transparent" />

          <div className="relative">
            <div className="mb-6 flex size-11 items-center justify-center rounded-2xl" style={{ background: 'rgba(250,115,4,0.15)' }}>
              <Target size={20} className="text-accent" />
            </div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-accent/70">Our Mission</p>
            <h3 className="font-display text-[20px] font-bold leading-snug text-white sm:text-[24px]">
              Empowering Safe<br />Workplaces Globally
            </h3>
            <p className="mt-5 text-[14px] leading-relaxed text-sky/65">
              To provide expert training and consultancy services that promote occupational
              health and safety standards. We are dedicated to empowering organizations to
              protect their workforce, reduce risks, and cultivate a culture of safety that
              results in sustainable operational success.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {['Expert Training', 'Risk Reduction', 'Compliance', 'Safety Culture'].map((tag) => (
                <span key={tag} className="rounded-full border border-accent/25 bg-accent/8 px-3.5 py-1.5 text-[11px] font-semibold text-accent/75">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        </Reveal>

        {/* Vision */}
        <Reveal direction="right" delay={100}>
        <div
          className="relative overflow-hidden rounded-3xl border border-white/8 p-8 sm:p-10"
          style={{ background: 'linear-gradient(145deg, rgba(96,165,250,0.1) 0%, rgba(6,14,103,0.6) 60%)' }}
        >
          {/* Watermark */}
          <span aria-hidden className="pointer-events-none absolute right-6 bottom-4 select-none font-display text-[120px] font-black leading-none" style={{ color: 'rgba(96,165,250,0.06)' }}>V</span>

          {/* Top accent */}
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-info via-info/50 to-transparent" />

          <div className="relative">
            <div className="mb-6 flex size-11 items-center justify-center rounded-2xl" style={{ background: 'rgba(96,165,250,0.15)' }}>
              <Eye size={20} className="text-info" />
            </div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-info/70">Our Vision</p>
            <h3 className="font-display text-[20px] font-bold leading-snug text-white sm:text-[24px]">
              A World Where Every<br />Workplace Is Safe
            </h3>
            <p className="mt-5 text-[14px] leading-relaxed text-sky/65">
              To create a world where every workplace — from factory floors to construction sites,
              from hospitals to corporate offices — is safe, healthy, and fully conducive to the
              long-term wellbeing of every employee.
            </p>
            <div className="mt-8 flex items-center gap-2.5">
              <span className="size-2 animate-pulse rounded-full bg-info/70" />
              <p className="text-[12px] font-semibold text-white/45">Zero harm for every worker, everywhere.</p>
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  )
}

function CoreValues() {
  return (
    <section
      className="relative w-full"
      style={{ background: 'linear-gradient(180deg, #060e67 0%, #040a52 100%)' }}
    >
      <div className="mx-auto max-w-[1420px] px-6 py-10 sm:px-10 sm:py-16">
        {/* Header */}
        <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-[10px] font-black uppercase tracking-[0.22em] text-white/55">Core Values</span>
            </div>
            <h2 className="font-display text-[24px] font-bold text-white sm:text-[30px]">
              What We Stand For
            </h2>
          </div>
          <p className="max-w-[340px] text-[13px] leading-relaxed text-white/65">
            Seven principles that guide every training session, every consultancy engagement, and every relationship we build.
          </p>
        </Reveal>

        {/* Values grid — 2-col with number + content */}
        <div className="grid gap-px overflow-hidden rounded-3xl border border-white/8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" style={{ background: 'rgba(255,255,255,0.04)' }}>
          {values.map(({ icon: Icon, label, desc }, i) => (
            <Reveal key={label} delay={Math.min(i * 60, 360)}>
            <div
              className="group relative flex h-full flex-col gap-4 bg-navy p-6 transition-colors duration-300 hover:bg-[#07117a]"
            >
              {/* Number watermark */}
              <span
                aria-hidden
                className="pointer-events-none absolute right-4 top-3 select-none font-display text-[52px] font-black leading-none transition-opacity duration-300 group-hover:opacity-0"
                style={{ color: 'rgba(255,255,255,0.04)' }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>

              {/* Icon */}
              <div
                className="relative flex size-10 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110"
                style={{ background: 'rgba(250,115,4,0.12)' }}
              >
                <Icon size={16} className="text-accent" />
              </div>

              <div>
                <p className="text-[13px] font-bold text-white">{label}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-white/65">{desc}</p>
              </div>

              {/* Bottom orange line — appears on hover */}
              <div className="absolute bottom-0 left-6 right-6 h-[1.5px] scale-x-0 rounded-full bg-accent/50 transition-transform duration-300 origin-left group-hover:scale-x-100" />
            </div>
            </Reveal>
          ))}

          {/* Filler cell — keeps grid tidy on last row */}
          <div className="hidden bg-navy xl:block" style={{ background: 'linear-gradient(135deg, rgba(250,115,4,0.06) 0%, transparent 60%)' }}>
            <div className="flex h-full items-center justify-center p-6">
              <p className="text-center font-display text-[11px] font-bold uppercase tracking-widest text-white/15">
                Every Engagement.<br />Every Time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ServicesCta() {
  return (
    <section className="mx-auto max-w-[1420px] px-6 py-10 sm:px-10 sm:py-14">
      <div
        className="relative overflow-hidden rounded-3xl border border-white/8 px-8 py-12 text-center sm:px-12 sm:py-16"
        style={{ background: 'linear-gradient(135deg, rgba(250,115,4,0.08) 0%, rgba(6,14,103,0.8) 50%, rgba(4,10,82,0.9) 100%)' }}
      >
        {/* Accent bar */}
        <div className="absolute left-0 right-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-accent/60 to-transparent" />

        {/* Glow */}
        <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-96 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden />

        <div className="relative">
          <Reveal>
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.25em] text-accent/70">
            What We Offer
          </p>
          <h2 className="font-display text-[22px] font-bold text-white sm:text-[28px]">
            Ready to Work With Us?
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[14px] leading-relaxed text-white/50">
            Explore our training programs, consultancy services, and professional networking — or reach out directly to discuss how we can support your organisation.
          </p>
          </Reveal>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {quickLinks.map((link, i) => (
              <Reveal key={link.to} delay={Math.min(i * 60, 360)}>
              <Link
                to={link.to}
                className="inline-flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-6 py-3 text-[13px] font-bold text-white transition-all duration-200 hover:border-accent hover:bg-accent hover:shadow-[0_4px_20px_rgba(250,115,4,0.35)]"
              >
                {link.label}
                <ArrowRight size={14} />
              </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function AboutPage() {
  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <AboutPageHero />
        <Navbar variant="overlay" />
      </div>

      <WhoWeAre />
      <OurJourney />
      <MissionVision />
      <CoreValues />
      {/* <TeamSection showBanner={false} /> */}
      <ServicesCta />

      <Footer />
    </div>
  )
}
