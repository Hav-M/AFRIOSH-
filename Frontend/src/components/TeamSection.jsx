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

function TeamMember({ member }) {
  const imageLeft = member.imageSide === 'left'

  const photo = (
    <div className="relative w-full shrink-0 lg:w-[400px]">
      {/* Offset decorative border */}
      <div
        className={`absolute h-full w-full rounded-[28px] border border-[#fa7304]/20 transition-transform ${
          imageLeft ? 'translate-x-5 translate-y-5' : '-translate-x-5 translate-y-5'
        }`}
      />

      {/* Photo card */}
      <div className="relative overflow-hidden rounded-[28px] shadow-[0_40px_80px_rgba(0,0,0,0.65)]">
        <img
          src={assets.teamPhoto}
          alt={member.name}
          className="aspect-[4/5] w-full object-cover"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e67] via-[#060e67]/20 to-transparent" />

        {/* Name plate */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="h-[1.5px] w-7 bg-[#fa7304]" />
            <span className="text-[9px] font-black uppercase tracking-[0.28em] text-[#fa7304]">
              {member.roles[0]}
            </span>
          </div>
          <h3 className="font-['Unbounded'] text-[22px] font-bold leading-tight text-white">
            {member.name}
          </h3>
        </div>

        {/* Top-right decorative ring */}
        <div className="absolute right-6 top-6 flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-sm">
          <div className="size-2 rounded-full bg-[#fa7304]" />
        </div>
      </div>
    </div>
  )

  const content = (
    <div className={`flex flex-1 flex-col gap-7 ${!imageLeft ? 'lg:items-end' : ''}`}>

      {/* Role pills */}
      <div className={`flex flex-wrap gap-2 ${!imageLeft ? 'lg:justify-end' : ''}`}>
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
      <p className={`text-[15px] leading-[1.9] text-[#b8cfe8] ${!imageLeft ? 'lg:text-right' : ''}`}>
        {member.bio}
      </p>

      {/* Credentials */}
      <div>
        <p
          className={`mb-3 text-[9px] font-black uppercase tracking-[0.24em] text-white/25 ${
            !imageLeft ? 'lg:text-right' : ''
          }`}
        >
          Credentials &amp; Certifications
        </p>
        <div className={`flex flex-wrap gap-2 ${!imageLeft ? 'lg:justify-end' : ''}`}>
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
      <div
        className={`rounded-2xl bg-white/[0.025] p-6 ${
          imageLeft
            ? 'border-l-2 border-[#fa7304]/60'
            : 'border-r-2 border-[#fa7304]/60 lg:text-right'
        }`}
      >
        <h4 className="font-['Unbounded'] text-[13px] font-bold text-[#fa7304]">
          {member.experienceTitle}
        </h4>
        <p className="mt-3 text-sm leading-relaxed text-[#c7dbf4]/70">
          {member.experienceText}
        </p>
      </div>

      {/* Social links */}
      <div className={`flex gap-3 ${!imageLeft ? 'lg:justify-end' : ''}`}>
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
  )

  return (
    <article
      className={`flex flex-col gap-14 lg:items-center ${
        imageLeft ? 'lg:flex-row' : 'lg:flex-row-reverse'
      }`}
    >
      {photo}
      {content}
    </article>
  )
}

export function TeamSection({ showBanner = true }) {
  return (
    <section
      id="team"
      className="relative w-full overflow-hidden bg-[#060e67]"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-[#fa7304]/[0.06] blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-[500px] w-[500px] rounded-full bg-[#fa7304]/[0.04] blur-[150px]" />

      {showBanner && (
        <SectionBanner
          image={assets.aboutBanner}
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
        <div className="space-y-28">
          {teamMembers.map((member, index) => (
            <div key={member.name}>
              {index > 0 && (
                <div className="mb-28 flex items-center gap-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
                  <div className="flex items-center gap-2">
                    <div className="size-1 rounded-full bg-[#fa7304]/40" />
                    <div className="size-1.5 rounded-full bg-[#fa7304]/70" />
                    <div className="size-1 rounded-full bg-[#fa7304]/40" />
                  </div>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
                </div>
              )}
              <TeamMember member={member} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
