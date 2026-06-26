import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { NetworkingPageHero } from '../components/networking/NetworkingPageHero.jsx'
import { NetworkingForms } from '../components/networking/NetworkingForms.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

export function NetworkingPage() {
  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <NetworkingPageHero />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="relative px-6 sm:px-10">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-2.5 bg-[#e2eaf4]" aria-hidden />

          <Reveal onMount delay={0}>
            <h2 className="font-display text-[22px] font-bold tracking-wide text-white sm:text-[26px]">
              Join the HSE Professional Network
            </h2>
          </Reveal>
          <Reveal onMount delay={80}>
            <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-info">
              Career Opportunities — Connecting Talent with Industry
            </p>
          </Reveal>
          <Reveal onMount delay={160} className="mt-7 max-w-none text-[15px] leading-relaxed text-sky/85">
            <p>
              Whether you are a seasoned HSE professional seeking your next opportunity, or an
              organisation looking to strengthen your safety team, our networking platform connects
              qualified occupational health and safety talent with the right employers across Africa.
            </p>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <NetworkingForms />
      </Reveal>

      <Footer />
    </div>
  )
}
