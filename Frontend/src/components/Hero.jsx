import { useEffect, useState } from 'react'

const HERO_ANIM_CSS = `
  #hero-section [data-hero-reveal] {
    opacity: 0;
    transition:
      opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
      transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
  }
  #hero-section:not(.hero-ready) [data-hero-reveal="from-down"] { transform: translateY(-3rem); }
  #hero-section:not(.hero-ready) [data-hero-reveal="from-up"] { transform: translateY(3rem); }
  #hero-section:not(.hero-ready) [data-hero-reveal="from-left"] { transform: translateX(-3rem); }
  #hero-section:not(.hero-ready) [data-hero-reveal="from-right"] { transform: translateX(3rem); }
  #hero-section.hero-ready [data-hero-reveal] {
    opacity: 1;
    transform: none;
  }
`

export function Hero({ onGetCertified }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReady(true)
      return
    }
    const t = window.setTimeout(() => setReady(true), 60)
    return () => clearTimeout(t)
  }, [])

  return (
    <section id="hero-section" className={`relative w-full overflow-hidden bg-navy ${ready ? 'hero-ready' : ''}`}>
      <style>{HERO_ANIM_CSS}</style>
      <div className="relative min-h-[617px] w-full">
        <img
          src="/hero2.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-navy/65" />

        <div className="relative z-10 mx-auto flex min-h-[617px] max-w-[866px] flex-col items-center justify-center gap-9 px-6 py-20 text-center">
          <div data-hero-reveal="from-down" style={{ transitionDelay: '0ms' }} className="flex items-center gap-4 text-lg text-[#f5f5f5]">
            <span className="h-px w-10 bg-accent" aria-hidden />
            <span>Trusted by industries, institutions, and safety professionals across Africa</span>
          </div>

          <h1
            data-hero-reveal="from-up"
            style={{ transitionDelay: '140ms' }}
            className="font-display text-[28px] font-extrabold leading-tight tracking-tight sm:text-[38px] lg:text-[63px]"
          >
            <span className="block text-[#f5f5f5]">Where Quality Meets</span>
            <span className="mt-2 block text-accent">Workspace Safety In</span>
            <span className="block text-accent">Africa</span>
          </h1>

          <p
            data-hero-reveal="from-left"
            style={{ transitionDelay: '280ms' }}
            className="max-w-3xl text-xl leading-relaxed text-sky sm:text-[26px]"
          >
            We advance occupational safety and health standards by supporting organizations,
            workers, and institutions to prevent injuries, protect wellbeing, and build safer
            workplaces
          </p>

          <div data-hero-reveal="from-up" style={{ transitionDelay: '400ms' }} className="flex flex-wrap items-center justify-center gap-5 pt-2">
            <span data-hero-reveal="from-left" style={{ transitionDelay: '480ms' }} className="inline-block">
              <button
                type="button"
                onClick={onGetCertified}
                className="inline-flex h-[53px] min-w-[204px] items-center justify-center rounded-[11px] bg-accent px-8 text-base font-semibold uppercase text-white transition hover:bg-accent-hover hover:shadow-[0_8px_28px_rgba(250,115,4,0.35)] active:scale-[0.98]"
              >
                Get certified
              </button>
            </span>
            <span data-hero-reveal="from-right" style={{ transitionDelay: '560ms' }} className="inline-block">
              <a
                href="#services"
                className="inline-flex h-[53px] min-w-[204px] items-center justify-center rounded-[11px] border-2 border-white/30 px-8 text-base font-semibold uppercase text-white transition hover:border-white/60 hover:bg-white/10"
              >
                Our services
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
