import { useEffect, useRef, useState } from 'react'
import {
  Award,
  BookOpen,
  Heart,
  Landmark,
  Zap,
} from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'

const WHY_BANNER_CSS = `
  #why-choose-us-banner.is-inview [data-reveal] { opacity: 1; transform: none; }
  #why-choose-us-banner [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #why-choose-us-banner:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #why-choose-us-banner:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #why-choose-us-banner:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

const WHY_CONTENT_CSS = `
  #why-choose-us-content.is-inview [data-reveal] { opacity: 1; transform: none; }
  #why-choose-us-content [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #why-choose-us-content:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #why-choose-us-content:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #why-choose-us-content:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
`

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

const reasons = [
  {
    number: '01',
    icon: Landmark,
    title: 'Local Expertise',
    accent: '#fa7304',
    accentBg: 'rgba(250,115,4,0.14)',
    items: [
      {
        heading: 'Cultural Understanding',
        body: 'We train in your language, aligned to your culture — so safety lessons resonate and actually stick with your workforce.',
      },
      {
        heading: 'Regulatory Knowledge',
        body: "Full command of Ethiopia's OHS laws and regulations means your organisation stays compliant and ahead of change.",
      },
    ],
  },
  {
    number: '02',
    icon: BookOpen,
    title: 'Specialized Training',
    accent: '#ffffff',
    accentBg: 'rgba(255,255,255,0.18)',
    variant: 'orange',
    items: [
      {
        heading: 'Industry-Specific Focus',
        body: 'Construction, agriculture, healthcare, manufacturing — each programme targets the real hazards of your sector.',
      },
      {
        heading: 'Traditional Integration',
        body: 'We weave local customs into training so every level of the workforce connects with the material.',
      },
    ],
  },
  {
    number: '03',
    icon: Heart,
    title: 'Community Commitment',
    accent: '#34d399',
    accentBg: 'rgba(52,211,153,0.14)',
    items: [
      {
        heading: 'Social Responsibility',
        body: 'A share of our work funds local health initiatives that protect Ethiopia\'s most vulnerable communities.',
      },
      {
        heading: 'Community Engagement',
        body: 'We partner with local organisations to build a culture of safety that extends far beyond the worksite.',
      },
    ],
  },
  {
    number: '04',
    icon: Zap,
    title: 'Innovative Solutions',
    accent: '#818cf8',
    accentBg: 'rgba(129,140,248,0.14)',
    items: [
      {
        heading: 'Technology-Driven',
        body: 'Online courses and mobile-first resources ensure training reaches teams at any digital access level.',
      },
      {
        heading: 'Custom Assessments',
        body: 'Tailored tools identify the hazards specific to your operations — no generic checklists, just precision.',
      },
    ],
  },
  {
    number: '05',
    icon: Award,
    title: 'Experienced Team',
    accent: '#fbbf24',
    accentBg: 'rgba(251,191,36,0.14)',
    items: [
      {
        heading: 'Qualified Professionals',
        body: 'Certified experts with decades of hands-on industry experience delivering practical, real-world insight.',
      },
      {
        heading: 'Multilingual Delivery',
        body: 'Our trainers speak local languages, so every delegate follows, understands and applies what they learn.',
      },
    ],
  },
]

function cx(...args) {
  return args.filter(Boolean).join(' ')
}

/* ── Small item block used inside each card ── */
function ItemBlock({ heading, body, accent, isOrange }) {
  return (
    <div>
      <p
        className="text-[13px] font-bold"
        style={{ color: isOrange ? 'rgba(255,255,255,0.9)' : accent }}
      >
        {heading}
      </p>
      <p className={cx(
        'mt-1.5 text-[13px] leading-relaxed',
        isOrange ? 'text-white/65' : 'text-sky/65',
      )}>
        {body}
      </p>
    </div>
  )
}

/* ── Card 1 — "Local Expertise" wide hero card ── */
function WideCard({ reason }) {
  const { number, icon: Icon, title, accent, accentBg, items } = reason
  return (
    <article
      className="relative overflow-hidden rounded-3xl lg:col-span-2"
      style={{
        background:
          'radial-gradient(ellipse at 0% 100%, #0e1e8a 0%, #060e67 50%, #02041e 100%)',
      }}
    >
      {/* Orange left bar */}
      <div
        className="absolute bottom-8 left-0 top-8 w-1 rounded-r-full"
        style={{
          background: `linear-gradient(to bottom, ${accent}, ${accent}55, transparent)`,
        }}
      />

      {/* Watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-6 top-4 select-none font-display text-[110px] font-black leading-none"
        style={{ color: 'rgba(255,255,255,0.04)' }}
      >
        {number}
      </span>

      {/* Subtle dot grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(199,219,244,0.18) 1.5px, transparent 1.5px)',
          backgroundSize: '22px 22px',
          maskImage: 'linear-gradient(to left, black 0%, transparent 70%)',
          WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 70%)',
        }}
      />

      <div className="relative p-8 sm:p-10">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: accentBg }}
          >
            <Icon size={20} style={{ color: accent }} />
          </div>
          <div>
            <p
              className="text-[9px] font-black uppercase tracking-[0.3em]"
              style={{ color: `${accent}99` }}
            >
              {number}
            </p>
            <h3 className="font-display text-[18px] font-bold text-white sm:text-[20px]">
              {title}
            </h3>
          </div>
        </div>

        {/* Divider */}
        <div className="my-7 h-px bg-white/8" />

        {/* Two items side-by-side on wide card */}
        <div className="grid gap-6 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.heading}
              className="rounded-2xl border border-white/6 bg-white/[0.04] p-5"
            >
              <ItemBlock heading={item.heading} body={item.body} accent={accent} />
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}

/* ── Orange variant card (Specialized Training) ── */
function OrangeCard({ reason }) {
  const { number, icon: Icon, title, items } = reason
  return (
    <article
      className="relative overflow-hidden rounded-3xl"
      style={{
        background: 'linear-gradient(145deg, #fa7304 0%, #d45f00 55%, #b34e00 100%)',
      }}
    >
      {/* Decorative circles */}
      <div className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 size-32 rounded-full bg-black/10" />

      {/* Watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-4 right-6 select-none font-display text-[100px] font-black leading-none"
        style={{ color: 'rgba(255,255,255,0.08)' }}
      >
        {number}
      </span>

      <div className="relative p-8">
        {/* Icon */}
        <div className="flex size-11 items-center justify-center rounded-2xl bg-white/18 text-white">
          <Icon size={20} />
        </div>

        {/* Title */}
        <p className="mt-4 text-[9px] font-black uppercase tracking-[0.3em] text-white/55">
          {number}
        </p>
        <h3 className="mt-1 font-display text-[18px] font-bold leading-tight text-white">
          {title}
        </h3>

        {/* Divider */}
        <div className="my-6 h-px bg-white/20" />

        {/* Items */}
        <div className="space-y-5">
          {items.map((item) => (
            <ItemBlock
              key={item.heading}
              heading={item.heading}
              body={item.body}
              accent="#fff"
              isOrange
            />
          ))}
        </div>
      </div>
    </article>
  )
}

/* ── Standard dark card ── */
function DarkCard({ reason }) {
  const { number, icon: Icon, title, accent, accentBg, items } = reason
  return (
    <article
      className="group relative overflow-hidden rounded-3xl border border-white/6 bg-white/[0.04] transition-all duration-300 hover:border-white/12 hover:bg-white/[0.07]"
    >
      {/* Accent glow on hover */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: accent }}
      />

      {/* Watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-5 top-3 select-none font-display text-[80px] font-black leading-none"
        style={{ color: 'rgba(255,255,255,0.04)' }}
      >
        {number}
      </span>

      <div className="relative p-7">
        {/* Icon + number row */}
        <div className="flex items-center justify-between">
          <div
            className="flex size-11 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-105"
            style={{ background: accentBg }}
          >
            <Icon size={20} style={{ color: accent }} />
          </div>
          <span
            className="font-display text-[11px] font-bold"
            style={{ color: `${accent}60` }}
          >
            {number}
          </span>
        </div>

        {/* Title */}
        <h3 className="mt-5 font-display text-[16px] font-bold leading-snug text-white">
          {title}
        </h3>

        {/* Divider */}
        <div className="my-5 h-px bg-white/8" />

        {/* Items */}
        <div className="space-y-5">
          {items.map((item) => (
            <ItemBlock
              key={item.heading}
              heading={item.heading}
              body={item.body}
              accent={accent}
            />
          ))}
        </div>
      </div>
    </article>
  )
}

export function WhyChooseUsSection({ showBanner = true }) {
  const [wide, ...rest] = reasons
  const [orange, ...standard] = rest
  const [bannerRef, bannerInView] = useScrollZone()
  const [contentRef, contentInView] = useScrollZone()

  return (
    <section id="why-choose-us" className="w-full scroll-mt-24 bg-navy">
      <style>{WHY_BANNER_CSS}{WHY_CONTENT_CSS}</style>

      {showBanner && (
        <div ref={bannerRef} id="why-choose-us-banner" className={bannerInView ? 'is-inview' : ''}>
          <SectionBanner
            image="/why-banner.jpg"
            objectPosition="center 35%"
            number="03"
          >
            <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="mb-4 flex items-center gap-3">
              <div className="size-[5px] rounded-full bg-accent" />
              <span className="text-[10px] font-black uppercase tracking-[0.38em] text-accent/75">
                OUR ADVANTAGE
              </span>
            </div>
            <h2
              data-reveal="from-up"
              style={{ transitionDelay: '80ms' }}
              className="font-display text-[32px] font-bold leading-tight text-white sm:text-[42px]"
            >
              WHY CHOOSE US
            </h2>
            <p
              data-reveal="from-right"
              style={{ transitionDelay: '160ms' }}
              className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-sky/65"
            >
              Local expertise, specialized programmes, and an unwavering commitment to your team's safety.
            </p>
          </SectionBanner>
        </div>
      )}

      <div
        ref={contentRef}
        id="why-choose-us-content"
        className={cx(
          'mx-auto max-w-[1420px] px-6 sm:px-10',
          contentInView ? 'is-inview' : '',
          showBanner ? 'py-16 sm:py-24' : 'pb-16 pt-4 sm:pb-24',
        )}
      >
        <div className="grid gap-5 lg:grid-cols-3">
          <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="lg:col-span-2">
            <WideCard reason={wide} />
          </div>
          <div data-reveal="from-right" style={{ transitionDelay: '100ms' }}>
            <OrangeCard reason={orange} />
          </div>

          {standard.map((reason, index) => (
            <div
              key={reason.title}
              data-reveal={index % 2 === 0 ? 'from-up' : index === 1 ? 'from-left' : 'from-right'}
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <DarkCard reason={reason} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
