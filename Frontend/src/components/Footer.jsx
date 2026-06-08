import { Link } from 'react-router-dom'
import { ChevronRight, Phone, Mail, MapPin, Clock, ArrowRight, ShieldCheck, Globe, Award } from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'

// ── Data ──────────────────────────────────────────────────────────────────────

const companyLinks = [
  { label: 'About Afriosh',   to: '/about'   },
  { label: 'Our Team',        to: '/about'   },
  { label: 'Our Partners',    to: '/about'   },
  { label: 'Careers',         to: '/contact' },
]

const serviceLinks = [
  { label: 'Training Services',   to: '/training-services'   },
  { label: 'Consulting Services', to: '/consulting-services' },
  { label: 'Networking',          to: '/networking'          },
  { label: 'PPE Equipment',       to: '/ppe'                 },
]

const contactItems = [
  { icon: Phone,  label: 'Call Us',    lines: ['+251 98 784 5020', '+251 90 176 7779'], href: 'tel:+251987845020' },
  { icon: Mail,   label: 'Email',      lines: ['info@afriosh.com'],                     href: 'mailto:info@afriosh.com' },
  { icon: MapPin, label: 'Location',   lines: ['Addis Ababa, Ethiopia'],                href: null },
  { icon: Clock,  label: 'Hours',      lines: ['Mon – Fri: 8:00 AM – 5:00 PM', 'Sat: 8:00AM - 12:00PM'], href: null },
]

const trustBadges = [
  { icon: ShieldCheck, label: 'NEBOSH-Aligned',    sub: 'Internationally recognised curriculum'  },
  { icon: Award,       label: 'Pan-African Reach',  sub: 'Serving organisations across Africa'    },
  { icon: Globe,       label: 'ISO Standards',      sub: 'EN, ISO & ANSI certified equipment'     },
  { icon: ShieldCheck, label: '1,000+ Trained',     sub: 'Professionals across 6+ years'          },
]

const bottomLinks = [
  { label: 'Privacy Policy', href: '#'        },
  { label: 'About Us',       to:   '/about'   },
  { label: 'Contact',        to:   '/contact' },
]

// ── Sub-components ─────────────────────────────────────────────────────────────

function NavLink({ to, href, label }) {
  const cls = 'group inline-flex items-center gap-2 text-[15px] font-medium text-[#060e67]/75 transition hover:text-[#fa7304]'
  const chevron = (
    <ChevronRight
      size={14}
      className="shrink-0 text-[#fa7304]/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#fa7304]"
      aria-hidden
    />
  )
  if (to) return <Link to={to} className={cls}>{chevron}{label}</Link>
  return <a href={href ?? '#'} className={cls}>{chevron}{label}</a>
}

function SocialIcon({ href, label, children }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="grid size-9 place-items-center rounded-lg bg-[#060e67] text-white transition hover:bg-[#fa7304]"
    >
      {children}
    </a>
  )
}

// ── Footer ────────────────────────────────────────────────────────────────────

export function Footer() {
  return (
    <footer id="contact" className="w-full scroll-mt-24">

      {/* ── CTA strip ── */}
      <div
        className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #07117a 0%, #060e67 60%, #040a52 100%)' }}
      >
        {/* Dot grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(199,219,244,0.07) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* Orange glow */}
        <div className="pointer-events-none absolute right-0 top-1/2 h-40 w-72 -translate-y-1/2 rounded-full bg-[#fa7304]/10 blur-3xl" aria-hidden />

        <div className="relative mx-auto flex max-w-[1420px] flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#fa7304]/70">
              Ready to get started?
            </p>
            <h2 className="mt-2 font-['Unbounded'] text-[20px] font-bold text-white sm:text-[24px]">
              Elevate Safety at Your Organisation
            </h2>
            <p className="mt-2 max-w-[480px] text-[13px] leading-relaxed text-white/45">
              From certified training to full-site audits — our team is ready to help you build a safer, more compliant workplace.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[13px] font-bold text-white transition hover:brightness-110"
              style={{ background: '#fa7304', boxShadow: '0 4px 18px rgba(250,115,4,0.35)' }}
            >
              Talk to an Expert
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/training-services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-6 py-3 text-[13px] font-bold text-white transition hover:border-white/35 hover:bg-white/14"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main section ── */}
      <div className="bg-[#e8f2ff]">
        <div className="mx-auto max-w-[1420px] px-6 py-14 sm:px-10 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,1fr))] lg:gap-10 xl:gap-14">

            {/* Brand column */}
            <div>
              <a href="#" className="inline-block">
                <img
                  src={assets.logo}
                  alt="Afriosh"
                  className="h-[64px] w-auto max-w-[220px] object-contain object-left"
                />
              </a>
              <p className="mt-3 font-['Unbounded'] text-[13px] font-bold text-[#060e67]">
                Your Safety Partner
              </p>
              <div className="my-5 h-px w-full max-w-[280px] bg-[#060e67]/12" />
              <p className="max-w-[290px] text-[14px] leading-relaxed text-[#060e67]/65">
                Partner with experienced OHS professionals dedicated to protecting your workforce and elevating your safety standards across Africa and beyond.
              </p>

              {/* Social */}
              <div className="mt-7 flex items-center gap-3">
                <SocialIcon href="#" label="Facebook">
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </SocialIcon>
                <SocialIcon href="#" label="LinkedIn">
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </SocialIcon>
                <SocialIcon href="#" label="X / Twitter">
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </SocialIcon>
              </div>
            </div>

            {/* Company column */}
            <div>
              <h3 className="font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Company</h3>
              <div className="mt-3 h-[2px] w-8 rounded-full bg-[#fa7304]" />
              <ul className="mt-5 space-y-3">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <NavLink to={link.to} label={link.label} />
                  </li>
                ))}
              </ul>
            </div>

            {/* Services column */}
            <div>
              <h3 className="font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Services</h3>
              <div className="mt-3 h-[2px] w-8 rounded-full bg-[#fa7304]" />
              <ul className="mt-5 space-y-3">
                {serviceLinks.map((link) => (
                  <li key={link.label}>
                    <NavLink to={link.to} label={link.label} />
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact column */}
            <div>
              <h3 className="font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Contact</h3>
              <div className="mt-3 h-[2px] w-8 rounded-full bg-[#fa7304]" />
              <ul className="mt-5 space-y-4">
                {contactItems.map(({ icon: Icon, label, lines, href }) => (
                  <li key={label} className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#060e67]/8">
                      <Icon size={13} className="text-[#fa7304]" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#060e67]/40">{label}</p>
                      {lines.map((line) =>
                        href ? (
                          <a key={line} href={href} className="mt-0.5 block text-[13px] font-medium text-[#060e67]/75 transition hover:text-[#fa7304]">
                            {line}
                          </a>
                        ) : (
                          <p key={line} className="mt-0.5 text-[13px] font-medium text-[#060e67]/75">{line}</p>
                        )
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* ── Trust badges row ── */}
          <div className="mt-14 border-t border-[#060e67]/10 pt-10">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {trustBadges.map(({ icon: Icon, label, sub }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-[#060e67]/8 bg-white/60 px-4 py-3"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#060e67]/8">
                    <Icon size={16} className="text-[#fa7304]" />
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-[#060e67]">{label}</p>
                    <p className="text-[10px] leading-snug text-[#060e67]/45">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="bg-[#fa7304]">
        <div className="mx-auto flex max-w-[1420px] flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <nav aria-label="Footer legal links" className="flex flex-wrap items-center gap-x-1 gap-y-2">
            {bottomLinks.map((link, i) => (
              <span key={link.label} className="flex items-center">
                {i > 0 && <span className="mx-3 hidden h-3.5 w-px bg-[#060e67]/30 sm:inline" aria-hidden />}
                {link.to ? (
                  <Link to={link.to} className="text-[13px] font-semibold text-[#060e67] hover:underline">
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} className="text-[13px] font-semibold text-[#060e67] hover:underline">
                    {link.label}
                  </a>
                )}
              </span>
            ))}
          </nav>
          <p className="text-[13px] font-semibold text-[#060e67]">
            © 2025 Afriosh. All rights reserved.
          </p>
        </div>
      </div>

    </footer>
  )
}
