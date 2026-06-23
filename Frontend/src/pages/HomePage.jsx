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
import { startPublicTrainingEnrollment, isOnlineDeliveryMode } from '../lib/trainingEnrollmentFlow.js'
import { useAuth } from '../context/AuthContext.jsx'

export function HomePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [trainingDrawerOpen, setTrainingDrawerOpen] = useState(false)
  const [drawerDefaultMode, setDrawerDefaultMode] = useState('classroom')
  const [drawerModes, setDrawerModes] = useState(null)
  const [drawerServiceId, setDrawerServiceId] = useState(null)

  const [consultingDrawerOpen, setConsultingDrawerOpen] = useState(false)
  const [consultingMode, setConsultingMode] = useState(null)
  const [consultingModes, setConsultingModes] = useState(null)
  const [consultingServiceId, setConsultingServiceId] = useState(null)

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
      return
    }

    if (isOnlineDeliveryMode(mode)) {
      startPublicTrainingEnrollment({
        mode,
        modes,
        serviceId,
        isAuthenticated,
        navigate,
        openClassroomDrawer: () => {},
      })
      return
    }

    setDrawerDefaultMode(mode || 'classroom')
    setDrawerModes(modes)
    setDrawerServiceId(serviceId)
    setTrainingDrawerOpen(true)
  }

  return (
    <div className="bg-navy">
      <Navbar onGetCertified={() => openDrawer()} />
      <Hero onGetCertified={() => openDrawer()} />
      <PartnersSection onGetCertified={() => openDrawer()} />
      <AboutSection />
      <WhatWeOfferSection onGetCertified={openDrawer} />
      <WhyChooseUsSection />
      <CtaSection />
      <Footer />
      <TrainingEnrollmentDrawer
        open={trainingDrawerOpen}
        onClose={() => setTrainingDrawerOpen(false)}
        defaultMode={drawerDefaultMode}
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
