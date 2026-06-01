import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BadgeInfo,
  Banknote,
  Check,
  ChevronLeft,
  CircleCheckBig,
  CreditCard,
  FileText,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
  X,
} from 'lucide-react'
import { trainingCourses } from '../../constants/trainingCourses.js'

const paymentMethods = [
  { id: 'card', label: 'Card Payment', description: 'Visa, Mastercard, and local debit cards', icon: CreditCard },
  { id: 'bank', label: 'Bank Transfer', description: 'Manual payment through your preferred bank', icon: Banknote },
  { id: 'wallet', label: 'Mobile Wallet', description: 'Pay with telebirr, m-pesa, or similar wallet', icon: Wallet },
]

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  organization: '',
  role: '',
  note: '',
  verificationCode: '',
}

function StepBadge({ step, currentStep, label }) {
  const active = currentStep === step
  const completed = currentStep > step

  return (
    <div
      className={[
        'flex items-center gap-3 rounded-full px-3 py-2 text-xs font-semibold transition-all',
        active
          ? 'bg-[#060e67] text-white shadow-lg shadow-[#060e67]/15'
          : completed
            ? 'bg-emerald-500/10 text-emerald-700'
            : 'bg-[#eef3fb] text-[#060e67]/45',
      ].join(' ')}
    >
      <span
        className={[
          'flex size-6 items-center justify-center rounded-full text-[11px] font-bold',
          active ? 'bg-white/15 text-white' : completed ? 'bg-emerald-500 text-white' : 'bg-white text-inherit',
        ].join(' ')}
      >
        {completed ? <Check size={12} /> : step}
      </span>
      <span className="whitespace-nowrap">{label}</span>
    </div>
  )
}

function TrainingOptionCard({ course, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={[
        'group relative overflow-hidden rounded-[18px] border text-left transition-all duration-300',
        selected
          ? 'border-[#fa7304] shadow-[0_14px_32px_rgba(6,14,103,0.18)] ring-4 ring-[#fa7304]/10'
          : 'border-[#dfe7f3] hover:border-[#fa7304]/35 hover:shadow-[0_12px_28px_rgba(6,14,103,0.08)]',
      ].join(' ')}
    >
      <div className="relative aspect-[1.16] overflow-hidden">
        <img src={course.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e67]/78 via-[#060e67]/22 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="flex items-end justify-between gap-3">
            <h3 className="max-w-[12rem] font-['Unbounded'] text-[13px] font-semibold uppercase leading-snug tracking-wide text-white">
              {course.title}
            </h3>
            {selected && (
              <span className="flex size-8 items-center justify-center rounded-full bg-[#fa7304] text-[#060e67] shadow-lg shadow-[#fa7304]/30">
                <Check size={16} />
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

function TextField({ label, icon: Icon, ...props }) {
  return (
    <label className="space-y-2">
      <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#060e67]/45">
        {Icon && <Icon size={14} />}
        {label}
      </span>
      <input
        {...props}
        className="h-12 w-full rounded-2xl border border-[#dfe7f3] bg-white px-4 text-sm font-medium text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/25 focus:border-[#fa7304]/35 focus:ring-4 focus:ring-[#fa7304]/8"
      />
    </label>
  )
}

export function TrainingEnrollmentDrawer({ open, onClose }) {
  const [step, setStep] = useState(1)
  const [selectedTrainingId, setSelectedTrainingId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState(initialForm)

  const selectedTraining = useMemo(
    () => trainingCourses.find((course) => course.id === selectedTrainingId) ?? null,
    [selectedTrainingId],
  )

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      setStep(1)
      setSelectedTrainingId('')
      setPaymentMethod('card')
      setSubmitted(false)
      setFormData(initialForm)
    }
  }, [open])

  const updateField = (field) => (event) => {
    const { value } = event.target
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const handleContinue = () => {
    if (step === 1 && selectedTraining) {
      setStep(2)
      return
    }
    if (step < 4) {
      setStep((current) => current + 1)
    }
  }

  const handleSubmit = () => {
    setSubmitted(true)
  }

  const canContinue = step === 1 ? Boolean(selectedTraining) : true
  const canVerify = formData.verificationCode.trim().length >= 4
  const applicationNumber = 'AFR-' + (formData.phone.replace(/\D/g, '').slice(-4) || '2026') + '-01'

  return (
    <div
      className={[
        'fixed inset-0 z-[60] transition-opacity duration-300',
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="Close training drawer"
        className="absolute inset-0 bg-[#060e67]/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className={[
          'absolute right-0 top-0 flex h-full w-full max-w-[1100px] flex-col bg-[#f6f8fd] shadow-[0_30px_90px_rgba(6,14,103,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        <div className="border-b border-[#dfe7f3] bg-white px-4 py-3 sm:px-5">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Training enrollment</p>
              <h2 className="mt-1 font-['Unbounded'] text-lg font-bold leading-tight text-[#060e67] sm:text-xl">
                Select, continue, and complete your application
              </h2>
              <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-[#060e67]/58 sm:text-sm">
                Choose a training, enter your details, pick a payment method, and verify the payment.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#dfe7f3] bg-white text-[#060e67]/55 transition hover:border-[#fa7304]/25 hover:text-[#fa7304]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="border-b border-[#dfe7f3] bg-white px-4 py-3 sm:px-5">
          <div className="flex flex-wrap gap-2">
            <StepBadge step={1} currentStep={step} label="Training" />
            <StepBadge step={2} currentStep={step} label="Details" />
            <StepBadge step={3} currentStep={step} label="Payment" />
            <StepBadge step={4} currentStep={step} label="Verification" />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {submitted ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-[28px] border border-emerald-200 bg-white px-6 py-12 text-center shadow-[0_18px_50px_rgba(6,14,103,0.08)]">
              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <CircleCheckBig size={30} />
              </div>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-600">Application submitted</p>
              <h3 className="mt-2 font-['Unbounded'] text-2xl font-bold text-[#060e67]">Verification complete</h3>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#060e67]/60">
                Your enrollment has been verified successfully. An SMS confirmation with your application number has been prepared for the phone number you entered.
              </p>
              <div className="mt-8 rounded-3xl border border-[#dfe7f3] bg-[#f6f8fd] px-6 py-4 text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#060e67]/40">Reference number</p>
                <p className="mt-2 font-['Unbounded'] text-lg font-bold text-[#060e67]">{applicationNumber}</p>
                <p className="mt-2 text-sm text-[#060e67]/60">
                  SMS to {formData.phone || 'your phone number'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-[#060e67] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0c157f]"
              >
                Done
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.85fr)]">
              <div className="space-y-5">
                {step === 1 && (
                  <section className="rounded-[28px] border border-[#dfe7f3] bg-white p-4 shadow-[0_18px_50px_rgba(6,14,103,0.06)] sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step 1</p>
                        <h3 className="mt-1 font-['Unbounded'] text-xl font-bold text-[#060e67]">Select and Continue</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#060e67]/60">
                          Choose one training to begin your enrollment application.
                        </p>
                      </div>
                      <div className="hidden rounded-2xl bg-[#060e67]/5 px-4 py-3 text-right sm:block">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#060e67]/40">Available trainings</p>
                        <p className="mt-1 text-lg font-bold text-[#060e67]">{trainingCourses.length}</p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {trainingCourses.map((course) => (
                        <TrainingOptionCard
                          key={course.id}
                          course={course}
                          selected={selectedTrainingId === course.id}
                          onSelect={() => setSelectedTrainingId(course.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {step >= 2 && (
                  <section className="rounded-[28px] border border-[#dfe7f3] bg-white p-5 shadow-[0_18px_50px_rgba(6,14,103,0.06)] sm:p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {step}</p>
                        <h3 className="mt-1 font-['Unbounded'] text-xl font-bold text-[#060e67]">
                          {step === 2 ? 'Applicant information' : step === 3 ? 'Payment method' : 'Payment verification'}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep((current) => Math.max(1, current - 1))}
                        className="inline-flex items-center gap-2 rounded-2xl border border-[#dfe7f3] bg-white px-4 py-2 text-sm font-bold text-[#060e67] transition hover:border-[#fa7304]/25 hover:text-[#fa7304]"
                      >
                        <ChevronLeft size={16} />
                        Back
                      </button>
                    </div>

                    {step === 2 && (
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <TextField label="First name" icon={UserRound} value={formData.firstName} onChange={updateField('firstName')} placeholder="First name" />
                        <TextField label="Last name" icon={UserRound} value={formData.lastName} onChange={updateField('lastName')} placeholder="Last name" />
                        <TextField label="Email address" icon={BadgeInfo} value={formData.email} onChange={updateField('email')} placeholder="name@example.com" type="email" />
                        <TextField label="Phone number" icon={Phone} value={formData.phone} onChange={updateField('phone')} placeholder="+251 ..." />
                        <TextField label="Organization" icon={FileText} value={formData.organization} onChange={updateField('organization')} placeholder="Company / institution" />
                        <TextField label="Role / Job title" icon={Sparkles} value={formData.role} onChange={updateField('role')} placeholder="Your role" />
                        <label className="sm:col-span-2 space-y-2">
                          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#060e67]/45">Additional note</span>
                          <textarea
                            rows={4}
                            value={formData.note}
                            onChange={updateField('note')}
                            placeholder="Any special request or preferred schedule"
                            className="w-full rounded-2xl border border-[#dfe7f3] bg-white px-4 py-3 text-sm font-medium text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/25 focus:border-[#fa7304]/35 focus:ring-4 focus:ring-[#fa7304]/8"
                          />
                        </label>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="mt-5 grid gap-4">
                        {paymentMethods.map((method) => {
                          const active = paymentMethod === method.id
                          const Icon = method.icon
                          return (
                            <button
                              key={method.id}
                              type="button"
                              onClick={() => setPaymentMethod(method.id)}
                              className={[
                                'flex items-center gap-4 rounded-3xl border p-4 text-left transition-all duration-300',
                                active
                                  ? 'border-[#fa7304] bg-[#fa7304]/5 shadow-[0_12px_28px_rgba(250,115,4,0.1)]'
                                  : 'border-[#dfe7f3] bg-white hover:border-[#fa7304]/30 hover:bg-[#f6f8fd]',
                              ].join(' ')}
                            >
                              <div className={[
                                'flex size-12 items-center justify-center rounded-2xl',
                                active ? 'bg-[#fa7304] text-[#060e67]' : 'bg-[#060e67]/5 text-[#060e67]',
                              ].join(' ')}>
                                <Icon size={20} />
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-[#060e67]">{method.label}</p>
                                <p className="mt-1 text-sm leading-relaxed text-[#060e67]/55">{method.description}</p>
                              </div>
                              {active && <Check className="text-[#fa7304]" size={18} />}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {step === 4 && (
                      <div className="mt-5 space-y-4">
                        <div className="rounded-3xl border border-[#dfe7f3] bg-[#f6f8fd] p-5">
                          <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-10 items-center justify-center rounded-2xl bg-[#060e67] text-white">
                              <ShieldCheck size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#060e67]">Verification code</p>
                              <p className="mt-1 text-sm leading-relaxed text-[#060e67]/60">
                                Enter the payment verification code you received by SMS after completing the payment.
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                            <label className="space-y-2">
                              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#060e67]/45">Verification code</span>
                              <input
                                value={formData.verificationCode}
                                onChange={updateField('verificationCode')}
                                placeholder="Enter code"
                                className="h-12 w-full rounded-2xl border border-[#dfe7f3] bg-white px-4 text-sm font-medium text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/25 focus:border-[#fa7304]/35 focus:ring-4 focus:ring-[#fa7304]/8"
                              />
                            </label>
                            <div className="rounded-2xl bg-white px-4 py-3 text-sm text-[#060e67]/55">
                              <p className="font-semibold text-[#060e67]">SMS will confirm</p>
                              <p className="mt-1">Your application number will be sent to {formData.phone || 'your mobile number'}.</p>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-3xl border border-[#dfe7f3] bg-white p-4">
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#060e67]/40">Summary</p>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <SummaryItem label="Training" value={selectedTraining?.title || 'Not selected'} />
                            <SummaryItem label="Applicant" value={[formData.firstName, formData.lastName].filter(Boolean).join(' ') || 'Not provided'} />
                            <SummaryItem label="Payment method" value={paymentMethods.find((method) => method.id === paymentMethod)?.label || ''} />
                            <SummaryItem label="Phone" value={formData.phone || 'Not provided'} />
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </div>

              <aside className="space-y-4 xl:sticky xl:top-0 xl:self-start">
                <div className="rounded-[28px] border border-[#dfe7f3] bg-white p-4 shadow-[0_18px_50px_rgba(6,14,103,0.06)]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fa7304]">Your selection</p>
                  <div className="mt-3 rounded-3xl bg-[#060e67] p-4 text-white">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/55">Training</p>
                    <p className="mt-2 font-['Unbounded'] text-lg font-bold leading-snug">
                      {selectedTraining?.title || 'Pick a training to continue'}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-white/65">
                      {selectedTraining
                        ? 'You can now continue to fill in your details, select a payment option, and verify your enrollment.'
                        : 'Select any card from the training grid to unlock the next step.'}
                    </p>
                  </div>

                  <div className="mt-3 rounded-3xl border border-[#dfe7f3] bg-[#f6f8fd] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-2xl bg-[#fa7304]/10 text-[#fa7304]">
                        <Sparkles size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#060e67]">Process flow</p>
                        <p className="text-sm text-[#060e67]/55">Training, details, payment, verification.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[28px] border border-[#dfe7f3] bg-white p-4 shadow-[0_18px_50px_rgba(6,14,103,0.06)]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#060e67]/40">Need help?</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#060e67]/60">
                    The actual payment and SMS delivery will be connected later. This frontend flow is ready for backend wiring.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>

        {!submitted && (
          <div className="border-t border-[#dfe7f3] bg-white px-4 py-3 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] text-[#060e67]/55">
                {step === 1
                  ? 'Select a training to unlock the next step.'
                  : step === 2
                    ? 'Fill in the applicant information.'
                    : step === 3
                      ? 'Choose a payment method.'
                      : 'Verify the payment to submit your application.'}
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl border border-[#dfe7f3] bg-white px-4 py-2.5 text-sm font-bold text-[#060e67] transition hover:border-[#fa7304]/25 hover:text-[#fa7304]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={step === 4 ? handleSubmit : handleContinue}
                  disabled={step === 1 ? !canContinue : step === 4 ? !canVerify : false}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#fa7304] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#e86600] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {step === 4 ? 'Verify & Submit' : 'Continue'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryItem({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#f6f8fd] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#060e67]/40">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-[#060e67]">{value}</p>
    </div>
  )
}