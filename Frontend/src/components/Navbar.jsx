import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Phone, Search, Menu, ChevronDown } from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'

const topLinks = [
  { label: 'My account', to: '/login' },
  { label: 'Trainings', to: '/training-services' },
  { label: 'Wishlist', href: '#' },
  { label: 'Contact', to: '/contact' },
]

const mainLinks = [
  { label: 'Home', path: '/' },
  { label: 'Training Services', path: '/training-services' },
  { label: 'Consulting Services', path: '/consulting-services' },
  { label: 'Networking', path: '/networking' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

function isLinkActive(pathname, link) {
  if (link.path === '/') return pathname === '/'
  if (link.path === '/training-services') return pathname === '/training-services'
  if (link.path === '/consulting-services') return pathname === '/consulting-services'
  if (link.path === '/networking') return pathname === '/networking'
  if (link.path === '/about') return pathname === '/about'
  if (link.path === '/contact') return pathname === '/contact'
  return false
}

function navLinkClass(active, inactiveClass) {
  return [
    'relative font-medium transition hover:text-[#fa7304]',
    active ? 'font-semibold text-[#fa7304]' : inactiveClass,
    active
      ? "after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:bg-[#fa7304] after:content-['']"
      : '',
  ].join(' ')
}

function NavbarContent({ pathname, isOverlay, onGetCertified }) {
  const shellClass = isOverlay
    ? 'overflow-hidden rounded-none bg-[#e8f2ff]/25 shadow-sm backdrop-blur-md'
    : 'overflow-hidden bg-[#e8f2ff] shadow-sm'

  const navInactiveClass = 'text-[#060e67]'

  return (
    <div className={shellClass}>
      <div className="flex flex-col gap-3 border-b border-[#b8cce8]/80 px-4 py-2 text-sm text-[#122a55] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-medium italic">www.afriosh.com</p>
        <nav aria-label="Utility links" className="flex flex-wrap items-center gap-5">
          {topLinks.map((link) => {
            const className = `font-medium hover:text-[#fa7304] ${navInactiveClass}`
            if (link.to) {
              return (
                <Link key={link.label} to={link.to} className={className}>
                  {link.label}
                </Link>
              )
            }
            return (
              <a key={link.label} href={link.href} className={className}>
                {link.label}
              </a>
            )
          })}
        </nav>
      </div>

      <div className="grid gap-6 border-b border-[#b8cce8]/80 px-4 py-5 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:px-10">
        <Link to="/" className="inline-block shrink-0">
          <img src={assets.logo} alt="Afriosh" className="h-8 w-auto object-contain" />
        </Link>

        <div className="hidden w-full max-w-[564px] items-center overflow-hidden rounded-full bg-[#060e67] md:flex lg:mx-auto">
          <button
            type="button"
            className="flex items-center gap-2 border-r border-white/20 px-4 py-3 text-[13px] text-white"
          >
            <span>All trainings</span>
            <ChevronDown size={12} className="opacity-70" />
          </button>
          <input
            type="search"
            placeholder="Enter keyword or anything"
            className="min-w-0 flex-1 bg-transparent px-4 text-[13px] italic text-white placeholder:text-white/60 outline-none"
          />
          <button type="button" aria-label="Search" className="grid h-full place-items-center px-4 text-white">
            <Search size={18} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-6 lg:justify-self-end">
          <div className="flex items-center gap-3">
            <div className="grid size-[52px] place-items-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
              <Phone size={22} />
            </div>
            <div className="text-sm leading-tight text-[#060e67]">
              <p className="font-semibold uppercase tracking-wide">Call us now:</p>
              <p className="font-medium">+251 93 571 7171</p>
              <p className="font-medium">+251 97 667 6767</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="grid size-[52px] place-items-center rounded-full border-2 border-[#060e67]/20 text-[#060e67]">
              <Mail size={22} />
            </div>
            <a href="mailto:info@afriosh.com" className="text-sm font-medium text-[#060e67] hover:text-[#fa7304]">
              info@afriosh.com
            </a>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:px-10">
        <div className="flex flex-1 flex-wrap items-center gap-6">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#060e67]"
          >
            <Menu size={20} />
            All Trainings
          </button>
          <nav
            aria-label="Main navigation"
            className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm"
          >
            {mainLinks.map((link) => {
              const active = isLinkActive(pathname, link)
              const className = navLinkClass(active, navInactiveClass)
              return (
                <Link key={link.label} to={link.path} className={className}>
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <button
          type="button"
          onClick={onGetCertified}
          className="inline-flex h-[38px] shrink-0 items-center justify-center rounded-[7px] bg-[#fa7304] px-8 text-sm font-semibold text-white transition hover:bg-[#e86600]"
        >
          GET CERTIFIED
        </button>
      </div>
    </div>
  )
}

export function Navbar({ variant = 'default', onGetCertified }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const isOverlay = variant === 'overlay'
  const handleGetCertified = onGetCertified ?? (() => navigate('/', { state: { openTrainingDrawer: true } }))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      {isOverlay ? (
        <header className="absolute inset-x-0 top-0 z-40 w-full">
          <div className="mx-auto w-full max-w-[1420px] px-4 lg:px-6">
            <NavbarContent pathname={pathname} isOverlay onGetCertified={handleGetCertified} />
          </div>
        </header>
      ) : (
        <header className="relative z-30 mx-auto w-full max-w-[1420px] px-4 pt-3 lg:px-6">
          <NavbarContent pathname={pathname} isOverlay={false} onGetCertified={handleGetCertified} />
        </header>
      )}

      {/* Sticky glassmorphic bar — appears on scroll */}
      <div
        className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 py-3 transition-all duration-500 ${
          scrolled
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none'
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
          {/* Logo */}
          <Link to="/" className="shrink-0">
            <img src={assets.logo} alt="Afriosh" className="h-7 w-auto object-contain" />
          </Link>

          {/* Divider */}
          <div className="h-6 w-px shrink-0 bg-white/20" />

          {/* Nav links */}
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

          {/* Divider */}
          <div className="hidden h-6 w-px shrink-0 bg-white/20 md:block" />

          {/* GET CERTIFIED button */}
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
