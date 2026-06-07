import { SectionBanner } from './ui/SectionBanner.jsx'
import { assets } from '../constants/figmaAssets.js'

const teamMembers = [
  {
    name: 'Moges M. Temma',
    credentials: ['TSP®', 'CertIOSH', 'IDipNEBOSH', 'FIIRSM', 'PCQI'],
    roles: ['General Manager', 'Lead Consultant', 'Trainer'],
    imageSide: 'left',
    bio: 'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
    experienceTitle: "Moges M. Temma's Experience",
    experienceText:
      'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
  },
  {
    name: 'Bekalu M. Tasew',
    credentials: ['CertIOSH', 'IDipNEBOSH', 'TSP', 'TOPGEAR Certified'],
    roles: ['Deputy General Manager', 'Chief Consultant', 'Trainer'],
    imageSide: 'right',
    bio: 'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
    experienceTitle: "Bekalu M. Tasew's Experience",
    experienceText:
      'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
  },
]

const SOCIALS = [
  {
    label: 'LinkedIn',
    svg: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'Twitter',
    svg: (
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    ),
  },
  {
    label: 'Facebook',
    svg: (
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    ),
  },
]

function TeamMember({ member, index }) {
  const imageLeft = member.imageSide === 'left'
  const num = String(index + 1).padStart(2, '0')

  return (
    <article className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-20">

      {/* ── Photo column ── */}
      <div className={`relative ${!imageLeft ? 'lg:order-2' : ''}`}>

        {/* Offset decorative border */}
        <div
          className={`pointer-events-none absolute inset-0 rounded-[28px] border border-[#fa7304]/20 transition-transform duration-500 ${
            imageLeft ? 'translate-x-4 translate-y-4' : '-translate-x-4 translate-y-4'
          }`}
        />

        {/* Photo card */}
        <div className="relative overflow-hidden rounded-[28px] shadow-[0_32px_72px_rgba(0,0,0,0.6)]">
          <img
            src={assets.teamPhoto}
            alt={member.name}
            className="aspect-[4/5] w-full object-cover object-top"
          />

          {/* Bottom gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#02041e] via-[#060e67]/35 to-transparent" />

          {/* Number badge — top left */}
          <div className="absolute left-5 top-5 flex size-10 items-center justify-center rounded-xl bg-[#fa7304] shadow-[0_4px_14px_rgba(250,115,4,0.5)]">
            <span className="font-['Unbounded'] text-[12px] font-black text-white">{num}</span>
          </div>

          {/* Cert count — top right */}
          <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 backdrop-blur-sm">
            <span className="text-[10px] font-bold text-[#fa7304]">{member.credentials.length}</span>
            <span className="text-[10px] text-white/50">Certs</span>
          </div>

          {/* Name plate */}
          <div className="absolute bottom-0 left-0 right-0 p-7">
            <div className="mb-2 flex items-center gap-2.5">
              <div className="h-[1.5px] w-5 bg-[#fa7304]" />
              <span className="text-[9px] font-black uppercase tracking-[0.28em] text-[#fa7304]">
                {member.roles[0]}
              </span>
            </div>
            <h3 className="font-['Unbounded'] text-[22px] font-bold leading-tight text-white">
              {member.name}
            </h3>
          </div>
        </div>
      </div>

      {/* ── Content column ── */}
      <div className={`relative flex flex-col gap-6 ${!imageLeft ? 'lg:order-1' : ''}`}>

        {/* Background watermark number */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-4 -top-8 select-none font-['Unbounded'] text-[130px] font-black leading-none"
          style={{ color: 'rgba(255,255,255,0.03)' }}
        >
          {num}
        </span>

        {/* Role pills */}
        <div className="flex flex-wrap gap-2">
          {member.roles.map((role) => (
            <span
              key={role}
              className="rounded-full border border-[#fa7304]/30 bg-[#fa7304]/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#fa7304]"
            >
              {role}
            </span>
          ))}
        </div>

        {/* Bio */}
        <p className="text-[15px] leading-[1.85] text-[#b8cfe8]/80">
          {member.bio}
        </p>

        {/* Thin divider */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/8" />
          <div className="size-1 rounded-full bg-[#fa7304]/50" />
          <div className="h-px w-6 bg-white/8" />
        </div>

        {/* Credentials */}
        <div>
          <p className="mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-white/25">
            Credentials &amp; Certifications
          </p>
          <div className="flex flex-wrap gap-2">
            {member.credentials.map((cred) => (
              <span
                key={cred}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide text-white/65"
              >
                {cred}
              </span>
            ))}
          </div>
        </div>

        {/* Experience block */}
        <div className="rounded-2xl border-l-2 border-[#fa7304]/55 bg-white/[0.025] p-6">
          <h4 className="font-['Unbounded'] text-[12px] font-bold text-[#fa7304]">
            {member.experienceTitle}
          </h4>
          <p className="mt-3 text-[13px] leading-relaxed text-[#c7dbf4]/65">
            {member.experienceText}
          </p>
        </div>

        {/* Social links */}
        <div className="flex gap-2.5">
          {SOCIALS.map(({ label, svg }) => (
            <a
              key={label}
              href="#"
              aria-label={label}
              className="flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/35 transition-all duration-300 hover:border-[#fa7304]/50 hover:bg-[#fa7304]/15 hover:text-[#fa7304]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {svg}
              </svg>
            </a>
          ))}
        </div>

      </div>
    </article>
  )
}

export function TeamSection({ showBanner = true }) {
  return (
    <section
      id="team"
      className="relative w-full overflow-hidden bg-[#060e67]"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.022) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-[#fa7304]/[0.06] blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-[500px] w-[500px] rounded-full bg-[#fa7304]/[0.04] blur-[150px]" />

      {showBanner && (
        <SectionBanner
          image="/team.png"
          objectPosition="center top"
          eyebrow="THE PEOPLE BEHIND THE WORK"
          title="MEET OUR EXPERIENCED TEAM"
          description="Certified safety professionals dedicated to raising industry standards across Africa."
          number="04"
        />
      )}

      <div
        className={`relative mx-auto max-w-[1300px] px-6 sm:px-12 ${
          showBanner ? 'pb-24 pt-20' : 'pb-24 pt-8'
        }`}
      >
        <div className="space-y-20 lg:space-y-28">
          {teamMembers.map((member, index) => (
            <div key={member.name}>
              {index > 0 && (
                <div className="mb-20 flex items-center gap-4 lg:mb-28">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  <div className="flex items-center gap-2">
                    <div className="size-1 rounded-full bg-[#fa7304]/30" />
                    <div className="size-1.5 rounded-full bg-[#fa7304]/60" />
                    <div className="size-1 rounded-full bg-[#fa7304]/30" />
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                </div>
              )}
              <TeamMember member={member} index={index} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
