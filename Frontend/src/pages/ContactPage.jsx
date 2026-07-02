import { MapPin } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { ContactPageHero } from '../components/contact/ContactPageHero.jsx'
import { ContactInfo } from '../components/contact/ContactInfo.jsx'
import { ContactForm } from '../components/contact/ContactForm.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

const MAP_LAT = 9.0151629
const MAP_LNG = 38.746196
const MAP_LINK = 'https://maps.app.goo.gl/V7s6FjeTkDuVPhcA8'
// Satellite view embed (t=k) — no API key required
const MAP_EMBED_SRC = `https://www.google.com/maps?q=${MAP_LAT},${MAP_LNG}&t=k&z=17&hl=en&output=embed`

function LocationMap() {
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/8"
      style={{ background: 'rgba(255,255,255,0.03)' }}
    >
      {/* Top accent */}
      <div className="absolute left-0 right-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-info/40 to-transparent" />

      <iframe
        title="Afriosh location on Google Maps"
        src={MAP_EMBED_SRC}
        className="block h-[320px] w-full border-0 sm:h-[400px]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />

      {/* Address overlay */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:left-5 sm:right-5">
        <div
          className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 backdrop-blur-md"
          style={{ background: 'rgba(6,12,24,0.72)' }}
        >
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'rgba(250,115,4,0.15)' }}
          >
            <MapPin size={18} className="text-accent" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-[14px] font-bold text-white">
              Addis Ababa, Ethiopia
            </p>
            <p className="text-[11px] font-mono font-semibold text-white/55">
              {MAP_LAT}° N, {MAP_LNG}° E
            </p>
          </div>
        </div>

        <a
          href={MAP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto rounded-full border border-white/10 px-4 py-2 text-[12px] font-semibold text-white backdrop-blur-md transition-colors hover:border-accent/50 hover:text-accent"
          style={{ background: 'rgba(6,12,24,0.72)' }}
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  )
}

export function ContactPage() {
  return (
    <div className="min-h-screen bg-navy">
      <div className="relative w-full">
        <ContactPageHero />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
          <Reveal direction="left">
            <ContactInfo />
          </Reveal>
          <Reveal direction="right" delay={80}>
            <ContactForm />
          </Reveal>
        </div>

        <Reveal className="mt-10" delay={160}>
          <LocationMap />
        </Reveal>
      </section>

      <Footer />
    </div>
  )
}
