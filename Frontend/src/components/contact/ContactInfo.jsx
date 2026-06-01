import { Mail, MapPin, Phone, Clock } from 'lucide-react'

const contactItems = [
  {
    icon: Phone,
    title: 'Call us',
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
    title: 'Office hours',
    lines: [
      { label: 'Mon – Fri: 8:30 AM – 5:30 PM', href: null },
      { label: 'Sat: By appointment', href: null },
    ],
  },
]

export function ContactInfo() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-['Unbounded'] text-[22px] font-bold tracking-wide text-white">
          Get in touch
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#c7dbf4]">
          Reach out for training registrations, consulting inquiries, or general questions. Our team
          responds within one business day.
        </p>
      </div>

      <ul className="space-y-4">
        {contactItems.map(({ icon: Icon, title, lines }) => (
          <li
            key={title}
            className="flex gap-4 rounded-[9px] border border-[rgba(72,81,185,0.46)] bg-[rgba(8,18,132,0.46)] p-4"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-[6px] bg-[#060e67] text-[#fa7304]">
              <Icon size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#e2eaf4]">{title}</p>
              <div className="mt-2 space-y-1">
                {lines.map((line) =>
                  line.href ? (
                    <a
                      key={line.label}
                      href={line.href}
                      className="block text-sm text-[#c7dbf4] transition hover:text-[#fa7304]"
                    >
                      {line.label}
                    </a>
                  ) : (
                    <p key={line.label} className="text-sm text-[#c7dbf4]">
                      {line.label}
                    </p>
                  ),
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <p className="text-sm italic text-[#c7dbf4]/90">
        www.afriosh.com — Your Safety Partner across Africa
      </p>
    </div>
  )
}
