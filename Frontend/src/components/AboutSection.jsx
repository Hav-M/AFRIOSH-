import {
  HardHat,
  Handshake,
  GraduationCap,
  Zap,
  TrendingUp,
  Users,
  ClipboardCheck,
} from 'lucide-react'
import { SectionBanner } from './ui/SectionBanner.jsx'
import { assets } from '../constants/figmaAssets.js'

const missionCardStyle = {
  background:
    'radial-gradient(99.88% 96.08% at 29.3% 30.04%, #081284 0%, #060F6E 44.8%, #02041E 100%)',
}

const coreValues = [
  { icon: HardHat, label: 'Safety First' },
  { icon: Handshake, label: 'Integrity' },
  { icon: GraduationCap, label: 'Excellence' },
  { icon: Zap, label: 'Empowerment' },
  { icon: TrendingUp, label: 'Continuous Improvement' },
  { icon: Users, label: 'Collaboration' },
  { icon: ClipboardCheck, label: 'Commitment to Compliance' },
]

function ValueCard({ number, title, children, className = '' }) {
  return (
    <div
      className={`flex min-h-[480px] flex-col rounded-[5px] border border-[#081284] p-10 shadow-[0_4px_40px_rgba(0,0,0,0.38)] sm:min-h-[561px] sm:p-12 ${className}`}
      style={missionCardStyle}
    >
      <div className="mb-10">
        <p className="font-['Unbounded'] text-[35px] font-medium text-[#c7dbf4]">{number}</p>
        <h3 className="mt-2 font-['Unbounded'] text-2xl uppercase tracking-wide text-white">{title}</h3>
      </div>
      <div className="text-lg leading-relaxed text-[#e8f2ff]">{children}</div>
    </div>
  )
}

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

      <div className={`relative z-10 mx-auto max-w-[1420px] px-6 sm:px-10 ${showBanner ? 'py-16' : 'pb-16 pt-4'} sm:py-24`}>

        {/*
         * TOP SECTION — "Your Safety Partner" grid + images
         * The halftone dots live here so they DON'T bleed into the cards below.
         * left: calc(50% - 50vw) breaks out of the centered container all the way
         * to the viewport's left edge; width: 100vw spans the full screen width.
         */}
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-0"
            style={{
              left: 'calc(50% - 50vw)',
              width: '100vw',
              backgroundImage:
                'radial-gradient(circle, rgba(199,219,244,0.42) 3px, transparent 3px)',
              backgroundSize: '42px 42px',
              maskImage:
                'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 25%, transparent 60%)',
              WebkitMaskImage:
                'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 25%, transparent 60%)',
            }}
          />

          <div className="relative z-10 grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
            {/* ── Left: text ── */}
            <div>
              <h3 className="font-['Unbounded'] text-[26px] font-semibold text-[#ecf2ff] sm:text-[30px]">
                Your Safety Partner
              </h3>
              <div className="mt-8 space-y-6 text-lg leading-loose text-[#c7dbf4]">
                <p>
                  <span className="font-semibold text-[#fa7304]">
                    African Occupational Safety (Afriosh)
                  </span>{' '}
                  recently emerged from a shared vision among a group of experienced professionals who
                  recognized the growing need for specialized occupational safety and health expertise
                  in the ever-evolving global workforce. As industries continue to face new challenges
                  and regulatory changes, there was a clear demand for a training and consulting
                  institute that could provide both{' '}
                  <strong className="font-bold text-white">
                    in-depth knowledge and practical solutions
                  </strong>{' '}
                  to ensure the health, safety, and well-being of workers in every sector.
                </p>
                <p>
                  Our team is composed of{' '}
                  <strong className="font-bold text-white">
                    experienced professionals with decades of hands-on expertise in the field of
                    occupational health and safety
                  </strong>
                  . We are committed to delivering{' '}
                  <strong className="font-bold text-white">
                    high-quality training programs, comprehensive consulting services, and tailored
                    solutions
                  </strong>{' '}
                  that empower organizations to not only meet regulatory requirements but also exceed
                  industry standards.
                </p>
              </div>
            </div>

            {/* ── Right: overlapping square images ── */}
            <div className="relative mx-auto w-full max-w-[460px]">
              {/* Top-right corner dot accent */}
              <div
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-6 z-10 h-28 w-32"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(199,219,244,0.6) 2px, transparent 2px)',
                  backgroundSize: '14px 14px',
                }}
              />

              {/* Top image — square, pushed to the left */}
              <div
                className="mr-auto w-[78%] overflow-hidden rounded-[20px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
              >
                <div className="aspect-square">
                  <img
                    src={assets.aboutImage}
                    alt="Afriosh professionals in discussion"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Bottom image — square, pushed to the right, overlapping the top */}
              <div
                className="ml-auto -mt-[26%] w-[72%] overflow-hidden rounded-[20px]"
                style={{
                  boxShadow: '0 0 0 6px #060e67, 0 28px 60px rgba(0,0,0,0.65)',
                }}
              >
                <div className="aspect-square">
                  <img
                    src={assets.aboutImage}
                    alt=""
                    aria-hidden
                    className="h-full w-full object-cover object-bottom"
                  />
                </div>
              </div>

              {/* Bottom-left corner dot accent */}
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

        {/* ── Cards — NO halftone dots (separate from top section) ── */}
        <div className="mt-24 grid gap-8 lg:grid-cols-3">
          <ValueCard number="01." title="Mission">
            <p>
              To provide expert training and consulting services that promote occupational health and
              safety standards. We are dedicated to empowering organizations to protect their
              workforce, reduce risks, and cultivate a culture of safety that results in sustainable
              operational success.
            </p>
          </ValueCard>
          <ValueCard number="02." title="Vision">
            <p>
              To create a world where every workplace is safe, healthy, and conducive to the
              well-being of all employees.
            </p>
          </ValueCard>
          <ValueCard number="03." title="Core Values">
            <ul className="space-y-4">
              {coreValues.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-4 text-base font-medium text-white">
                  <Icon className="size-9 shrink-0" strokeWidth={1.5} />
                  {label}
                </li>
              ))}
            </ul>
          </ValueCard>
        </div>
      </div>
    </section>
  )
}
