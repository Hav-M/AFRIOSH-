import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Navbar } from '../components/Navbar.jsx'
import { Hero } from '../components/Hero.jsx'
import { PartnersSection } from '../components/PartnersSection.jsx'
import { AboutSection } from '../components/AboutSection.jsx'
import { WhatWeOfferSection } from '../components/WhatWeOfferSection.jsx'
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx'
import { CtaSection } from '../components/CtaSection.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingEnrollmentDrawer } from '../components/training/TrainingEnrollmentDrawer.jsx'
import { ConsultingEnquiryDrawer } from '../components/consulting/ConsultingEnquiryDrawer.jsx'

export function HomePage() {
  const [trainingDrawerOpen, setTrainingDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState(null)
  const [drawerModes, setDrawerModes] = useState(null)
  const [drawerServiceId, setDrawerServiceId] = useState(null)

  const [consultingDrawerOpen, setConsultingDrawerOpen] = useState(false)
  const [consultingMode, setConsultingMode] = useState(null)
  const [consultingModes, setConsultingModes] = useState(null)
  const [consultingServiceId, setConsultingServiceId] = useState(null)

  const location = useLocation()
  const navigate = useNavigate()

  // Open the training drawer when navigated here with router state (then clear it).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!location.state?.openTrainingDrawer) return
    setTrainingDrawerOpen(true)
    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])
  /* eslint-enable react-hooks/set-state-in-effect */

  function openDrawer(mode = null, modes = null, serviceId = null, type = 'training') {
    if (type === 'consulting') {
      setConsultingMode(mode)
      setConsultingModes(modes)
      setConsultingServiceId(serviceId)
      setConsultingDrawerOpen(true)
    } else {
      setDrawerMode(mode)
      setDrawerModes(modes)
      setDrawerServiceId(serviceId)
      setTrainingDrawerOpen(true)
    }
  }

  return (
    <div className="bg-navy">
      <Navbar onGetCertified={() => openDrawer()} />
      <Hero onGetCertified={() => openDrawer()} />
      <PartnersSection onGetCertified={() => openDrawer()} />
      <AboutSection />
      <WhatWeOfferSection onGetCertified={openDrawer} />
      <WhyChooseUsSection />
      {/* Team section — hidden temporarily */}
      <CtaSection />
      <Footer />
      <TrainingEnrollmentDrawer
        open={trainingDrawerOpen}
        onClose={() => setTrainingDrawerOpen(false)}
        defaultMode={drawerMode}
        availableModes={drawerModes}
        defaultServiceId={drawerServiceId}
      />
      <ConsultingEnquiryDrawer
        open={consultingDrawerOpen}
        onClose={() => setConsultingDrawerOpen(false)}
        defaultMode={consultingMode}
        availableModes={consultingModes}
        defaultServiceId={consultingServiceId}
      />
    </div>
  )
}
