import { useState } from 'react'
import { Send, RotateCcw } from 'lucide-react'
import { FormField } from '../networking/FormField.jsx'
import { contactFields } from '../../constants/contactForm.js'

export function ContactForm() {
  const initialState = Object.fromEntries(contactFields.map((f) => [f.name, '']))
  const [formData, setFormData] = useState(initialState)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => setFormData(initialState)

  const handleSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-3xl border border-white/8 p-7 sm:p-9"
      style={{
        background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(6,14,103,0.5) 100%)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
      }}
    >
      {/* Top accent */}
      <div className="absolute left-0 right-0 top-0 h-[2px] rounded-t-3xl bg-gradient-to-r from-transparent via-[#fa7304]/50 to-transparent" />

      {/* Header */}
      <div className="mb-7">
        <div className="mb-3 flex items-center gap-3">
          <div className="h-[2px] w-8 rounded-full bg-[#fa7304]" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#fa7304]">
            Send a Message
          </span>
        </div>
        <h3 className="font-['Unbounded'] text-[18px] font-bold text-white sm:text-[20px]">
          How Can We Help?
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-white/45">
          Fill in the form and we'll get back to you within one business day.
        </p>
      </div>

      {/* Fields */}
      <div className="grid gap-5 sm:grid-cols-2">
        {contactFields.map((field) => (
          <div key={field.name} className={field.multiline ? 'sm:col-span-2' : ''}>
            <FormField
              {...field}
              value={formData[field.name]}
              onChange={handleChange}
            />
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-7 flex items-center gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-[13px] font-semibold text-white/60 transition hover:border-white/25 hover:text-white/80"
        >
          <RotateCcw size={13} />
          Clear
        </button>
        <button
          type="submit"
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white transition-all hover:brightness-110 sm:flex-none sm:px-8"
          style={{
            background: '#fa7304',
            boxShadow: '0 4px 20px rgba(250,115,4,0.35)',
          }}
        >
          <Send size={14} />
          Send Message
        </button>
      </div>
    </form>
  )
}
