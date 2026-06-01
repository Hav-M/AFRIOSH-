import { Navbar } from '../components/Navbar.jsx'
import { Hero } from '../components/Hero.jsx'
import { PartnersSection } from '../components/PartnersSection.jsx'
import { AboutSection } from '../components/AboutSection.jsx'
import { WhatWeOfferSection } from '../components/WhatWeOfferSection.jsx'
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx'
import { TeamSection } from '../components/TeamSection.jsx'
import { CtaSection } from '../components/CtaSection.jsx'
import { Footer } from '../components/Footer.jsx'

export function HomePage() {
  return (
    <div className="bg-[#060e67]">
      <Navbar />
      <Hero />
      <PartnersSection />
      <AboutSection />
      <WhatWeOfferSection />
      <WhyChooseUsSection />
      <TeamSection />
      <CtaSection />
      <Footer />
    </div>
  )
}
