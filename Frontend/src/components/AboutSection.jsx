import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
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

const ABOUT_BANNER_CSS = `
  #about-banner.is-inview [data-reveal] {
    opacity: 1;
    transform: none;
  }
  #about-banner [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #about-banner:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #about-banner:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #about-banner:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

const ABOUT_CONTENT_CSS = `
  #about-content.is-inview [data-reveal] { opacity: 1; transform: none; }
  #about-content [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #about-content:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #about-content:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #about-content:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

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

export function AboutSection({ showBanner = true }) {
  const [bannerRef, bannerInView] = useScrollZone()
  const [contentRef, contentInView] = useScrollZone()

  return (
    <section id="about" className="relative w-full overflow-hidden scroll-mt-24 bg-navy">
      <style>{ABOUT_BANNER_CSS}{ABOUT_CONTENT_CSS}</style>

      {showBanner && (
        <div
          ref={bannerRef}
          id="about-banner"
          className={bannerInView ? 'is-inview' : ''}
        >
          <SectionBanner
            image="/know%20more.jpg"
            objectPosition="center 32%"
            number="01"
          >
            <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="mb-4 flex items-center gap-3">
              <div className="size-[5px] rounded-full bg-accent" />
              <span className="text-[10px] font-black uppercase tracking-[0.38em] text-accent/75">
                WHO WE ARE
              </span>
            </div>
            <h2
              data-reveal="from-up"
              style={{ transitionDelay: '80ms' }}
              className="font-display text-[32px] font-bold leading-tight text-white sm:text-[42px]"
            >
              KNOW MORE ABOUT US
            </h2>
            <p
              data-reveal="from-right"
              style={{ transitionDelay: '160ms' }}
              className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-sky/65"
            >
              Discover our story, mission, and the values that drive every decision we make.
            </p>
          </SectionBanner>
        </div>
      )}

      <div
        ref={contentRef}
        id="about-content"
        className={`relative z-10 mx-auto max-w-[1420px] px-6 sm:px-10 ${
          contentInView ? 'is-inview' : ''
        } ${showBanner ? 'pt-8 pb-16 sm:pt-10 sm:pb-24' : 'pb-16 pt-4 sm:pb-24'}`}
      >
        <div className="relative">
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
            <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="lg:col-span-1">
              <div className="mb-5 flex items-center gap-3">
                <div className="h-[2px] w-8 rounded-full bg-accent" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">
                  African Occupational Safety
                </span>
              </div>
              <h2 className="font-display text-[26px] font-semibold leading-snug text-[#ecf2ff] sm:text-[32px]">
                Your Trusted<br className="hidden sm:block" /> Safety Partner
              </h2>
              <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-sky/80">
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
              <div className="mt-10 flex flex-wrap gap-3">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 px-5 py-3 backdrop-blur-sm"
                  >
                    <span className="font-display text-[20px] font-bold text-accent">
                      {h.value}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-sky/55">
                      {h.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div data-reveal="from-right" style={{ transitionDelay: '120ms' }} className="lg:col-span-1">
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
        </div>

        <div className="mt-28 space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="lg:col-span-2">
              <div
                className="relative overflow-hidden rounded-3xl lg:col-span-2"
                style={{
                  background:
                    'radial-gradient(ellipse at 0% 100%, #0e1e8a 0%, #060e67 50%, #02041e 100%)',
                }}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-8 top-4 select-none font-display text-[130px] font-black leading-none"
                  style={{ color: 'rgba(255,255,255,0.04)' }}
                >
                  01
                </span>
                <div className="absolute bottom-8 left-0 top-8 w-1 rounded-r-full bg-gradient-to-b from-accent via-accent/50 to-transparent" />
                <div className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full bg-accent/6 blur-3xl" />
                <div className="relative p-8 sm:p-10">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                      <Target size={16} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent/80">
                      Our Mission
                    </span>
                  </div>
                  <h3 className="font-display text-[22px] font-bold leading-tight text-white sm:text-[26px]">
                    Empowering Safe<br />Workplaces Globally
                  </h3>
                  <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-sky/70">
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
                          className="rounded-full border border-accent/20 bg-accent/8 px-3.5 py-1.5 text-[11px] font-semibold text-accent/80"
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div data-reveal="from-right" style={{ transitionDelay: '100ms' }}>
              <div
                className="relative overflow-hidden rounded-3xl"
                style={{
                  background:
                    'linear-gradient(145deg, #fa7304 0%, #d45f00 55%, #b34e00 100%)',
                }}
              >
                <div className="pointer-events-none absolute -right-12 -top-12 size-52 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 size-40 rounded-full bg-black/10" />
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-4 right-6 select-none font-display text-[110px] font-black leading-none"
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
                  <h3 className="font-display text-[22px] font-bold leading-tight text-white sm:text-[24px]">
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
          </div>

          <div data-reveal="from-up" style={{ transitionDelay: '80ms' }}>
            <div className="overflow-hidden rounded-3xl border border-white/6 bg-white/[0.03] p-8 sm:p-10 backdrop-blur-sm">
              <div className="mb-8 flex items-start justify-between gap-6">
                <div>
                  <div className="mb-2.5 flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                      <CheckCircle2 size={16} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent/80">
                      Core Values
                    </span>
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-white sm:text-[20px]">
                    What We Stand For
                  </h3>
                </div>
                <span
                  aria-hidden
                  className="hidden shrink-0 select-none font-display text-[72px] font-black leading-none xl:block"
                  style={{ color: 'rgba(255,255,255,0.04)' }}
                >
                  03
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {coreValues.map(({ icon: Icon, label, desc }, index) => (
                  <div
                    key={label}
                    data-reveal={cardDirection(index)}
                    style={{ transitionDelay: `${160 + index * 70}ms` }}
                    className="group flex items-start gap-3.5 rounded-2xl border border-white/6 bg-white/[0.04] p-4 transition-all duration-300 hover:border-accent/30 hover:bg-accent/5"
                  >
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent transition-colors group-hover:bg-accent/22">
                      <Icon size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold leading-tight text-white">{label}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-sky/45">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
