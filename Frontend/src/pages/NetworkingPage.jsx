import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { PageHero } from '../components/ui/PageHero.jsx'
import { NetworkingSection } from '../components/networking/NetworkingSection.jsx'
import { assets } from '../constants/figmaAssets.js'
import { recruiterFields, jobSeekerFields } from '../constants/networkingForms.js'

export function NetworkingPage() {
  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <PageHero
          title="Networking"
          subtitle="Get to know about who we are and what we do"
          imageSrc={assets.networkingHero}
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
            Explore all our networking opportunities
          </h2>
          <div className="mx-auto mt-8 max-w-4xl space-y-6 text-center text-base leading-relaxed text-[#c7dbf4]">
            <p>
              We advance occupational safety and health standards by supporting organizations,
              workers, and institutions to prevent injuries, protect wellbeing, and build safer
              workplaces across Africa.
            </p>
            <p>
              Whether you are hiring HSE talent or seeking your next role in occupational safety,
              use the forms below to connect with opportunities across our professional network.
            </p>
          </div>
        </div>
      </section>

      <NetworkingSection
        type="recruiter"
        title="RECRUITER"
        description="Please fill out the detail to post a new job."
        fields={recruiterFields}
        formVariant="dark"
      />

      <div className="mx-auto hidden max-w-[1420px] border-t border-[rgba(72,81,185,0.25)] px-8 lg:block" />

      <NetworkingSection
        type="jobSeeker"
        title="JOB SEEKER"
        description="Please fill out the detail to connect with opportunities worldwide."
        fields={jobSeekerFields}
        formVariant="light"
      />

      <Footer />
    </div>
  )
}
