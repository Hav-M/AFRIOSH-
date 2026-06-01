import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { TrainingPageHero } from '../components/training/TrainingPageHero.jsx'
import { ServiceCard } from '../components/ui/ServiceCard.jsx'
import { trainingCourses } from '../constants/trainingCourses.js'

export function TrainingServicesPage() {
  const [showFilter, setShowFilter] = useState(false)

  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <TrainingPageHero />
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

          <h2 className="font-['Unbounded'] text-[25px] font-bold tracking-wide text-white">
            Explore all our trainings
          </h2>
          <div className="mt-8 max-w-none space-y-6 text-base leading-relaxed text-[#c7dbf4]">
            <p>
              We advance occupational safety and health standards by supporting organizations,
              workers, and institutions to prevent injuries, protect wellbeing, and build safer
              workplaces across Africa.
            </p>
            <p>
              Browse our certified training programs below — from hazard identification and fire
              safety to emergency response and OH&S management — and register to strengthen your
              team&apos;s safety culture.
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
          {trainingCourses.map((course) => (
            <ServiceCard key={course.id} title={course.title} image={course.image} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
