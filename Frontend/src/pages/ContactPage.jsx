import { MapPin } from 'lucide-react'
import { Navbar } from '../components/Navbar.jsx'
import { Footer } from '../components/Footer.jsx'
import { ContactPageHero } from '../components/contact/ContactPageHero.jsx'
import { ContactInfo } from '../components/contact/ContactInfo.jsx'
import { ContactForm } from '../components/contact/ContactForm.jsx'

function MapPlaceholder() {
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/8"
      style={{ background: 'rgba(255,255,255,0.03)' }}
    >
      {/* Top accent */}
      <div className="absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#60a5fa]/40 to-transparent" />

      <div className="flex min-h-[220px] flex-col items-center justify-center gap-5 px-6 py-12 text-center sm:min-h-[260px]">
        {/* Pin icon with glow */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-0 scale-150 rounded-full bg-[#fa7304]/15 blur-xl" aria-hidden />
          <div
            className="relative flex size-14 items-center justify-center rounded-2xl"
            style={{ background: 'rgba(250,115,4,0.15)' }}
          >
            <MapPin size={24} className="text-[#fa7304]" />
          </div>
        </div>

        <div>
          <p className="font-['Unbounded'] text-[15px] font-bold text-white">
            Addis Ababa, Ethiopia
          </p>
          <p className="mt-2 max-w-[360px] text-[13px] leading-relaxed text-white/40">
            Interactive map coming soon. In the meantime, reach us directly via phone or email — we're always available.
          </p>
        </div>

        {/* Coordinates badge */}
        <div
          className="rounded-full border border-white/8 px-4 py-1.5"
          style={{ background: 'rgba(255,255,255,0.04)' }}
        >
          <span className="text-[11px] font-mono font-semibold text-white/30">
            9.0320° N, 38.7469° E
          </span>
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  return (
    <div className="min-h-screen bg-[#060e67]">
      <div className="relative w-full">
        <ContactPageHero />
        <Navbar variant="overlay" />
      </div>

      <section className="mx-auto max-w-[1420px] px-6 py-12 sm:px-10 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-12">
          <ContactInfo />
          <ContactForm />
        </div>

        <div className="mt-10">
          <MapPlaceholder />
        </div>
      </section>

      <Footer />
    </div>
  )
}
