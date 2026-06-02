import {
  HardHat,
  Handshake,
  GraduationCap,
  Zap,
  TrendingUp,
  Users,
  ClipboardCheck,
} from 'lucide-react'
import { SectionHeader } from './ui/SectionHeader.jsx'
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
    <section id="about" className="relative w-full overflow-hidden scroll-mt-24">
      {showBanner && (
      <div className="relative h-[203px] w-full overflow-hidden">
        <img src={assets.aboutBanner} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(-0.3deg, rgb(6, 14, 103) 5.8%, rgba(6, 14, 103, 0.77) 69.8%, rgba(6, 14, 103, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <SectionHeader
            title="KNOW MORE ABOUT US"
            subtitle="Get to know about who we are and what we do"
            className="[&_p]:text-xs [&_p]:sm:text-sm"
          />
        </div>
      </div>
      )}

      <div className={`relative z-10 mx-auto max-w-[1420px] px-6 sm:px-10 sm:py-24 ${showBanner ? 'py-16' : 'pb-16 pt-4'}`}>
        {/* Halftone dot overlay — left side fading right */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-[120px]"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(199,219,244,0.4) 1.5px, transparent 1.5px)',
            backgroundSize: '20px 20px',
            maskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
          }}
        />

        <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="font-['Unbounded'] text-[26px] font-semibold text-[#ecf2ff] sm:text-[30px]">
              Your Safety Partner
            </h3>
            <div className="mt-8 space-y-6 text-lg leading-loose text-[#c7dbf4]">
              <p>
                <span className="font-semibold text-[#fa7304]">African Occupational Safety (Afriosh)</span>{' '}
                recently emerged from a shared vision among a group of experienced professionals who
                recognized the growing need for specialized occupational safety and health expertise in
                the ever-evolving global workforce. As industries continue to face new challenges and
                regulatory changes, there was a clear demand for a training and consulting institute that
                could provide both{' '}
                <strong className="font-bold text-white">in-depth knowledge and practical solutions</strong>{' '}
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

          <div className="relative mx-auto w-full max-w-[478px]">
            {/* Top-right corner dots */}
            <div
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-6 z-10 h-28 w-32"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(199,219,244,0.6) 2px, transparent 2px)',
                backgroundSize: '14px 14px',
              }}
            />

            <div className="flex flex-col gap-4">
              {/* Top panel — full width, upper crop */}
              <div className="h-[230px] w-full overflow-hidden rounded-[15px] shadow-xl">
                <img
                  src={assets.aboutImage}
                  alt="Afriosh professionals in discussion"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              {/* Bottom panel — shifted right, lower crop */}
              <div className="ml-14 h-[185px] overflow-hidden rounded-[15px] shadow-xl">
                <img
                  src={assets.aboutImage}
                  alt=""
                  aria-hidden
                  className="h-full w-full object-cover object-bottom"
                />
              </div>
            </div>

            {/* Bottom-left corner dots */}
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-6 -left-6 z-10 h-28 w-28"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(199,219,244,0.6) 2px, transparent 2px)',
                backgroundSize: '14px 14px',
              }}
            />
          </div>
        </div>

        <div className="mt-20 grid gap-8 lg:grid-cols-3">
          <ValueCard number="01." title="Mission">
            <p>
              To provide expert training and consulting services that promote occupational health and
              safety standards. We are dedicated to empowering organizations to protect their workforce,
              reduce risks, and cultivate a culture of safety that results in sustainable operational
              success.
            </p>
          </ValueCard>
          <ValueCard number="02." title="Vision">
            <p>
              To create a world where every workplace is safe, healthy, and conducive to the well-being
              of all employees.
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
