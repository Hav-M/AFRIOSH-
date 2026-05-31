import { Mail, Phone, Search, Menu, ChevronDown } from 'lucide-react'

const topLinks = ['My account', 'Trainings', 'Wishlist', 'Contact']

const mainLinks = ['Home', 'Training Services', 'Consulting Services', 'Networking', 'About', 'Contact']

export function Navbar() {
  return (
    <header className="mx-auto w-full max-w-[1420px] px-0 lg:px-6 pt-0 lg:pt-3 pb-3">
      <div className="overflow-hidden bg-[#c7dbf4] shadow-sm lg:rounded-none lg:border lg:border-[#d7e4f4]">
        <div className="flex flex-col gap-3 border-b border-[#b8cce8] px-4 py-2 text-[11px] text-[#060e67] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-medium italic text-[#556a99]">www.afriosh.com</p>
          <nav aria-label="Utility links" className="flex flex-wrap items-center gap-4">
            {topLinks.map((link) => (
              <a key={link} href="#" className="font-medium hover:text-[#fa7304]">
                {link}
              </a>
            ))}
          </nav>
        </div>

        <div className="grid gap-6 px-4 py-6 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:px-10">
          <div className="flex items-center gap-3">
            <a href="#" className="text-[34px] font-extrabold tracking-[-0.06em] text-[#060e67]">
              afri<span className="text-[#fa7304]">osh</span>
            </a>
          </div>

          <div className="hidden w-full max-w-[580px] items-center overflow-hidden rounded-full bg-[#060e67] px-4 py-1.5 shadow-sm md:flex mx-auto">
            <button type="button" className="flex items-center gap-2 border-r border-white/20 pr-4 text-xs font-semibold text-white/90">
              <span>All trainings</span>
              <ChevronDown size={14} className="opacity-70" />
            </button>
            <input
              type="text"
              placeholder="Enter keyword or anything"
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/40 outline-none"
            />
            <button
              type="button"
              aria-label="Search"
              className="grid h-8 w-8 place-items-center rounded-full bg-blue-600/20 text-white transition hover:bg-white/10"
            >
              <Search size={18} />
            </button>
          </div>

          <div className="flex items-center gap-8 justify-self-start lg:justify-self-end">
            <div className="flex items-center gap-4 text-[#060e67]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#060e67]/20 p-2 text-[#060e67]">
                <Phone size={24} />
              </div>
              <div className="text-[13px] leading-tight">
                <p className="font-black uppercase tracking-[0.05em] text-[#060e67]/70">Call us now:</p>
                <p className="font-bold text-[#060e67] text-base">+251 93 571 7171</p>
                <p className="font-bold text-[#060e67] text-base">+251 97 667 6787</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[#060e67]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#060e67]/20 p-2 text-[#060e67]">
                <Mail size={24} />
              </div>
              <a href="mailto:info@afriosh.com" className="text-base font-bold text-[#060e67] hover:text-[#fa7304]">
                info@afriosh.com
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#b8cce8] px-4 py-4 lg:flex-row lg:items-center lg:px-10">
          <div className="flex flex-1 flex-wrap items-center gap-8 text-[15px] font-bold text-[#060e67]">
            <button type="button" className="inline-flex items-center gap-3 font-bold uppercase tracking-wide">
              <Menu size={20} />
              All Trainings
            </button>
            <nav aria-label="Main navigation" className="flex flex-1 flex-wrap items-center justify-center gap-8">
              {mainLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className={`relative font-bold transition hover:text-[#fa7304] ${link === 'Home' ? 'text-[#fa7304] after:absolute after:-bottom-[17px] after:left-0 after:h-1 after:w-full after:bg-[#fa7304]' : ''}`}
                >
                  {link}
                </a>
              ))}
            </nav>
          </div>

          <a
            href="#"
            className="inline-flex items-center justify-center rounded-lg bg-[#fa7304] px-8 py-3 text-sm font-black uppercase tracking-widest text-white transition hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#fa7304]/20"
          >
            GET CERTIFIED
          </a>
        </div>
      </div>
    </header>
  )
}
