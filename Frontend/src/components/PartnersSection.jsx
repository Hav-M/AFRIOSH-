import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'

const PARTNERS_ANIM_CSS = `
  #partners-section [data-reveal] {
    opacity: 0;
    transition:
      opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
  }
  #partners-section:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #partners-section:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
  #partners-section:not(.is-inview) [data-reveal="from-up"] { transform: translateY(3rem); }
  #partners-section:not(.is-inview) [data-reveal="from-down"] { transform: translateY(-3rem); }
  #partners-section.is-inview [data-reveal] {
    opacity: 1;
    transform: none;
  }
`

const MARQUEE_CSS = `
@keyframes afriosh-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-100%); }
}
.afriosh-marquee-group {
  animation: afriosh-scroll 40s linear infinite;
  will-change: transform;
}
`

const stats = [
  { value: '50+', label: 'Projects completed' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '10+', label: 'Partnered companies' },
]

const logos = [
  { src: '/logos/f2g.png', alt: 'F2G Solutions' },
  { src: '/logos/tes.png', alt: 'Tes Engineering', baked: true },
  { src: '/logos/zagwe.png', alt: 'Zagwe Engineering' },
  { src: '/logos/acme.png', alt: 'Acme Networking' },
  { src: '/logos/ison.jpg', alt: 'iSON Xperiences' },
  { name: 'Broadcom' },
  { src: '/logos/leadcom.png', alt: 'Leadcom' },
  { name: 'Viscous Construction' },
  { src: '/logos/moderntech.png', alt: 'Moderntech', baked: true },
  { src: '/logos/innovis.svg', alt: 'Innovis', dark: true },
  { src: '/logos/hornafrik.png', alt: 'HornAfrik PLC' },
  { name: 'Decko' },
  { src: '/logos/intracom.png', alt: 'Intracom ICT', baked: true },
  { name: 'Pagumen Tour & Travel' },
]

function statDirection(index) {
  return index % 2 === 0 ? 'from-up' : 'from-down'
}

export function PartnersSection({ onGetCertified }) {
  const sectionRef = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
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

  return (
    <section
      ref={sectionRef}
      id="partners-section"
      className={`relative w-full overflow-hidden ${inView ? 'is-inview' : ''}`}
    >
      <style>{MARQUEE_CSS}{PARTNERS_ANIM_CSS}</style>

      <img
        src="/partners.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        aria-hidden
      />
      <div className="absolute inset-0 bg-navy/80" />

      <div className="relative z-10 overflow-hidden border-b border-[#b8cce8]/40 bg-[#ecf2ff] py-5">
        <div className="flex">
          {[0, 1].map((groupIndex) => (
            <ul
              key={groupIndex}
              className="afriosh-marquee-group flex shrink-0 items-center"
              aria-hidden={groupIndex === 1 ? true : undefined}
            >
              {logos.map((logo, i) => (
                <li key={i} className="flex shrink-0 items-center justify-center px-14">
                  {logo.dark ? (
                    <div className="flex items-center rounded-2xl bg-gradient-to-br from-[#0a1b6b] to-navy px-6 py-3 shadow-lg shadow-navy/25 ring-1 ring-white/10">
                      <img
                        src={logo.src}
                        alt={logo.alt}
                        className="h-9 w-auto max-w-[150px] object-contain sm:h-11"
                      />
                    </div>
                  ) : logo.src ? (
                    <img
                      src={logo.src}
                      alt={logo.alt}
                      className={`h-12 w-auto max-w-[160px] object-contain sm:h-[58px] ${
                        logo.baked ? '' : 'mix-blend-multiply'
                      }`}
                    />
                  ) : (
                    <span className="whitespace-nowrap font-display text-lg font-semibold text-[#0a1b6b] opacity-85 sm:text-xl">
                      {logo.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="relative z-10 overflow-hidden px-6 py-20 sm:px-10 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[962px] text-center">
          <h2
            data-reveal="from-left"
            style={{ transitionDelay: '0ms' }}
            className="font-display text-[28px] leading-snug sm:text-[40px]"
          >
            <span className="text-[#ecf2ff]">Trusted by the best companies </span>
            <span className="text-[#ecf2ff]">of the world in the safety area and more</span>
          </h2>
          <p
            data-reveal="from-right"
            style={{ transitionDelay: '100ms' }}
            className="mx-auto mt-9 max-w-xl text-xl text-mist"
          >
            Learn why professionals trust our solutions to complete their safety journey.
          </p>
          <button
            type="button"
            data-reveal="from-up"
            style={{ transitionDelay: '200ms' }}
            onClick={onGetCertified}
            className="group mt-10 inline-flex h-[61px] items-center gap-3 rounded-[28px] bg-accent pl-7 pr-4 text-lg font-semibold text-white transition hover:bg-accent-hover hover:shadow-[0_8px_28px_rgba(250,115,4,0.35)]"
          >
            GET STARTED NOW
            <ArrowRight size={22} className="transition group-hover:translate-x-0.5" />
          </button>

          <div className="mx-auto mt-24 grid max-w-[1200px] grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={`${stat.label}-${index}`}
                data-reveal={statDirection(index)}
                style={{ transitionDelay: `${300 + index * 100}ms` }}
                className={`flex flex-col items-center lg:items-start ${
                  index > 0 ? 'lg:border-l lg:border-white/20 lg:pl-12' : ''
                }`}
              >
                <span className="font-display text-[40px] font-bold text-accent">
                  {stat.value}
                </span>
                <span className="mt-3 whitespace-nowrap text-2xl text-[#f5f5f5]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
