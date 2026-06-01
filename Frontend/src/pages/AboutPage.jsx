import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { PageHero } from '../components/ui/PageHero.jsx'
import { PageIntro } from '../components/ui/PageIntro.jsx'
import { AboutSection } from '../components/AboutSection.jsx'
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx'
import { TeamSection } from '../components/TeamSection.jsx'
import { assets } from '../constants/figmaAssets.js'

const quickLinks = [
  { label: 'Training Services', to: '/training-services' },
  { label: 'Consulting Services', to: '/consulting-services' },
  { label: 'Networking', to: '/networking' },
  { label: 'Contact Us', to: '/contact' },
]

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <PageHero
          title="About Us"
          subtitle="Get to know about who we are and what we do"
          imageSrc={assets.aboutHero}
          imageClassName="object-[center_30%]"
        />
        <Navbar variant="overlay" />
      </div>

      <PageIntro title="Who we are">
        <p>
          African Occupational Safety (Afriosh) is a training and consulting institute built by
          experienced professionals who understand the real challenges of workplace safety across
          Africa.
        </p>
        <p>
          From certified training programs to tailored consulting and networking for recruiters and
          job seekers, we help organizations protect people, meet regulations, and build lasting
          safety cultures.
        </p>
      </PageIntro>

      <AboutSection showBanner={false} />

      <section className="border-t border-white/10 bg-[#07117a]/40">
        <div className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 lg:py-14">
          <h2 className="text-center font-['Unbounded'] text-xl font-semibold tracking-wide text-[#ecf2ff] sm:text-2xl">
            Explore our services
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {quickLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#fa7304] px-6 py-3 text-sm font-semibold text-[#e8f2ff] transition hover:bg-[#fa7304] hover:text-[#060e67]"
              >
                {link.label}
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUsSection showBanner={false} />
      <TeamSection showBanner={false} />

      <Footer />
    </div>
  )
}
