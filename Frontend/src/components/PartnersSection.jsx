import { ArrowRight } from 'lucide-react'

const stats = [
  { value: '50+', label: 'Projects completed' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '10+', label: 'Partnered companies' },
]

/*
 * Partner companies. Logos served locally from /public/logos so they don't
 * expire. Where no official logo was available, the company name is rendered
 * as text instead (entries without a `src`).
 */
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

/*
 * Two identical side-by-side groups, each scrolling 0 → -100% of its OWN width.
 * Because the layout offset (+W) and the translate (-W) use the same measured
 * width, the loop point resolves to exactly 0 — no sub-pixel snap at the seam.
 */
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

export function PartnersSection({ onGetCertified }) {
  return (
    <section className="relative w-full overflow-hidden">
      <style>{MARQUEE_CSS}</style>

      {/* Background image */}
      <img
        src="/partners.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        aria-hidden
      />
      <div className="absolute inset-0 bg-[#060e67]/80" />

      {/* ── Infinite-scroll logo strip ── */}
      <div className="relative z-10 overflow-hidden border-b border-[#b8cce8]/40 bg-[#ecf2ff] py-5">
        <div className="flex">
          {[0, 1].map((groupIndex) => (
            <ul
              key={groupIndex}
              className="afriosh-marquee-group flex shrink-0 items-center"
              aria-hidden={groupIndex === 1 ? true : undefined}
            >
              {logos.map((logo, i) => (
                <li
                  key={i}
                  className="flex shrink-0 items-center justify-center px-14"
                >
                  {logo.dark ? (
                    /* Light-on-dark logo — featured on a brand-navy chip so it stays visible */
                    <div className="flex items-center rounded-2xl bg-gradient-to-br from-[#0a1b6b] to-[#060e67] px-6 py-3 shadow-lg shadow-[#060e67]/25 ring-1 ring-white/10">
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
                    <span className="whitespace-nowrap font-['Unbounded'] text-lg font-semibold text-[#0a1b6b] opacity-85 sm:text-xl">
                      {logo.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ── Main partners content ── */}
      <div className="relative z-10 overflow-hidden px-6 py-20 sm:px-10 sm:py-28">
        <div className="relative z-10 mx-auto max-w-[962px] text-center">
          <h2 className="font-['Unbounded'] text-[28px] leading-snug sm:text-[40px]">
            <span className="text-[#ecf2ff]">Trusted by the best companies </span>
            <span className="text-[#ecf2ff]">of the world in the safety area and more</span>
          </h2>
          <p className="mx-auto mt-9 max-w-xl text-xl text-[#e8f2ff]">
            Learn why professionals trust our solutions to complete their safety journey.
          </p>
          <button
            type="button"
            onClick={onGetCertified}
            className="group mt-10 inline-flex h-[61px] items-center gap-3 rounded-[28px] bg-[#fa7304] pl-7 pr-4 text-lg font-semibold text-white transition hover:bg-[#e86600]"
          >
            GET STARTED NOW
            <ArrowRight size={22} className="transition group-hover:translate-x-0.5" />
          </button>

          <div className="mx-auto mt-24 grid max-w-[1200px] grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div
                key={`${stat.label}-${index}`}
                className={`flex flex-col items-center lg:items-start ${
                  index > 0 ? 'lg:border-l lg:border-white/20 lg:pl-12' : ''
                }`}
              >
                <span className="font-['Unbounded'] text-[40px] font-bold text-[#fa7304]">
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
