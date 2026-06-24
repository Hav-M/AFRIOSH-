import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const CTA_ANIM_CSS = `
  #cta-section.is-inview [data-reveal] { opacity: 1; transform: none; }
  #cta-section [data-reveal] {
    opacity: 0;
    transition: opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1);
  }
  #cta-section:not(.is-inview) [data-reveal="from-left"] { transform: translateX(3rem); }
  #cta-section:not(.is-inview) [data-reveal="from-right"] { transform: translateX(-3rem); }
`

export function CtaSection() {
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
      id="cta-section"
      className={`relative w-full overflow-hidden bg-navy ${inView ? 'is-inview' : ''}`}
    >
      <style>{CTA_ANIM_CSS}</style>
      <div className="relative min-h-[320px] w-full">
        <img src="/about-hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/72 to-navy/0" />

        <div className="relative z-10 mx-auto flex max-w-[1420px] flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-20">
          <div data-reveal="from-left" style={{ transitionDelay: '0ms' }} className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold leading-snug tracking-wide text-white sm:text-[30px]">
              BUILD A SAFER, STRONGER WORKPLACE TODAY
            </h2>
            <p className="mt-6 max-w-lg text-lg text-sky">
              Partner with experienced professionals dedicated to protecting your workforce and
              elevating your safety standards.
            </p>
            <p className="mt-4 text-lg italic text-sky">
              Led by experts with decades of real-world occupational safety experience
            </p>
          </div>

          <div
            data-reveal="from-right"
            style={{ transitionDelay: '150ms' }}
            className="flex flex-wrap gap-5"
          >
            <a
              href="#"
              className="inline-flex h-[66px] min-w-[204px] items-center justify-center rounded-[11px] bg-accent px-8 text-xl font-semibold text-white transition hover:bg-accent-hover hover:shadow-[0_8px_28px_rgba(250,115,4,0.35)]"
            >
              GET CERTIFIED
            </a>
            <Link
              to="/contact"
              className="inline-flex h-[66px] min-w-[236px] items-center justify-center rounded-[11px] border border-accent px-8 text-xl font-semibold text-white transition hover:bg-white/10"
            >
              CONTACT US
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
