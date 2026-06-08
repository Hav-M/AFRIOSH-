import { Users, Briefcase, Globe } from 'lucide-react'
import { assets } from '../../constants/figmaAssets.js'

const highlights = [
  { icon: Users,     label: 'HSE Professionals'   },
  { icon: Briefcase, label: 'Hiring & Talent'      },
  { icon: Globe,     label: 'Pan-African Network'  },
]

function DotPattern({ className, patternId }) {
  return (
    <svg className={className} width="177" height="142" viewBox="0 0 177 142" fill="none" aria-hidden>
      <pattern id={patternId} x="0" y="0" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="2.5" fill="white" fillOpacity="0.18" />
      </pattern>
      <rect width="177" height="142" fill={`url(#${patternId})`} />
    </svg>
  )
}

export function NetworkingPageHero() {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative min-h-[540px] w-full">
        <img
          src={assets.networkingHero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[center_5%]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#060e67] via-[#060e67]/70 to-[#060e67]/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060e67]/30 via-transparent to-[#060e67]/30" />

        <DotPattern
          patternId="net-hero-left"
          className="pointer-events-none absolute left-6 top-44 hidden opacity-100 sm:block lg:left-14"
        />
        <DotPattern
          patternId="net-hero-right"
          className="pointer-events-none absolute right-6 top-36 hidden opacity-100 sm:block lg:right-14"
        />

        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[700px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, #3b6bdc 0%, transparent 70%)' }}
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[860px] flex-col items-center justify-end px-6 pb-12 pt-[200px] text-center sm:pt-[220px]">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#60a5fa]" aria-hidden />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85">
              Professional Networking
            </span>
          </div>

          <h1 className="font-['Unbounded'] text-[28px] font-bold leading-[1.2] tracking-wide text-white sm:text-[38px] lg:text-[46px]">
            Connect with the
            <br />
            <span className="text-[#93c5fd]">HSE Community</span>
          </h1>

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px w-12 bg-white/20" />
            <span className="h-1 w-1 rounded-full bg-[#60a5fa]" aria-hidden />
            <span className="h-px w-12 bg-white/20" />
          </div>

          <p className="mt-5 max-w-[620px] text-[15px] leading-relaxed text-white/70 sm:text-[17px]">
            Whether you are looking for your next HSE role or searching for qualified safety
            professionals, our network bridges the gap between talent and opportunity across Africa.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            {highlights.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 backdrop-blur-sm"
                style={{ background: 'rgba(255,255,255,0.07)' }}
              >
                <Icon size={14} className="text-[#60a5fa]" aria-hidden />
                <span className="text-[12px] font-medium text-white/80">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
