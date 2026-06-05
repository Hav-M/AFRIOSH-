import { ArrowRight } from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'

const stats = [
  { value: '50+', label: 'Projects completed' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '1K +', label: 'Happy Clients' },
  { value: '10+', label: 'Partnered companies' },
]

const logos = [
  { src: assets.topgear, alt: 'TopGear' },
  { src: assets.nokia, alt: 'Nokia' },
  { src: assets.safaricom, alt: 'Safaricom' },
  { src: assets.topgear, alt: 'TopGear' },
  { src: assets.nokia, alt: 'Nokia' },
  { src: assets.safaricom, alt: 'Safaricom' },
]

/*
 * Duplicate logos so the track is 2× wide.
 * Animating translateX from 0 → -50% moves exactly one full copy's worth,
 * landing back on an identical visual position — seamless, no gap.
 */
const MARQUEE_CSS = `
@keyframes afriosh-scroll {
  0%   { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.afriosh-marquee-track {
  animation: afriosh-scroll 32s linear infinite;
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
        <div className="afriosh-marquee-track flex min-w-max items-center">
          {[...logos, ...logos].map((logo, i) => (
            <div
              key={i}
              className="flex shrink-0 items-center justify-center px-14"
            >
              <img
                src={logo.src}
                alt={logo.alt}
                className="h-12 w-auto max-w-[160px] object-contain opacity-85 sm:h-[58px]"
              />
            </div>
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
