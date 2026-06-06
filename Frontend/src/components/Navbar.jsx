import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Phone, Search, ChevronDown, Clock } from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'

const mainLinks = [
  { label: 'Home', path: '/' },
  { label: 'Training Services', path: '/training-services' },
  { label: 'Consulting Services', path: '/consulting-services' },
  { label: 'Networking', path: '/networking' },
  { label: 'PPE', path: '/ppe' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

const SOCIALS = [
  {
    label: 'Facebook',
    svg: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    label: 'LinkedIn',
    svg: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'Twitter',
    svg: <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />,
  },
]

const CERT_BADGES = ['NEBOSH', 'IOSH', 'ISO 45001']

function isLinkActive(pathname, link) {
  if (link.path === '/') return pathname === '/'
  return pathname.startsWith(link.path)
}

function NavbarContent({ pathname, isOverlay, onGetCertified }) {
  const bg = isOverlay ? 'bg-[#e8f2ff]/20 backdrop-blur-md' : 'bg-[#e8f2ff]'

  return (
    <div className="w-full">

      {/* ── Row 1: Trust strip ── */}
      <div className={`border-b border-[#c8d8ee] py-1.5 ${bg}`}>
        <div className="mx-auto flex max-w-[1420px] items-center justify-between px-6 lg:px-10">

          {/* Left: business hours */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <Clock size={11} className="shrink-0 text-[#060e67]/40" />
            <span className="text-[11px] font-medium text-[#060e67]/50">
              Mon – Sat &nbsp;·&nbsp; 8:00 am – 6:00 pm EAT
            </span>
          </div>

          {/* Center: trust text flanked by decorative lines */}
          <div className="flex flex-1 items-center justify-center gap-3">
            <div className="hidden h-px w-14 bg-[#060e67]/12 lg:block" />
            <p className="text-center text-[12px] italic text-[#060e67]/55">
              Trusted by industries, institutions, and safety professionals across Africa
            </p>
            <div className="hidden h-px w-14 bg-[#060e67]/12 lg:block" />
          </div>

          {/* Right: follow + social icons */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#060e67]/30">
              Follow
            </span>
            {SOCIALS.map(({ label, svg }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="text-[#060e67]/35 transition-colors hover:text-[#fa7304]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {svg}
                </svg>
              </a>
            ))}
          </div>

        </div>
      </div>

      {/* ── Row 2: Search · Logo · Contact (3-column grid) ── */}
      <div className={`border-b border-[#c8d8ee] py-4 ${bg}`}>
        <div className="mx-auto max-w-[1420px] px-6 lg:px-10">
          <div className="flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:items-center">

            {/* Col 1: Search bar */}
            <div className="hidden w-full items-center overflow-hidden rounded-[999px] bg-[#060e67] lg:flex">
              <button
                type="button"
                className="flex shrink-0 items-center gap-2 border-r border-white/15 px-5 py-2.5 text-[13px] font-medium text-white"
              >
                All trainings
                <ChevronDown size={11} className="opacity-60" />
              </button>
              <input
                type="search"
                placeholder="Enter keyword or anything"
                className="min-w-0 flex-1 bg-transparent px-4 text-[13px] italic text-white/60 outline-none placeholder:text-white/40"
              />
              <button
                type="button"
                aria-label="Search"
                className="shrink-0 px-4 py-2.5 text-white/55 transition hover:text-white"
              >
                <Search size={15} />
              </button>
            </div>

            {/* Col 2: Logo */}
            <Link to="/" className="shrink-0 lg:flex lg:justify-center">
              <img src={assets.logo} alt="Afriosh" className="h-9 w-auto object-contain" />
            </Link>

            {/* Col 3: Contact info */}
            <div className="hidden items-center justify-end gap-0 lg:flex">
              <div className="flex items-center gap-3 pr-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
                  <Phone size={17} />
                </div>
                <div className="leading-snug">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#060e67]/45">
                    Call us now:
                  </p>
                  <p className="text-[13px] font-bold text-[#fa7304]">+251 93 571 7171</p>
                  <p className="text-[13px] font-bold text-[#fa7304]">+251 97 667 6767</p>
                </div>
              </div>

              <div className="mx-1 h-10 w-px bg-[#060e67]/10" />

              <div className="flex items-center gap-3 pl-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
                  <Mail size={17} />
                </div>
                <div className="leading-snug">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#060e67]/45">
                    Email us:
                  </p>
                  <a
                    href="mailto:info@afriosh.com"
                    className="text-[13px] font-bold text-[#fa7304] transition hover:underline"
                  >
                    info@afriosh.com
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Row 3: Main nav + cert badges + CTA ── */}
      <div className={`py-2.5 ${bg}`}>
        <div className="mx-auto flex max-w-[1420px] items-center px-6 lg:px-10">

          {/* Nav links */}
          <nav
            aria-label="Main navigation"
            className="flex flex-1 flex-wrap items-center gap-x-0.5 gap-y-1 text-sm"
          >
            {mainLinks.map((link) => {
              const active = isLinkActive(pathname, link)
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-all hover:bg-[#060e67]/[0.06] hover:text-[#fa7304] ${
                    active
                      ? "bg-[#fa7304]/10 text-[#fa7304] after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-[2px] after:rounded-full after:bg-[#fa7304] after:content-['']"
                      : isOverlay
                      ? 'text-white/90'
                      : 'text-[#060e67]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Right: cert badges + divider + CTA */}
          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden items-center divide-x divide-[#060e67]/[0.08] xl:flex">
              {CERT_BADGES.map((b) => (
                <span
                  key={b}
                  className="px-3 text-[10px] font-black uppercase tracking-wider text-[#060e67]/40 first:pl-0 last:pr-3"
                >
                  {b}
                </span>
              ))}
            </div>

            <div className="hidden h-6 w-px bg-[#060e67]/15 xl:block" />

            <button
              type="button"
              onClick={onGetCertified}
              className="shrink-0 rounded-lg bg-[#fa7304] px-7 py-2.5 text-sm font-bold text-white transition hover:bg-[#e86600] active:scale-[0.98]"
            >
              GET CERTIFIED
            </button>
          </div>

        </div>
      </div>

    </div>
  )
}

export function Navbar({ variant = 'default', onGetCertified }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const isOverlay = variant === 'overlay'
  const handleGetCertified =
    onGetCertified ?? (() => navigate('/', { state: { openTrainingDrawer: true } }))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {isOverlay ? (
        <header className="absolute inset-x-0 top-0 z-40 w-full px-4 pt-3">
          <NavbarContent pathname={pathname} isOverlay onGetCertified={handleGetCertified} />
        </header>
      ) : (
        <header className="relative z-30 w-full px-4 pt-3 shadow-sm">
          <NavbarContent pathname={pathname} isOverlay={false} onGetCertified={handleGetCertified} />
        </header>
      )}

      {/* Sticky glassmorphic mini-bar — slides in on scroll */}
      <div
        className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 py-3 transition-all duration-500 ${
          scrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="flex w-full max-w-[1100px] items-center gap-6 rounded-full px-4 py-2.5"
          style={{
            background: 'linear-gradient(135deg, rgba(6,14,103,0.55) 0%, rgba(10,22,140,0.45) 100%)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.08) inset',
          }}
        >
          <Link to="/" className="shrink-0">
            <img src={assets.logo} alt="Afriosh" className="h-7 w-auto object-contain" />
          </Link>

          <div className="h-6 w-px shrink-0 bg-white/20" />

          <nav className="hidden flex-1 items-center justify-center gap-6 text-sm font-medium md:flex">
            {mainLinks.map((link) => {
              const active = isLinkActive(pathname, link)
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`relative transition-colors duration-200 ${
                    active
                      ? "text-[#fa7304] after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#fa7304] after:content-['']"
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="hidden h-6 w-px shrink-0 bg-white/20 md:block" />

          <button
            type="button"
            onClick={handleGetCertified}
            className="shrink-0 rounded-full bg-[#fa7304] px-6 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#e86600] hover:shadow-[0_0_20px_rgba(250,115,4,0.45)]"
          >
            GET CERTIFIED
          </button>
        </div>
      </div>
    </>
  )
}
