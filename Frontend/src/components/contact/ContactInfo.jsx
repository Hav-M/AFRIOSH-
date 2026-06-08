import { Mail, MapPin, Phone, Clock, Globe } from 'lucide-react'

const contactItems = [
  {
    icon: Phone,
    title: 'Call Us',
    lines: [
      { label: '+251 93 571 7171', href: 'tel:+251935717171' },
      { label: '+251 97 667 6767', href: 'tel:+251976676767' },
    ],
  },
  {
    icon: Mail,
    title: 'Email',
    lines: [{ label: 'info@afriosh.com', href: 'mailto:info@afriosh.com' }],
  },
  {
    icon: MapPin,
    title: 'Location',
    lines: [{ label: 'Addis Ababa, Ethiopia', href: null }],
  },
  {
    icon: Clock,
    title: 'Office Hours',
    lines: [
      { label: 'Mon – Fri: 8:30 AM – 5:30 PM', href: null },
      { label: 'Sat: 8:00AM - 12:00PM', href: null },
    ],
  },
]

export function ContactInfo() {
  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div>
        <div className="mb-4 flex items-center gap-3">
          <div className="h-[2px] w-8 rounded-full bg-[#fa7304]" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]">
            Reach Us
          </span>
        </div>
        <h2 className="font-['Unbounded'] text-[22px] font-bold text-white">
          Get in Touch
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-[#c7dbf4]/65">
          Reach out for training registrations, consulting inquiries, or general questions. Our team responds within one business day.
        </p>
      </div>

      {/* Contact cards */}
      <ul className="space-y-3">
        {contactItems.map(({ icon: Icon, title, lines }) => (
          <li
            key={title}
            className="group flex gap-4 rounded-2xl border border-white/8 p-4 transition-all duration-200 hover:border-white/15"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            <div
              className="grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-110"
              style={{ background: 'rgba(250,115,4,0.15)' }}
            >
              <Icon size={18} className="text-[#fa7304]" />
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider text-white/40">{title}</p>
              <div className="mt-1.5 space-y-0.5">
                {lines.map((line) =>
                  line.href ? (
                    <a
                      key={line.label}
                      href={line.href}
                      className="block text-[14px] font-medium text-white/80 transition hover:text-[#fa7304]"
                    >
                      {line.label}
                    </a>
                  ) : (
                    <p key={line.label} className="text-[14px] font-medium text-white/80">
                      {line.label}
                    </p>
                  ),
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Website tag */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-white/8 px-4 py-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
        <Globe size={14} className="shrink-0 text-[#60a5fa]" />
        <span className="text-[13px] font-medium text-white/45">www.afriosh.com</span>
        <span className="mx-1 text-white/15">—</span>
        <span className="text-[13px] text-white/30">Your Safety Partner across Africa</span>
      </div>
    </div>
  )
}
