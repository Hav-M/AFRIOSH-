import { useEffect, useRef, useState } from 'react'
import { X, Send, Phone, Mail, ShieldCheck, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { FormField } from '../ui/FormField.jsx'
import { CATEGORY_THEME } from '../../constants/ppeCatalog.js'
import { validateFields } from '../../constants/formValidation.js'
import { submitPpeInquiry } from '../../lib/ppeApi.js'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'

const ENQUIRY_FIELDS = [
  { name: 'firstName',  label: 'First Name',  placeholder: 'e.g. Abebe',  required: true },
  { name: 'middleName', label: 'Middle Name', placeholder: 'e.g. Kebede', required: true },
  { name: 'lastName',   label: 'Last Name',   placeholder: 'e.g. Lemma',  required: true },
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
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const overlayRef = useRef(null)
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)

  const theme = item ? (CATEGORY_THEME[item.category] ?? CATEGORY_THEME.head) : CATEGORY_THEME.head

  // Lock body scroll (restore previous value on cleanup) + close on Escape.
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const fieldErrors = validateFields(ENQUIRY_FIELDS, formData)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return

    setSubmitting(true)
    try {
      const fullName = [formData.firstName, formData.middleName, formData.lastName]
        .map((v) => (v || '').trim())
        .filter(Boolean)
        .join(' ')
      await submitPpeInquiry({
        ...formData,
        fullName,
        itemName: item?.name ?? '',
        itemCategory: item?.category ?? '',
      })
      setSubmitted(true)
    } catch (err) {
      if (err.fieldErrors) setErrors(err.fieldErrors)
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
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
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${item?.name ?? 'PPE'} enquiry`}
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
            <p className="text-[9px] font-black uppercase tracking-[0.28em] text-accent/90">
              Enquiry
            </p>
            <h2 className="mt-1 font-display text-[16px] font-bold leading-snug text-white drop-shadow-md">
              {item?.name ?? 'PPE Enquiry'}
            </h2>
            {item?.standard && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-2.5 py-1 backdrop-blur-sm">
                <ShieldCheck size={10} className="text-info" />
                <span className="text-[10px] font-semibold text-white/80">{item.standard}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <p className="mb-6 text-[13px] leading-relaxed text-white/45">
            Fill in your details below and our team will contact you with pricing, availability, and delivery options.
          </p>

          {submitted ? (
            <div
              className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-500/30 p-7 text-center"
              style={{ background: 'rgba(16,185,129,0.08)' }}
            >
              <CheckCircle2 size={36} className="text-emerald-400" />
              <div>
                <p className="font-display text-[15px] font-bold text-white">Enquiry sent</p>
                <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                  Thank you — our team will contact you shortly with pricing, availability, and delivery options.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl bg-accent px-8 text-[13px] font-bold text-white transition hover:bg-accent-hover"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {serverError && (
                <div
                  className="flex items-start gap-2.5 rounded-xl border border-red-400/30 p-4"
                  style={{ background: 'rgba(248,113,113,0.08)' }}
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                  <p className="text-[12px] leading-relaxed text-white/70">{serverError}</p>
                </div>
              )}

              {ENQUIRY_FIELDS.map((field) => (
                <FormField
                  key={field.name}
                  {...field}
                  value={formData[field.name]}
                  onChange={handleChange}
                  error={errors[field.name]}
                />
              ))}

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ background: '#fa7304', boxShadow: '0 4px 20px rgba(250,115,4,0.35)' }}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      Send Enquiry
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Divider */}
          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/8" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/55">or contact directly</span>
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
                <Phone size={15} className="text-accent" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">Call Us</p>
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
                <Mail size={15} className="text-info" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">Email Us</p>
                <p className="text-[13px] font-semibold text-white/80">info@afriosh.com</p>
              </div>
            </a>
          </div>
        </div>
      </aside>
    </div>
  )
}
