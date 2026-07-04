import { useState } from 'react'
import { Send, RotateCcw, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { FormField } from '../ui/FormField.jsx'
import { contactFields } from '../../constants/contactForm.js'
import { validateFields } from '../../constants/formValidation.js'
import { submitContactMessage } from '../../lib/contactApi.js'

export function ContactForm() {
  const initialState = Object.fromEntries(contactFields.map((f) => [f.name, '']))
  const [formData, setFormData] = useState(initialState)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => (prev[name] ? { ...prev, [name]: '' } : prev))
  }

  const handleClear = () => {
    setFormData(initialState)
    setErrors({})
    setSubmitted(false)
    setServerError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const fieldErrors = validateFields(contactFields, formData)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      setSubmitted(false)
      return
    }

    setSubmitting(true)
    try {
      const fullName = [formData.firstName, formData.middleName, formData.lastName]
        .map((v) => (v || '').trim())
        .filter(Boolean)
        .join(' ')
      await submitContactMessage({ ...formData, fullName })
      handleClear()
      setSubmitted(true)
    } catch (err) {
      setSubmitted(false)
      if (err.fieldErrors) setErrors(err.fieldErrors)
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative overflow-hidden rounded-3xl border border-white/8 p-7 sm:p-9"
      style={{
        background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(6,14,103,0.5) 100%)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
      }}
    >
      {/* Top accent */}
      <div className="absolute left-0 right-0 top-0 h-[2px] rounded-t-3xl bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

      {/* Header */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-3">
          <div className="h-[2px] w-8 rounded-full bg-accent" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">
            Send a Message
          </span>
        </div>
        <h3 className="font-display text-[18px] font-bold text-white sm:text-[20px]">
          How Can We Help?
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-white/45">
          Fill in the form and we'll get back to you within one business day.
        </p>
      </div>

      {/* Success banner */}
      {submitted && (
        <div
          className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/30 p-5"
          style={{ background: 'rgba(16,185,129,0.08)' }}
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
          <div>
            <p className="text-[13px] font-semibold text-white/90">Message sent</p>
            <p className="mt-1 text-[12px] leading-relaxed text-white/55">
              Thank you for reaching out — we'll get back to you within one business day.
            </p>
          </div>
        </div>
      )}

      {/* Error banner */}
      {!submitted && serverError && (
        <div
          className="mb-6 flex items-start gap-3 rounded-2xl border border-red-400/30 p-5"
          style={{ background: 'rgba(248,113,113,0.08)' }}
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
          <div>
            <p className="text-[13px] font-semibold text-white/90">Could not send message</p>
            <p className="mt-1 text-[12px] leading-relaxed text-white/55">{serverError}</p>
          </div>
        </div>
      )}

      {/* Fields */}
      <div className="grid gap-5 sm:grid-cols-2">
        {contactFields.map((field) => (
          <div key={field.name} className={field.multiline ? 'sm:col-span-2' : ''}>
            <FormField
              {...field}
              value={formData[field.name]}
              onChange={handleChange}
              error={errors[field.name]}
            />
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-7 flex items-center gap-3">
        <button
          type="button"
          onClick={handleClear}
          disabled={submitting}
          className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-[13px] font-semibold text-white/60 transition hover:border-white/25 hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw size={13} />
          Clear
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-8"
          style={{
            background: '#fa7304',
            boxShadow: '0 4px 20px rgba(250,115,4,0.35)',
          }}
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send size={14} />
              Send Message
            </>
          )}
        </button>
      </div>
    </form>
  )
}
