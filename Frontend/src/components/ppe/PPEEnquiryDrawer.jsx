import { useEffect, useRef, useState } from 'react'
import { X, Send, Phone, Mail, ShieldCheck } from 'lucide-react'
import { FormField } from '../networking/FormField.jsx'
import { CATEGORY_THEME } from '../../constants/ppeCatalog.js'

const ENQUIRY_FIELDS = [
  { name: 'fullName', label: 'Full Name',            placeholder: 'Enter your full name',   required: true },
  { name: 'email',    label: 'Email Address',         placeholder: 'you@company.com',        required: true, type: 'email' },
  { name: 'phone',    label: 'Phone Number',          placeholder: '9XX XXX XXXX',           required: true, type: 'tel', phone: true },
  { name: 'company',  label: 'Company / Organization',placeholder: 'Optional'                               },
  { name: 'quantity', label: 'Quantity Required',     placeholder: 'e.g. 50 units'                          },
  {
    name: 'message',
    label: 'Additional Requirements',
    placeholder: 'Sizes, colours, certifications, urgency…',
    multiline: true,
    rows: 4,
  },
]

const INITIAL = Object.fromEntries(ENQUIRY_FIELDS.map((f) => [f.name, '']))

export function PPEEnquiryDrawer({ item, onClose }) {
  const [formData, setFormData] = useState(INITIAL)
  const overlayRef = useRef(null)

  const theme = item ? (CATEGORY_THEME[item.category] ?? CATEGORY_THEME.head) : CATEGORY_THEME.head

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[200] flex">
      {/* Backdrop */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* Drawer */}
      <aside
        className="relative ml-auto flex h-full w-full max-w-[480px] flex-col overflow-hidden shadow-[−24px_0_60px_rgba(0,0,0,0.6)]"
        style={{ background: 'linear-gradient(160deg, #07117a 0%, #040a52 100%)' }}
      >
        {/* ── Image banner header ── */}
        <div className="relative h-[180px] shrink-0 overflow-hidden">
          {/* Product image */}
          {item?.image && (
            <img
              src={item.image}
              alt={item?.name}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          {/* Category-colour + dark gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(160deg, ${theme.from}99 0%, ${theme.to}cc 50%, rgba(4,10,82,0.92) 100%)`,
            }}
          />
          {/* Top colour accent bar */}
          <div
            className="absolute left-0 right-0 top-0 h-[3px]"
            style={{ background: `linear-gradient(to right, ${theme.from}, transparent)` }}
          />

          {/* Close button — top right */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white/60 backdrop-blur-sm transition hover:bg-black/50 hover:text-white"
          >
            <X size={15} />
          </button>

          {/* Header text — bottom of banner */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-5">
            <p className="text-[9px] font-black uppercase tracking-[0.28em] text-[#fa7304]/90">
              Enquiry
            </p>
            <h2 className="mt-1 font-['Unbounded'] text-[16px] font-bold leading-snug text-white drop-shadow-md">
              {item?.name ?? 'PPE Enquiry'}
            </h2>
            {item?.standard && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-2.5 py-1 backdrop-blur-sm">
                <ShieldCheck size={10} className="text-[#60a5fa]" />
                <span className="text-[10px] font-semibold text-white/80">{item.standard}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <p className="mb-6 text-[13px] leading-relaxed text-white/45">
            Fill in your details below and our team will contact you with pricing, availability, and delivery options.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {ENQUIRY_FIELDS.map((field) => (
              <FormField
                key={field.name}
                {...field}
                value={formData[field.name]}
                onChange={handleChange}
              />
            ))}

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-bold text-white transition hover:brightness-110"
                style={{ background: '#fa7304', boxShadow: '0 4px 20px rgba(250,115,4,0.35)' }}
              >
                <Send size={14} />
                Send Enquiry
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/8" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/20">or contact directly</span>
            <div className="h-px flex-1 bg-white/8" />
          </div>

          {/* Direct contact */}
          <div className="space-y-3">
            <a
              href="tel:+251935717171"
              className="flex items-center gap-3 rounded-2xl border border-white/8 p-4 transition hover:border-white/20"
              style={{ background: 'rgba(255,255,255,0.03)' }}
            >
              <div className="flex size-9 items-center justify-center rounded-xl" style={{ background: 'rgba(250,115,4,0.15)' }}>
                <Phone size={15} className="text-[#fa7304]" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/30">Call Us</p>
                <p className="text-[13px] font-semibold text-white/80">+251 98 784 5020</p>
                <p className="text-[13px] font-semibold text-white/80">+251 90 176 7779</p>
              </div>
            </a>
            <a
              href="mailto:info@afriosh.com"
              className="flex items-center gap-3 rounded-2xl border border-white/8 p-4 transition hover:border-white/20"
              style={{ background: 'rgba(255,255,255,0.03)' }}
            >
              <div className="flex size-9 items-center justify-center rounded-xl" style={{ background: 'rgba(96,165,250,0.15)' }}>
                <Mail size={15} className="text-[#60a5fa]" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/30">Email Us</p>
                <p className="text-[13px] font-semibold text-white/80">info@afriosh.com</p>
              </div>
            </a>
          </div>
        </div>
      </aside>
    </div>
  )
}
