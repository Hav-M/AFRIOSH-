import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { PageHero } from '../components/ui/PageHero.jsx'
import { PageIntro } from '../components/ui/PageIntro.jsx'
import { ContactInfo } from '../components/contact/ContactInfo.jsx'
import { ContactForm } from '../components/contact/ContactForm.jsx'
import { assets } from '../constants/figmaAssets.js'

export function ContactPage() {
  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <PageHero
          title="Contact Us"
          subtitle="We are here to help with training, consulting, and safety solutions"
          imageSrc={assets.contactHero}
          imageClassName="object-[center_40%]"
        />
        <Navbar variant="overlay" />
      </div>

      <PageIntro title="Reach our team">
        <p>
          Whether you need to register for a course, request a consulting assessment, or ask about
          partnerships, send us a message or call directly. We serve organizations across Ethiopia
          and the wider African region.
        </p>
        <p>
          For urgent safety matters at your site, mention it in your subject line so we can
          prioritize your request.
        </p>
      </PageIntro>

      <section className="mx-auto max-w-[1420px] px-4 pb-16 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
          <ContactInfo />
          <ContactForm />
        </div>

        <div className="mt-12 overflow-hidden rounded-[23px] border border-[rgba(72,81,185,0.35)] bg-[#e8f2ff]/10">
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[320px]">
            <p className="font-['Unbounded'] text-lg font-medium text-[#ecf2ff]">Map</p>
            <p className="mt-3 max-w-md text-sm text-[#c7dbf4]">
              Addis Ababa, Ethiopia — embed or connect your map provider here when ready.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
