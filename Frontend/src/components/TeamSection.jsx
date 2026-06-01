import { Check } from 'lucide-react'
import { SectionHeader } from './ui/SectionHeader.jsx'
import { assets } from '../constants/figmaAssets.js'

const teamMembers = [
  {
    name: 'Moges M. Temma',
    credentials: 'TSP®, CertIOSH, IDipNEBOSH, FIIRSM, PCQI',
    roles: ['General Manager', 'Lead consultant', 'Trainer'],
    imageSide: 'left',
    bio: 'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
    experienceTitle: "Moges M. Temma's Experience",
  },
  {
    name: 'Bekalu M. Tasew',
    credentials: 'CertIOSH, IDipNEBOSH, TSP, TOPGEAR certified defensive driving trainer',
    roles: ['Deputy General Manager', 'Chief Consultant', 'Trainer'],
    imageSide: 'right',
    bio: 'Our trainers are multilingual, which allows for effective communication and training delivery in various local languages, ensuring comprehension and engagement from all participants.',
    experienceTitle: "Bekalu M. Tasew's Experience",
  },
]

function SocialLinks() {
  return (
    <div className="flex gap-4">
      {['Facebook', 'LinkedIn', 'Twitter'].map((label) => (
        <a
          key={label}
          href="#"
          aria-label={label}
          className="grid size-8 place-items-center rounded bg-[#fa7304]/20 text-[#fa7304] transition hover:bg-[#fa7304] hover:text-white"
        >
          <span className="text-xs font-bold">{label[0]}</span>
        </a>
      ))}
    </div>
  )
}

function TeamMember({ member }) {
  const imageFirst = member.imageSide === 'left'

  const imageBlock = (
    <div className="relative w-full max-w-[408px] shrink-0">
      <div className="relative overflow-hidden rounded-t-[30px]">
        <img src={assets.teamPhoto} alt={member.name} className="aspect-[408/491] w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#060e67]/20 to-[#060e67]" />
      </div>
      <ul className="absolute bottom-6 left-6 space-y-2">
        {member.roles.map((role) => (
          <li key={role} className="flex items-center gap-3 font-['Unbounded'] text-lg font-semibold text-[#f5f5f5]">
            <Check className="size-6 shrink-0 text-[#fa7304]" strokeWidth={3} />
            {role}
          </li>
        ))}
      </ul>
    </div>
  )

  const contentBlock = (
    <div className={`flex-1 ${imageFirst ? '' : 'lg:text-right'}`}>
      <h3 className="font-['Unbounded'] text-[30px] font-medium text-[#fa7304]">{member.name}</h3>
      <p className={`mt-3 text-xl text-[#e8f2ff] ${imageFirst ? '' : 'lg:ml-auto lg:max-w-xl'}`}>
        {member.credentials}
      </p>
      <p className={`mt-6 max-w-3xl text-base leading-relaxed text-[#c7dbf4] ${imageFirst ? '' : 'lg:ml-auto'}`}>
        {member.bio}
      </p>
      <div className={`mt-6 ${imageFirst ? '' : 'lg:flex lg:justify-end'}`}>
        <SocialLinks />
      </div>
      <h4 className={`mt-10 font-['Unbounded'] text-2xl font-medium text-[#fa7304] ${imageFirst ? '' : 'lg:text-right'}`}>
        {member.experienceTitle}
      </h4>
      <p className={`mt-4 max-w-3xl text-base text-[#ecf2ff] ${imageFirst ? '' : 'lg:ml-auto'}`}>
        {member.bio}
      </p>
    </div>
  )

  return (
    <article
      className={`flex flex-col gap-12 lg:items-center ${
        imageFirst ? 'lg:flex-row' : 'lg:flex-row-reverse'
      }`}
    >
      {imageBlock}
      {contentBlock}
    </article>
  )
}

export function TeamSection({ showBanner = true }) {
  return (
    <section id="team" className="w-full bg-[#060e67]">
      {showBanner && (
      <div className="relative h-[203px] w-full overflow-hidden">
        <img src={assets.aboutBanner} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(0.73deg, rgb(6, 14, 103) 19.7%, rgba(6, 14, 103, 0.77) 65.3%, rgba(6, 14, 103, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 flex h-full items-center justify-center px-6">
          <SectionHeader
            title="MEET OUR EXPEREINCED TEAM"
            subtitle="Get to know about who we are and what we do"
            className="[&_h2]:text-[44px]"
          />
        </div>
      </div>
      )}

      <div className={`mx-auto max-w-[1420px] space-y-24 px-6 sm:px-10 sm:py-24 ${showBanner ? 'py-16' : 'pb-16 pt-4'}`}>
        {teamMembers.map((member, index) => (
          <div key={member.name}>
            {index > 0 && <hr className="mb-24 border-white/15" />}
            <TeamMember member={member} />
          </div>
        ))}
      </div>
    </section>
  )
}
