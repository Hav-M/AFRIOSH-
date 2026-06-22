import { useState } from 'react'
import {
  User, Building2, Shield, ChevronDown, CheckCircle2, AlertCircle,
  Megaphone, MessageSquare, Upload, Briefcase,
} from 'lucide-react'
import { FormField } from './FormField.jsx'
import { FormActions } from './FormActions.jsx'
import { FileUploadField } from './FileUploadField.jsx'
import { recruiterFields, jobSeekerFields } from '../../constants/networkingForms.js'
import { validateFields, validateOptionalContact } from '../../constants/networkingValidation.js'
import { submitJobSeeker, submitRecruiter } from '../../lib/networkingApi.js'
import { COUNTRY_CODES } from '../../constants/countryCodes.js'

// ── Shared style tokens ───────────────────────────────────────────────────────
const inputCls =
  'w-full rounded-xl border border-white/15 px-4 text-[14px] text-white outline-none transition ' +
  'placeholder:text-white/25 focus:border-[#fa7304]/50 focus:ring-1 focus:ring-[#fa7304]/15'
const inputStyle = { background: 'rgba(255,255,255,0.07)' }

// ── Privacy notice ────────────────────────────────────────────────────────────
function PrivacyNotice() {
  return (
    <div
      className="rounded-2xl border border-white/10 p-5"
      style={{ background: 'rgba(96,165,250,0.06)' }}
    >
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl"
          style={{ background: 'rgba(96,165,250,0.18)' }}
        >
          <Shield size={16} className="text-[#60a5fa]" />
        </div>
        <div>
          <p className="text-[13px] font-semibold text-white/85">Your information is secure</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-white/45">
            We protect your data in accordance with our privacy policy and never share it without
            your explicit consent.
          </p>
        </div>
      </div>
    </div>
  )
}

// ── Left info sidebar ─────────────────────────────────────────────────────────
function InfoSidebar({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
      {/* Header */}
      <div
        className="rounded-2xl border border-white/10 p-6"
        style={{ background: 'rgba(255,255,255,0.04)' }}
      >
        <div
          className="mb-4 grid size-12 place-items-center rounded-xl"
          style={{ background: 'linear-gradient(-36deg, #081284 0%, #1d4ed8 100%)' }}
        >
          <Icon size={22} className="text-white" />
        </div>
        <h3 className="font-['Unbounded'] text-[17px] font-bold leading-snug text-white">
          {title}
        </h3>
        <p className="mt-2.5 text-[13px] leading-relaxed text-white/50">{subtitle}</p>
      </div>

      {children}

      <PrivacyNotice />
    </div>
  )
}

// ── Section divider inside form panel ────────────────────────────────────────
function SectionDivider({ icon: Icon = User, title, orange = false }) {
  return (
    <div className="my-10 flex items-center gap-3.5">
      <div
        className="grid size-8 shrink-0 place-items-center rounded-full border transition"
        style={{
          borderColor: orange ? 'rgba(250,115,4,0.4)' : 'rgba(255,255,255,0.14)',
          background:   orange ? 'rgba(250,115,4,0.12)' : 'rgba(255,255,255,0.08)',
        }}
      >
        <Icon size={14} className={orange ? 'text-[#fa7304]' : 'text-white/55'} />
      </div>
      <p
        className={`shrink-0 text-[11px] font-black uppercase tracking-[0.16em] ${
          orange ? 'text-[#fa7304]/80' : 'text-white/60'
        }`}
      >
        {title}
      </p>
      <div className="h-px flex-1" style={{ background: orange ? 'rgba(250,115,4,0.2)' : 'rgba(255,255,255,0.08)' }} />
    </div>
  )
}

// ── Sub-panel wrapper (feedback section) ─────────────────────────────────────
function SubPanel({ children }) {
  return (
    <div
      className="rounded-2xl border border-white/8 p-6 sm:p-7"
      style={{ background: 'rgba(0,0,0,0.15)' }}
    >
      {children}
    </div>
  )
}

function OptionalLabel({ children }) {
  return (
    <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/40">
      {children}
      <span className="ml-1 font-normal normal-case text-white/22">(Optional)</span>
    </label>
  )
}

// ── Success banner shown after a valid submit ────────────────────────────────
function SuccessBanner({ message }) {
  return (
    <div
      className="mb-8 flex items-start gap-3 rounded-2xl border border-emerald-500/30 p-5"
      style={{ background: 'rgba(16,185,129,0.08)' }}
    >
      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
      <div>
        <p className="text-[13px] font-semibold text-white/90">Submission received</p>
        <p className="mt-1 text-[12px] leading-relaxed text-white/55">{message}</p>
      </div>
    </div>
  )
}

// ── Error summary shown when a submit fails validation ───────────────────────
function ErrorSummary({ count }) {
  if (!count) return null
  return (
    <div
      className="mb-8 flex items-start gap-3 rounded-2xl border border-red-400/30 p-5"
      style={{ background: 'rgba(248,113,113,0.08)' }}
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
      <div>
        <p className="text-[13px] font-semibold text-white/90">
          Please fix {count} {count === 1 ? 'field' : 'fields'} below
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
          Required fields are marked with an asterisk (*).
        </p>
      </div>
    </div>
  )
}

// ── Banner for a server/network error on submit ──────────────────────────────
function ServerErrorBanner({ message }) {
  if (!message) return null
  return (
    <div
      className="mb-8 flex items-start gap-3 rounded-2xl border border-red-400/30 p-5"
      style={{ background: 'rgba(248,113,113,0.08)' }}
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
      <div>
        <p className="text-[13px] font-semibold text-white/90">Submission failed</p>
        <p className="mt-1 text-[12px] leading-relaxed text-white/55">{message}</p>
      </div>
    </div>
  )
}

// ── Job Seeker form ───────────────────────────────────────────────────────────
function JobSeekerFormBlock() {
  const initial = Object.fromEntries(jobSeekerFields.map((f) => [f.name, '']))
  const [formData,        setFormData]        = useState(initial)
  const [cvFile,          setCvFile]          = useState(null)
  const [credFile,        setCredFile]        = useState(null)
  const [advertiseText,   setAdvertiseText]   = useState('')
  const [feedbackText,    setFeedbackText]    = useState('')
  const [feedbackContact, setFeedbackContact] = useState({ name: '', country: '', email: '', phone: '' })
  const [resetKey,        setResetKey]        = useState(0)
  const [errors,          setErrors]          = useState({})
  const [fbErrors,        setFbErrors]        = useState({})
  const [submitted,       setSubmitted]       = useState(false)
  const [submitting,      setSubmitting]      = useState(false)
  const [serverError,     setServerError]     = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value }))
    setErrors((p) => (p[name] ? { ...p, [name]: '' } : p))
  }
  const handleFbChange = (e) => {
    const { name, value } = e.target
    setFeedbackContact((p) => ({ ...p, [name]: value }))
    setFbErrors((p) => (p[name] ? { ...p, [name]: '' } : p))
  }

  const handleCvChange = (f) => {
    setCvFile(f)
    setErrors((p) => (p.cv ? { ...p, cv: '' } : p))
  }
  const handleCredChange = (f) => {
    setCredFile(f)
    setErrors((p) => (p.credentials ? { ...p, credentials: '' } : p))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const fieldErrors = validateFields(jobSeekerFields, formData)
    if (!cvFile)   fieldErrors.cv = 'Please upload your CV.'
    if (!credFile) fieldErrors.credentials = 'Please upload your credentials.'
    const contactErrors = validateOptionalContact(feedbackContact)

    setErrors(fieldErrors)
    setFbErrors(contactErrors)

    if (Object.keys(fieldErrors).length || Object.keys(contactErrors).length) {
      setSubmitted(false)
      return
    }

    const payload = new FormData()
    jobSeekerFields.forEach((f) => payload.append(f.name, formData[f.name]))
    payload.append('advertiseText', advertiseText)
    payload.append('feedbackText', feedbackText)
    payload.append('feedbackName', feedbackContact.name)
    payload.append('feedbackCountry', feedbackContact.country)
    payload.append('feedbackEmail', feedbackContact.email)
    payload.append('feedbackPhone', feedbackContact.phone)
    payload.append('cv', cvFile)
    payload.append('credentials', credFile)

    setSubmitting(true)
    try {
      await submitJobSeeker(payload)
      handleClear()
      setSubmitted(true)
    } catch (err) {
      setSubmitted(false)
      if (err.fieldErrors) {
        const { feedbackEmail, feedbackPhone, ...rest } = err.fieldErrors
        setErrors(rest)
        setFbErrors({
          ...(feedbackEmail ? { email: feedbackEmail } : {}),
          ...(feedbackPhone ? { phone: feedbackPhone } : {}),
        })
      }
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClear = () => {
    setFormData(initial)
    setCvFile(null)
    setCredFile(null)
    setAdvertiseText('')
    setFeedbackText('')
    setFeedbackContact({ name: '', country: '', email: '', phone: '' })
    setErrors({})
    setFbErrors({})
    setSubmitted(false)
    setResetKey((k) => k + 1)
  }

  const errorCount = Object.keys(errors).length + Object.keys(fbErrors).length

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-8 lg:px-10">
      <div className="grid gap-10 px-6 sm:px-10 lg:grid-cols-[minmax(0,300px)_1fr] lg:gap-12">

        {/* Left sidebar */}
        <InfoSidebar
          icon={User}
          title="Join as a Job Seeker"
          subtitle="Share your background and credentials to get discovered by qualified HSE employers across Africa."
        >
          <img
            src="/jobseeker.png"
            alt="Job seeker"
            className="pointer-events-none mx-auto w-full max-w-[260px]"
          />
        </InfoSidebar>

        {/* Form panel */}
        <div
          className="relative overflow-hidden rounded-2xl border border-white/12 px-8 pb-10 pt-5 sm:px-10 sm:pb-12 sm:pt-6"
          style={{
            background: 'linear-gradient(150deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          {/* Top accent bar */}
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-2xl bg-gradient-to-r from-[#fa7304] via-[#fa7304]/50 to-transparent" />

          <form onSubmit={handleSubmit} noValidate>

            {submitted && (
              <SuccessBanner message="Thank you — your profile has been submitted. Our team will be in touch with qualified opportunities." />
            )}
            {!submitted && <ServerErrorBanner message={serverError} />}
            {!submitted && !serverError && <ErrorSummary count={errorCount} />}

            {/* ── Personal & professional details ── */}
            <SectionDivider icon={User} title="Personalized & Professional Details" />
            <div className="grid gap-6 sm:grid-cols-2">
              {jobSeekerFields.map((field) => (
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

            {/* ── Upload Documents ── */}
            <SectionDivider icon={Upload} title="Upload Documents" />
            <div className="grid gap-6 sm:grid-cols-2">
              <FileUploadField
                key={`cv-${resetKey}`}
                label="Upload CV here"
                name="cv"
                required
                file={cvFile}
                onFileChange={handleCvChange}
                externalError={errors.cv}
              />
              <FileUploadField
                key={`credentials-${resetKey}`}
                label="Upload Credentials here"
                name="credentials"
                required
                file={credFile}
                onFileChange={handleCredChange}
                externalError={errors.credentials}
              />
            </div>

            {/* ── Advertise Here ── */}
            <SectionDivider icon={Megaphone} title="Advertise Here" orange />
            <div className="relative">
              <textarea
                value={advertiseText}
                onChange={(e) => { if (e.target.value.length <= 500) setAdvertiseText(e.target.value) }}
                placeholder="Share your advertisement here — reach employers and professionals in the Afriosh network…"
                rows={5}
                className={`${inputCls} resize-y py-4`}
                style={inputStyle}
              />
              <span className="absolute bottom-3 right-4 text-[11px] text-white/25 pointer-events-none">
                {advertiseText.length}/500
              </span>
            </div>

            {/* ── Feedback ── */}
            <SectionDivider icon={MessageSquare} title="We Are Dedicated for Continual Improvement" />
            <SubPanel>
              <p className="mb-5 text-[13px] leading-relaxed text-white/50">
                <span className="font-semibold text-white/70">Kindly share your thoughts here.</span>
                {' '}You can share your feedback anonymously — the contact fields below are entirely optional.
              </p>

              {/* Feedback textarea */}
              <div className="relative">
                <textarea
                  value={feedbackText}
                  onChange={(e) => { if (e.target.value.length <= 500) setFeedbackText(e.target.value) }}
                  placeholder="Share your thoughts or suggestions…"
                  rows={4}
                  className={`${inputCls} resize-y py-4`}
                  style={inputStyle}
                />
                <span className="absolute bottom-3 right-4 text-[11px] text-white/25 pointer-events-none">
                  {feedbackText.length}/500
                </span>
              </div>

              {/* Optional contact row */}
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <OptionalLabel>Name</OptionalLabel>
                  <input
                    name="name"
                    value={feedbackContact.name}
                    onChange={handleFbChange}
                    placeholder="Your name"
                    className={`${inputCls} h-[46px]`}
                    style={inputStyle}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <OptionalLabel>Country</OptionalLabel>
                  <select
                    name="country"
                    value={feedbackContact.country}
                    onChange={handleFbChange}
                    className={`${inputCls} h-[46px] cursor-pointer appearance-none`}
                    style={inputStyle}
                  >
                    <option value="" style={{ background: '#0d1a6b' }}>Select country</option>
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code} style={{ background: '#0d1a6b' }}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <OptionalLabel>Email</OptionalLabel>
                  <input
                    name="email"
                    type="email"
                    value={feedbackContact.email}
                    onChange={handleFbChange}
                    placeholder="Your email address"
                    aria-invalid={!!fbErrors.email}
                    className={`${inputCls} h-[46px] ${fbErrors.email ? 'border-red-400/60' : ''}`}
                    style={inputStyle}
                  />
                  {fbErrors.email && (
                    <div className="flex items-center gap-1.5">
                      <AlertCircle size={12} className="shrink-0 text-red-400" />
                      <p className="text-[11px] font-medium text-red-400">{fbErrors.email}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <OptionalLabel>Phone</OptionalLabel>
                  <input
                    name="phone"
                    type="tel"
                    value={feedbackContact.phone}
                    onChange={handleFbChange}
                    placeholder="Your phone number"
                    aria-invalid={!!fbErrors.phone}
                    className={`${inputCls} h-[46px] ${fbErrors.phone ? 'border-red-400/60' : ''}`}
                    style={inputStyle}
                  />
                  {fbErrors.phone && (
                    <div className="flex items-center gap-1.5">
                      <AlertCircle size={12} className="shrink-0 text-red-400" />
                      <p className="text-[11px] font-medium text-red-400">{fbErrors.phone}</p>
                    </div>
                  )}
                </div>
              </div>
            </SubPanel>

            <FormActions submitLabel="Submit My Profile" onClear={handleClear} submitting={submitting} />
          </form>
        </div>
      </div>
    </div>
  )
}

// ── Recruiter form ────────────────────────────────────────────────────────────
function RecruiterFormBlock() {
  const initial = Object.fromEntries(recruiterFields.map((f) => [f.name, '']))
  const [formData,    setFormData]    = useState(initial)
  const [errors,      setErrors]      = useState({})
  const [submitted,   setSubmitted]   = useState(false)
  const [submitting,  setSubmitting]  = useState(false)
  const [serverError, setServerError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value }))
    setErrors((p) => (p[name] ? { ...p, [name]: '' } : p))
  }

  const handleClear = () => {
    setFormData(initial)
    setErrors({})
    setSubmitted(false)
    setServerError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const fieldErrors = validateFields(recruiterFields, formData)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      setSubmitted(false)
      return
    }

    setSubmitting(true)
    try {
      await submitRecruiter(formData)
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
    <div className="mx-auto max-w-[1420px] px-4 sm:px-8 lg:px-10">
      <div className="grid gap-10 px-6 sm:px-10 lg:grid-cols-[minmax(0,300px)_1fr] lg:gap-12">

        {/* Left sidebar */}
        <InfoSidebar
          icon={Building2}
          title="Post a Job Opening"
          subtitle="Fill in the details below to list your vacancy and reach qualified HSE professionals in our network."
        />

        {/* Form panel */}
        <div
          className="relative overflow-hidden rounded-2xl border border-white/12 px-8 pb-10 pt-5 sm:px-10 sm:pb-12 sm:pt-6"
          style={{
            background: 'linear-gradient(150deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          <div className="absolute left-0 right-0 top-0 h-[3px] rounded-t-2xl bg-gradient-to-r from-[#fa7304] via-[#fa7304]/50 to-transparent" />

          <form onSubmit={handleSubmit} noValidate>
            {submitted && (
              <SuccessBanner message="Thank you — your job opening has been submitted and will be shared with our HSE professional network." />
            )}
            {!submitted && <ServerErrorBanner message={serverError} />}
            {!submitted && !serverError && <ErrorSummary count={Object.keys(errors).length} />}

            <SectionDivider icon={Briefcase} title="Job Opening Details" />
            <div className="grid gap-6 sm:grid-cols-2">
              {recruiterFields.map((field) => (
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
            <FormActions submitLabel="Post Job Opening" onClear={handleClear} submitting={submitting} />
          </form>
        </div>
      </div>
    </div>
  )
}

// ── Recruiter reveal CTA ──────────────────────────────────────────────────────
const RECRUITER_PERKS = [
  'Reach verified HSE professionals across Africa',
  'Post a vacancy in under 5 minutes',
  'Direct contact with qualified candidates',
]

function RecruiterCallout({ open, onToggle }) {
  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-8 lg:px-10">
      <div className="px-6 sm:px-10">
        <div
          className="relative overflow-hidden rounded-2xl border px-8 py-8 transition-all duration-300 sm:px-10 sm:py-9"
          style={{
            borderColor: open ? 'rgba(250,115,4,0.45)' : 'rgba(250,115,4,0.2)',
            background:   open ? 'rgba(250,115,4,0.10)' : 'rgba(250,115,4,0.05)',
            boxShadow: open ? '0 8px 32px rgba(250,115,4,0.12)' : 'none',
          }}
        >
          <div className="absolute bottom-0 left-0 top-0 w-[3px] rounded-l-2xl bg-gradient-to-b from-[#fa7304] to-[#fa7304]/20" />

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-5">
              <div
                className="grid size-14 shrink-0 place-items-center rounded-2xl transition-all duration-300"
                style={{
                  background: open ? 'rgba(250,115,4,0.25)' : 'rgba(250,115,4,0.12)',
                  boxShadow: open ? '0 4px 16px rgba(250,115,4,0.3)' : 'none',
                }}
              >
                <Building2 size={26} className="text-[#fa7304]" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#fa7304]/75">
                  For Employers
                </p>
                <h3 className="mt-1.5 font-['Unbounded'] text-[19px] font-bold leading-snug text-white sm:text-[22px]">
                  Are You Recruiting HSE Talent?
                </h3>
                <p className="mt-2 max-w-[500px] text-[13px] leading-relaxed text-white/50">
                  Post a job opening and connect with verified occupational health &amp; safety
                  professionals — from frontline safety officers to senior HSE managers.
                </p>
                <ul className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
                  {RECRUITER_PERKS.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-[12px] text-white/50">
                      <CheckCircle2 size={13} className="shrink-0 text-[#fa7304]/70" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggle}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-7 py-3.5 text-[13px] font-bold text-white transition-all duration-300 ${
                open
                  ? 'bg-white/15 hover:bg-white/22 shadow-none'
                  : 'bg-[#fa7304] hover:bg-[#e86600] shadow-[0_4px_20px_rgba(250,115,4,0.4)]'
              }`}
            >
              {open ? 'Close Recruiter Form' : 'Post a Job Opening'}
              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
export function NetworkingForms() {
  const [recruiterOpen, setRecruiterOpen] = useState(false)

  return (
    <div className="pb-24">
      <JobSeekerFormBlock />

      {/* Divider */}
      <div className="mx-auto my-16 max-w-[1420px] px-4 sm:px-8 lg:px-10">
        <div className="mx-6 border-t border-white/8 sm:mx-10" />
      </div>

      <RecruiterCallout open={recruiterOpen} onToggle={() => setRecruiterOpen((v) => !v)} />

      <div
        className="overflow-hidden transition-all duration-500 ease-in-out"
        style={{
          maxHeight: recruiterOpen ? '5000px' : '0px',
          opacity:   recruiterOpen ? 1 : 0,
        }}
      >
        <div className="mt-14">
          <RecruiterFormBlock />
        </div>
      </div>
    </div>
  )
}
