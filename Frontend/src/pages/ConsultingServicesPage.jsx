import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { PageHero } from '../components/ui/PageHero.jsx'
import { ServiceCard } from '../components/ui/ServiceCard.jsx'
import { ConsultingEnquiryDrawer } from '../components/consulting/ConsultingEnquiryDrawer.jsx'
import { assets } from '../constants/figmaAssets.js'
import { consultingCatalog } from '../constants/serviceCatalog.js'

export function ConsultingServicesPage() {
  const [showFilter, setShowFilter] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerMode, setDrawerMode] = useState(null)
  const [drawerModes, setDrawerModes] = useState(null)
  const [drawerServiceId, setDrawerServiceId] = useState(null)

  function openDrawer(mode = null, modes = null, serviceId = null) {
    setDrawerMode(mode)
    setDrawerModes(modes)
    setDrawerServiceId(serviceId)
    setDrawerOpen(true)
  }

  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <PageHero
          title="Consulting Services"
          subtitle="Get to know about who we are and what we do"
          imageSrc={assets.consultingHero}
          imageClassName="object-[center_5%]"
        />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="relative px-6 sm:px-10">
          <div
            className="pointer-events-none absolute bottom-0 left-0 top-0 w-2.5 bg-[#e2eaf4]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute bottom-0 right-0 top-0 w-2.5 bg-[#e2eaf4]"
            aria-hidden
          />

          <h2 className="text-center font-['Unbounded'] text-[25px] font-bold tracking-wide text-white">
            Explore all our consulting services
          </h2>
          <div className="mx-auto mt-8 max-w-4xl space-y-6 text-base leading-relaxed text-[#c7dbf4]">
            <p>
              We advance occupational safety and health standards by supporting organizations,
              workers, and institutions to prevent injuries, protect wellbeing, and build safer
              workplaces across Africa.
            </p>
            <p>
              Our consulting team delivers practical audits, risk assessments, and management
              systems support — from HAZOP studies and health &amp; safety management to fire risk
              reviews and equipment inspection programs tailored to your operations.
            </p>
          </div>
        </div>

        <div className="mt-10 px-6 sm:px-10">
          <button
            type="button"
            onClick={() => setShowFilter((v) => !v)}
            className="inline-flex h-[38px] items-center gap-3 rounded-[18px] bg-[#0d277d] pl-3 pr-5 text-base text-white transition hover:bg-[#0d277d]/90"
          >
            <span className="grid size-10 place-items-center">
              <SlidersHorizontal size={20} />
            </span>
            Filter
          </button>
          {showFilter && (
            <p className="mt-3 text-sm text-[#c7dbf4]">Filter options coming soon.</p>
          )}
        </div>

        <div className="mt-10 grid gap-6 px-6 sm:grid-cols-2 sm:px-10 xl:grid-cols-4">
          {consultingCatalog.map((service) => (
            <ServiceCard
              key={service.id}
              id={service.id}
              type="consulting"
              title={service.title}
              titleLines={service.titleLines}
              image={service.image}
              showHazardIcon={service.showHazardIcon}
              overlayOpacity={service.overlayOpacity}
              onRegister={openDrawer}
              detail={{
                duration: service.duration,
                level: service.level,
                keyPoints: service.keyPoints,
                deliveryModes: service.deliveryModes,
              }}
            />
          ))}
        </div>
      </section>

      <Footer />

      <ConsultingEnquiryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        defaultMode={drawerMode}
        availableModes={drawerModes}
        defaultServiceId={drawerServiceId}
      />
    </div>
  )
}
