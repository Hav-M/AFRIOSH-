import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Navbar } from '../components/Navbar.jsx'
import { Hero } from '../components/Hero.jsx'
import { PartnersSection } from '../components/PartnersSection.jsx'
import { AboutSection } from '../components/AboutSection.jsx'
import { WhatWeOfferSection } from '../components/WhatWeOfferSection.jsx'
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx'
import { TeamSection } from '../components/TeamSection.jsx'
import { CtaSection } from '../components/CtaSection.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'

export function HomePage() {
  const [trainingDrawerOpen, setTrainingDrawerOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!location.state?.openTrainingDrawer) return

    setTrainingDrawerOpen(true)
    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  return (
    <div className="bg-[#060e67]">
      <Navbar onGetCertified={() => setTrainingDrawerOpen(true)} />
      <Hero onGetCertified={() => setTrainingDrawerOpen(true)} />
      <PartnersSection onGetCertified={() => setTrainingDrawerOpen(true)} />
      <AboutSection />
      <WhatWeOfferSection onGetCertified={() => setTrainingDrawerOpen(true)} />
      <WhyChooseUsSection />
      <TeamSection />
      <CtaSection />
      <Footer />
      <TrainingEnrollmentDrawer open={trainingDrawerOpen} onClose={() => setTrainingDrawerOpen(false)} />
    </div>
  )
}
