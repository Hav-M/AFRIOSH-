import { useState } from 'react'
import { Shield, User, Briefcase } from 'lucide-react'
import { FormField } from './FormField.jsx'
import { FormActions } from './FormActions.jsx'
import { assets } from '../../constants/figmaAssets.js'

function PrivacyNotice() {
  return (
    <div className="rounded-[9px] border border-[rgba(72,81,185,0.46)] bg-[rgba(8,18,132,0.46)] p-4">
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-[6px] bg-[#060e67]">
          <Shield size={18} className="text-[#e2eaf4]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#e2eaf4]">Your information is safe</p>
          <p className="mt-2 text-[13px] font-light leading-relaxed text-[#e2eaf4]/90">
            We value your privacy and ensure your data is protected and secure.
          </p>
        </div>
      </div>
    </div>
  )
}

function SectionIcon({ type }) {
  const Icon = type === 'recruiter' ? User : Briefcase
  return (
    <div
      className="grid size-[51px] shrink-0 place-items-center rounded-[7px] border border-[#081284]"
      style={{
        background: 'linear-gradient(-36.57deg, #081284 38.89%, #1d4ed8 120.04%)',
      }}
    >
      <Icon size={26} className="text-white" />
    </div>
  )
}

export function NetworkingSection({ type, title, description, fields, formVariant = 'dark' }) {
  const isRecruiter = type === 'recruiter'
  const initialState = Object.fromEntries(fields.map((f) => [f.name, '']))
  const [formData, setFormData] = useState(initialState)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => setFormData(initialState)

  const handleSubmit = (e) => {
    e.preventDefault()
  }

  const formPanelClass = isRecruiter
    ? 'relative overflow-hidden rounded-[12px] p-6 sm:p-8 lg:p-10'
    : 'relative overflow-hidden rounded-[20px] border-2 border-[rgba(8,18,132,0.46)] bg-[rgba(226,234,244,0.66)] p-6 backdrop-blur-md sm:p-8 lg:p-10'

  return (
    <section className="mx-auto max-w-[1420px] px-4 py-12 sm:px-8 lg:px-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,300px)_1fr] lg:gap-12">
        {/* Left column */}
        <div className="relative flex flex-col">
          <div className="flex items-start gap-4">
            <SectionIcon type={type} />
            <div>
              <h2 className="font-['Unbounded'] text-[22px] font-bold tracking-wide text-white">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c7dbf4]">{description}</p>
            </div>
          </div>

          <img
            src={assets.networkingIllustration}
            alt=""
            className="pointer-events-none mx-auto mt-6 w-full max-w-[320px] opacity-70"
          />

          <div className="mt-8">
            <PrivacyNotice />
          </div>
        </div>

        {/* Right column — form */}
        <div className={formPanelClass}>
          {isRecruiter && (
            <img
              src={assets.networkingFormBg}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
              aria-hidden
            />
          )}

          <form onSubmit={handleSubmit} className="relative z-10">
            {!isRecruiter && (
              <div className="mb-8 flex items-center gap-4 border-b border-[rgba(8,18,132,0.2)] pb-6">
                <div className="grid size-[50px] place-items-center rounded-[12px] bg-[rgba(8,18,132,0.28)]">
                  <User size={28} className="text-[#060e67]" />
                </div>
                <h3 className="font-['Unbounded'] text-lg font-medium text-[#060e67]">
                  Personal &amp; Professional Details
                </h3>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              {fields.map((field) => (
                <FormField
                  key={field.name}
                  {...field}
                  variant={formVariant}
                  value={formData[field.name]}
                  onChange={handleChange}
                />
              ))}
            </div>

            <FormActions variant={formVariant} onClear={handleClear} />
          </form>
        </div>
      </div>
    </section>
  )
}
