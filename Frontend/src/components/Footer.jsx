import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { assets } from '../constants/figmaAssets.js'

const aboutLinks = ['Services', 'Our Team', 'Services', 'Services']

const menuLinks = [
  { label: 'Home', to: '/' },
  { label: 'Training Services', to: '/training-services' },
  { label: 'Consulting Services', to: '/consulting-services' },
  { label: 'Networking', to: '/networking' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const bottomLinks = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

function FooterLinkList({ links }) {
  return (
    <ul className="mt-6 space-y-3">
      {links.map((link, index) => {
        const label = typeof link === 'string' ? link : link.label
        const to = typeof link === 'string' ? '#' : link.to
        const isRoute = to.startsWith('/') && !to.includes('#')
        const className =
          'group inline-flex items-center gap-2 text-[16px] font-medium text-[#060e67] transition hover:text-[#fa7304]'

        return (
          <li key={`${label}-${index}`}>
            {isRoute ? (
              <Link to={to} className={className}>
                <ChevronRight
                  size={17}
                  className="shrink-0 text-[#060e67]/60 transition group-hover:text-[#fa7304]"
                  aria-hidden
                />
                {label}
              </Link>
            ) : (
              <a href={to} className={className}>
                <ChevronRight
                  size={17}
                  className="shrink-0 text-[#060e67]/60 transition group-hover:text-[#fa7304]"
                  aria-hidden
                />
                {label}
              </a>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function SocialIcon({ href, label, children }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="grid size-8 place-items-center rounded bg-[#fa7304] text-white transition hover:bg-[#e86600]"
    >
      {children}
    </a>
  )
}

export function Footer() {
  return (
    <footer id="contact" className="w-full scroll-mt-24">
      <div className="bg-[#e8f2ff]">
        <div className="mx-auto max-w-[1420px] px-6 py-14 sm:px-10 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,0.75fr))_minmax(0,1fr)] lg:gap-10 xl:gap-14">
            {/* Brand */}
            <div>
              <a href="#" className="inline-block">
                <img
                  src={assets.logo}
                  alt="Afriosh"
                  className="h-[71px] w-auto max-w-[249px] object-contain object-left"
                />
              </a>
              <p className="mt-3 text-[18px] font-medium text-[#07117a]">Your Safety Partner</p>
              <div className="my-6 h-px w-full max-w-[292px] bg-[#b8cce8]" />
              <p className="max-w-[300px] text-[16px] leading-normal text-[#060e67]">
                Partner with experienced professionals dedicated to protecting your workforce
                and elevating your safety standards
              </p>
              <div className="mt-8 flex items-center gap-4">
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
                <SocialIcon href="#" label="Twitter">
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </SocialIcon>
              </div>
            </div>

            {/* About */}
            <div>
              <h3 className="text-[18px] font-semibold text-[#fa7304]">About</h3>
              <FooterLinkList links={aboutLinks} />
            </div>

            {/* Menu */}
            <div>
              <h3 className="text-[18px] font-semibold text-[#fa7304]">Menu</h3>
              <FooterLinkList links={menuLinks} />
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-[18px] font-semibold text-[#fa7304]">Contact</h3>
              <div className="mt-6 space-y-4 text-[16px] text-[#060e67]">
                <div>
                  <p className="font-medium">Call:</p>
                  <a href="tel:+251935717171" className="block font-normal hover:text-[#fa7304]">
                    +251 93 571 7171
                  </a>
                  <a href="tel:+251935717171" className="block font-normal hover:text-[#fa7304]">
                    +251 93 571 7171
                  </a>
                </div>
                <div>
                  <p className="font-medium">Email:</p>
                  <a href="https://www.afriosh.com" className="font-normal hover:text-[#fa7304]">
                    www.afriosh.com
                  </a>
                </div>
              </div>
            </div>

            {/* Map placeholder */}
            <div className="hidden min-h-[272px] rounded-[23px] bg-[#d9d9d9] lg:block" aria-hidden />
          </div>

          {/* Map placeholder on smaller screens */}
          <div className="mt-10 min-h-[200px] rounded-[23px] bg-[#d9d9d9] lg:hidden" aria-hidden />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-[#fa7304]">
        <div className="mx-auto flex max-w-[1420px] flex-col gap-4 px-6 py-4 text-[14px] font-medium text-[#060e67] sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <nav aria-label="Footer legal links" className="flex flex-wrap items-center gap-3 sm:gap-0">
            {bottomLinks.map((link, index) => (
              <span key={link.label} className="flex items-center">
                {index > 0 && (
                  <span className="mx-3 hidden h-4 w-px bg-[#060e67]/40 sm:inline" aria-hidden />
                )}
                {link.to ? (
                  <Link to={link.to} className="hover:underline">
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} className="hover:underline">
                    {link.label}
                  </a>
                )}
              </span>
            ))}
          </nav>
          <p className="flex items-center gap-1.5 sm:justify-end">
            <span aria-hidden>©</span>
            2025 Afriosh. All rights reserved
          </p>
        </div>
      </div>
    </footer>
  )
}
