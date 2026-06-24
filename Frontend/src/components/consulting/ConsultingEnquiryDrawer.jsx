import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronLeft,
  Clock,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  Mail,
  MessageSquare,
  Phone,
  Shield,
  Star,
  User,
  UserPlus,
  Video,
  X,
} from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { submitConsultingInquiry } from '../../lib/trainingApi.js'
import {
  AUTH_STEP, MODE_SELECTOR_CONFIG,
  INITIAL_AUTH_FORM, COMING_SOON_DELIVERY_MESSAGE, isComingSoonDeliveryMode, cx,
} from '../enquiry/enquiryShared.js'
import { StepBar } from '../enquiry/StepBar.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'

/* ─── constants ─── */
const STEPS = [
  { id: 1, label: 'Service' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Review' },
]

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  organization: '', role: '', projectDescription: '', timeline: '',
}

/* ─── main drawer ─── */
export function ConsultingEnquiryDrawer({
  open,
  onClose,
  defaultMode = null,
  availableModes = null,
  defaultServiceId = null,
}) {
  const { consulting: consultingCatalog } = useCatalog()
  const { user: authUser, token, login, register, logout } = useAuth()
  const [step, setStep] = useState(1)
  const [selectedServiceId, setSelectedServiceId] = useState(null)
  const [deliveryMode, setDeliveryMode] = useState(defaultMode ?? 'classroom')
  const [hoveredId, setHoveredId] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [referenceCode, setReferenceCode] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(INITIAL_AUTH_FORM)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [comingSoonNotice, setComingSoonNotice] = useState('')
  const panelRef = useRef(null)
  useFocusTrap(panelRef, open)

  const service = useMemo(
    () => consultingCatalog.find((c) => c.id === selectedServiceId) ?? null,
    [selectedServiceId, consultingCatalog],
  )

  // Delivery modes: always follow the selected service's own modes; fall back to
  // the prop while no service is chosen yet.
  const serviceDeliveryModes = useMemo(() => {
    if (service) return service.deliveryModes ?? []
    return availableModes ?? []
  }, [service, availableModes])

  const needsAuthStep = false
  const effectiveSteps = needsAuthStep ? [AUTH_STEP, ...STEPS] : STEPS
  const startStep = needsAuthStep ? 0 : 1
  const totalSteps = effectiveSteps.length
  const stepN = needsAuthStep ? step + 1 : step

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  // The effects below intentionally synchronise state to this always-mounted
  // drawer's open/prop lifecycle (initialise on open, reset on close, keep the
  // delivery mode / selection valid). setState-in-effect is the correct pattern
  // here — there is no "onOpen" event — so the rule is scoped off for this block.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (open) {
      let mode = defaultMode ?? 'classroom'
      if (isComingSoonDeliveryMode(mode)) mode = 'classroom'
      setDeliveryMode(mode)
      setComingSoonNotice('')
      // Prefill from the unified (global) session if already signed in.
      if (authUser) {
        setForm((f) => ({
          ...f,
          firstName: authUser.firstName || f.firstName,
          lastName: authUser.lastName || f.lastName,
          email: authUser.email || f.email,
        }))
      }
      const isNeedsAuth = false
      setStep(isNeedsAuth && !authUser ? 0 : 1)
      return
    }
    setStep(1); setSelectedServiceId(null); setDeliveryMode(defaultMode ?? 'classroom')
    setForm(INITIAL_FORM); setSubmitting(false); setSubmitError(''); setShowModal(false)
    setReferenceCode(''); setHoveredId(null)
    setAuthMode('login'); setAuthForm(INITIAL_AUTH_FORM); setAuthError(''); setComingSoonNotice('')
  }, [open]) // eslint-disable-line

  // When service changes, keep current mode if valid, else reset to first.
  useEffect(() => {
    if (!service) return
    const modes = service.deliveryModes ?? []
    if (modes.length === 0) return
    const available = modes.map((m) => m.mode)
    if (!available.includes(deliveryMode) || isComingSoonDeliveryMode(deliveryMode)) {
      const firstAvailable = modes.find((m) => !isComingSoonDeliveryMode(m.mode))
      setDeliveryMode(firstAvailable?.mode ?? modes[0].mode)
    }
  }, [service?.id]) // eslint-disable-line

  // Auto-select the service that matches defaultServiceId on open.
  useEffect(() => {
    if (!open || !defaultServiceId) return
    if (selectedServiceId) return
    const match = consultingCatalog.find((c) => c.id === defaultServiceId)
    if (match) setSelectedServiceId(match.id)
  }, [open, defaultServiceId]) // eslint-disable-line
  /* eslint-enable react-hooks/set-state-in-effect */

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const setAuth = (field) => (e) => setAuthForm((f) => ({ ...f, [field]: e.target.value }))

  const handleAuth = async () => {
    setAuthError('')
    if (authMode === 'signup') {
      if (!authForm.firstName || !authForm.lastName || !authForm.email || !authForm.password) {
        setAuthError('All fields are required.'); return
      }
      if (authForm.password.length < 6) { setAuthError('Password must be at least 6 characters.'); return }
      if (authForm.password !== authForm.confirmPassword) { setAuthError('Passwords do not match.'); return }
    } else {
      if (!authForm.email || !authForm.password) { setAuthError('Email and password are required.'); return }
    }
    setAuthLoading(true)
    try {
      // Unified auth: persists into the global session (header reflects it too).
      const user = authMode === 'signup'
        ? await register(authForm.firstName, authForm.lastName, authForm.email, authForm.password)
        : await login(authForm.email, authForm.password)
      setForm((f) => ({
        ...f,
        firstName: user.firstName || f.firstName,
        lastName: user.lastName || f.lastName,
        email: user.email || f.email,
      }))
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const canContinue =
    step === 0 ? Boolean(authUser) :
    step === 1 ? Boolean(service) :
    step === 2 ? Boolean(form.firstName && form.lastName && form.email && form.phone) :
    true

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const body = new FormData()
      body.append('serviceId', selectedServiceId)
      body.append('deliveryMode', deliveryMode)
      body.append('firstName', form.firstName)
      body.append('lastName', form.lastName)
      body.append('email', form.email)
      body.append('phone', form.phone)
      if (form.organization) body.append('organization', form.organization)
      if (form.role) body.append('roleTitle', form.role)
      if (form.projectDescription) body.append('projectDescription', form.projectDescription)
      if (form.timeline) body.append('preferredTimeline', form.timeline)
      const data = await submitConsultingInquiry(body, token)
      setReferenceCode(data.inquiry?.referenceCode || '')
      setShowModal(true)
    } catch (err) {
      setSubmitError(err.message || 'Could not submit inquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const footerBtnLabel =
    step < 3 ? 'Continue' :
    submitting ? 'Submitting…' :
    'SUBMIT INQUIRY'

  const fullName = [form.firstName, form.lastName].filter(Boolean).join(' ')
  const serviceTitle = service
    ? (service.titleLines ? service.titleLines.join(' ') : service.title) ?? ''
    : ''

  return (
    <>
      <div
        className={cx(
          'fixed inset-0 z-[60] transition-opacity duration-300',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden={!open}
      >
        <button type="button" aria-label="Close" onClick={onClose}
          className="absolute inset-0 bg-navy/65 backdrop-blur-[4px]" />

        {/* Panel */}
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Consulting enquiry"
          className={cx(
          'absolute right-0 top-0 flex h-full w-full max-w-[800px] flex-col bg-[#f2f4fb] shadow-[0_0_80px_rgba(6,14,103,0.32)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'translate-x-0' : 'translate-x-full',
        )}>

          {/* ── Header ── */}
          <header className="relative shrink-0 overflow-hidden bg-navy">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -right-16 -top-16 size-48 rounded-full bg-accent/14 blur-3xl" />
              <div className="absolute -left-8 bottom-0 size-32 rounded-full bg-[#1a3cff]/10 blur-2xl" />
            </div>
            <div className="relative flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/18 text-accent">
                  {step === 0 ? <LogIn size={17} /> : <Briefcase size={17} />}
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-accent/90">
                    {deliveryMode === 'webinar' ? 'Webinar Consulting' : 'Consulting Service'}
                  </p>
                  <h2 className="font-display text-[15px] font-bold leading-tight text-white">
                    {step === 0 ? 'Your Account' : 'Request a Consultation'}
                  </h2>
                </div>
              </div>
              <div className="hidden sm:block"><StepBar current={step} steps={effectiveSteps} /></div>
              <button type="button" onClick={onClose}
                className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/8 text-white/50 transition hover:bg-white/14 hover:text-white">
                <X size={15} />
              </button>
            </div>
            <div className="px-6 pb-4 sm:hidden"><StepBar current={step} steps={effectiveSteps} /></div>
          </header>

          {/* ── Body ── */}
          <div className="min-h-0 flex-1 overflow-y-auto">

            {/* ══════ STEP 0 — Auth ══════ */}
            {step === 0 && (
              <div className="px-6 py-6 pb-24">
                <div className="mb-7">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step 1 of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">
                    {authUser ? `Welcome, ${authUser.firstName}!` : authMode === 'login' ? 'Welcome back' : 'Create your account'}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">
                    {authUser
                      ? `You're signed in as ${authUser.email}. Click Continue to proceed.`
                      : authMode === 'login'
                      ? 'Sign in to your Afriosh account to continue.'
                      : 'Create your account to access Afriosh consulting services.'}
                  </p>
                </div>

                {authUser ? (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-[0_6px_24px_rgba(6,14,103,0.08)]">
                      <div className="h-1 w-full bg-gradient-to-r from-emerald-400 to-emerald-500" />
                      <div className="flex items-center gap-4 p-5">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-navy font-display text-[18px] font-bold text-white shadow-[0_4px_14px_rgba(6,14,103,0.28)]">
                          {authUser.firstName?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-display text-[14px] font-bold text-navy">
                              {authUser.firstName} {authUser.lastName}
                            </p>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <Check size={9} strokeWidth={3} /> Verified
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] text-navy/50">{authUser.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-[#f0f8f4] p-4">
                      <p className="text-[12px] leading-relaxed text-emerald-800">
                        Your account is verified. Click <strong>Continue</strong> below to proceed to service selection.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { logout(); setAuthForm(INITIAL_AUTH_FORM) }}
                      className="text-[11px] font-semibold text-navy/70 transition hover:text-accent"
                    >
                      Sign in with a different account
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex rounded-2xl bg-[#eef0f8] p-1">
                      {[['login', LogIn, 'Sign In'], ['signup', UserPlus, 'Create Account']].map(([mode, Icon, label]) => (
                        <button key={mode} type="button"
                          onClick={() => { setAuthMode(mode); setAuthError('') }}
                          className={cx(
                            'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-bold transition-all duration-200',
                            authMode === mode
                              ? 'bg-white text-navy shadow-[0_2px_10px_rgba(6,14,103,0.12)]'
                              : 'text-navy/70 hover:text-navy/70',
                          )}
                        >
                          <Icon size={13} />{label}
                        </button>
                      ))}
                    </div>

                    {authError && (
                      <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
                        <X size={14} className="mt-0.5 shrink-0 text-rose-500" />
                        <p className="text-[12px] font-semibold text-rose-700">{authError}</p>
                      </div>
                    )}

                    {authMode === 'signup' && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <ModernField label="First Name" value={authForm.firstName} onChange={setAuth('firstName')} placeholder="Abebe" icon={User} required />
                        <ModernField label="Last Name" value={authForm.lastName} onChange={setAuth('lastName')} placeholder="Kebede" icon={User} required />
                      </div>
                    )}

                    <ModernField label="Email Address" value={authForm.email} onChange={setAuth('email')} placeholder="name@company.com" icon={Mail} type="email" required />
                    <PasswordField label="Password" value={authForm.password} onChange={setAuth('password')} placeholder={authMode === 'login' ? '••••••••' : 'Min 6 characters'} />

                    {authMode === 'login' && (
                      <div className="-mt-2 text-right">
                        <button type="button" className="text-[11px] font-semibold text-accent hover:underline">
                          Forgot your password?
                        </button>
                      </div>
                    )}

                    {authMode === 'signup' && (
                      <PasswordField label="Confirm Password" value={authForm.confirmPassword} onChange={setAuth('confirmPassword')} placeholder="Re-enter password" />
                    )}

                    <button type="button" onClick={handleAuth} disabled={authLoading}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-navy py-3.5 text-[13px] font-bold text-white shadow-[0_4px_18px_rgba(6,14,103,0.22)] transition hover:bg-[#0c157f] disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      {authLoading
                        ? <><Loader2 size={15} className="animate-spin" /> Please wait…</>
                        : authMode === 'login'
                        ? <><LogIn size={15} /> Sign In to Afriosh</>
                        : <><UserPlus size={15} /> Create My Account</>}
                    </button>

                    <p className="text-center text-[10px] text-navy/60">
                      {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                      <button type="button"
                        onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError('') }}
                        className="font-bold text-accent hover:underline"
                      >
                        {authMode === 'login' ? 'Create one now' : 'Sign in'}
                      </button>
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 1 — Service selection ══════ */}
            {step === 1 && (
              <div className="px-6 py-6">
                <div className="mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {stepN} of {totalSteps}</p>
                  <h3 className="mt-1 font-display text-[17px] font-bold text-navy">Choose a consulting service</h3>
                  <p className="mt-1 text-[12px] text-navy/48">Select the service that best fits your organisation's needs.</p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {consultingCatalog.map((c) => {
                    const sel = selectedServiceId === c.id
                    const hov = hoveredId === c.id
                    const title = c.titleLines ? c.titleLines.join(' ') : c.title
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedServiceId(c.id)}
                        onMouseEnter={() => setHoveredId(c.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className={cx(
                          'group relative overflow-hidden rounded-2xl text-left transition-all duration-300 focus:outline-none',
                          sel
                            ? 'shadow-[0_8px_28px_rgba(250,115,4,0.28)] ring-[2.5px] ring-accent'
                            : 'shadow-[0_4px_14px_rgba(6,14,103,0.1)] ring-1 ring-white/0 hover:shadow-[0_8px_22px_rgba(6,14,103,0.16)]',
                        )}
                        style={{ aspectRatio: '3/4' }}
                      >
                        <img
                          src={c.image}
                          alt={title}
                          className={cx(
                            'absolute inset-0 h-full w-full object-cover transition-transform duration-500',
                            (sel || hov) ? 'scale-105' : 'scale-100',
                          )}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/45 to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />

                        {sel && (
                          <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-accent shadow-lg shadow-accent/40">
                            <Check size={11} className="text-white" strokeWidth={3} />
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-3.5">
                          <span className="mb-1.5 inline-block rounded-md bg-accent/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white">
                            Consulting
                          </span>
                          <h4 className="font-display text-[11px] font-bold leading-snug tracking-wide text-white">
                            {title}
                          </h4>
                          {c.duration && (
                            <p className="mt-1 flex items-center gap-1 text-[10px] text-white/55">
                              <Clock size={9} />{c.duration}
                            </p>
                          )}
                          <div className={cx(
                            'mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-200',
                            sel ? 'bg-accent text-white' : 'bg-white/15 text-white/70 group-hover:bg-white/25 group-hover:text-white',
                          )}>
                            {sel ? <><Check size={9} strokeWidth={3} /> Selected</> : 'Select'}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Delivery mode selector */}
                {service && serviceDeliveryModes.length > 0 && (
                  <div className="mt-7">
                    <h4 className="mb-3 font-display text-[13px] font-bold text-navy">Delivery Mode</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {serviceDeliveryModes.map((dm) => {
                        const cfg = MODE_SELECTOR_CONFIG[dm.mode]
                        if (!cfg) return null
                        const { Icon } = cfg
                        const isActive = deliveryMode === dm.mode
                        const comingSoon = isComingSoonDeliveryMode(dm.mode)
                        return (
                          <button
                            key={dm.mode}
                            type="button"
                            disabled={comingSoon}
                            onClick={() => {
                              if (comingSoon) {
                                setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE)
                                return
                              }
                              setComingSoonNotice('')
                              setDeliveryMode(dm.mode)
                            }}
                            className={cx(
                              'flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3.5 text-[11px] font-bold transition-all',
                              comingSoon
                                ? 'cursor-not-allowed border-line/60 bg-surface text-navy/35 grayscale'
                                : isActive ? cfg.activeClass : cfg.inactiveClass,
                            )}
                          >
                            <Icon size={17} className={comingSoon ? 'opacity-50' : undefined} />
                            <span>{dm.label}</span>
                            {comingSoon ? (
                              <span className="text-[8px] font-black uppercase tracking-wider text-navy/40">Coming soon</span>
                            ) : dm.duration ? (
                              <span className="text-[9px] font-medium opacity-60">{dm.duration}</span>
                            ) : null}
                          </button>
                        )
                      })}
                    </div>
                    {comingSoonNotice && (
                      <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] font-semibold leading-relaxed text-amber-900">
                        {comingSoonNotice}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 2 — Details ══════ */}
            {step === 2 && (
              <div className="px-6 py-6 pb-20">
                <div className="mb-8">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {stepN} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">Your details</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">
                    Tell us about yourself and your project so we can prepare the right proposal.
                  </p>
                </div>

                {/* Selected service pill */}
                {service && (
                  <div className="group relative mb-10 overflow-hidden rounded-[24px] border border-navy/5 bg-white p-4 shadow-[0_10px_30px_-10px_rgba(6,14,103,0.12)]">
                    <div className="absolute right-0 top-0 -mr-4 -mt-4 size-24 rounded-full bg-accent/5 blur-2xl transition-all group-hover:bg-accent/10" />
                    <div className="flex items-center gap-4">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl shadow-sm">
                        <img src={service.image} alt="" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent">Selected Service</p>
                        <h4 className="mt-1 truncate font-display text-[13px] font-bold text-navy">{serviceTitle}</h4>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1 text-[11px] font-medium text-navy/70">
                            <Clock size={11} className="text-accent" />{service.duration || 'Project-Based'}
                          </span>
                          <span className="h-3 w-px bg-navy/10" />
                          <span className="flex items-center gap-1 text-[11px] font-medium text-navy/70">
                            {deliveryMode === 'webinar' ? <Video size={11} className="text-violet-500" /> : <GraduationCap size={11} className="text-royal" />}
                            {deliveryMode === 'webinar' ? 'Webinar' : 'On-Site'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-10">
                  {/* Identity */}
                  <div>
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-navy text-white shadow-[0_4px_12px_rgba(6,14,103,0.2)]">
                        <User size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold uppercase tracking-wider text-navy">Your Identity</h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-navy/10 to-transparent" />
                    </div>
                    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
                      <ModernField label="First Name" value={form.firstName} onChange={set('firstName')} placeholder="e.g. Abebe" icon={User} required />
                      <ModernField label="Last Name" value={form.lastName} onChange={set('lastName')} placeholder="e.g. Kebede" icon={User} required />
                      <ModernField label="Email Address" value={form.email} onChange={set('email')} placeholder="name@company.com" icon={Mail} type="email" required />
                      <ModernField label="WhatsApp / Phone" value={form.phone} onChange={set('phone')} placeholder="+251 9…" icon={Phone} required />
                    </div>
                  </div>

                  {/* Organisation */}
                  <div>
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-white shadow-[0_4px_12px_rgba(250,115,4,0.2)]">
                        <Briefcase size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold uppercase tracking-wider text-navy">Organisation</h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-accent/10 to-transparent" />
                    </div>
                    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
                      <ModernField label="Organisation / Company" value={form.organization} onChange={set('organization')} placeholder="Company, NGO or Self" icon={FileText} />
                      <ModernField label="Your Role / Title" value={form.role} onChange={set('role')} placeholder="e.g. Safety Manager" icon={Shield} />
                    </div>
                  </div>

                  {/* Project brief */}
                  <div className="space-y-5 rounded-2xl border border-navy/5 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <MessageSquare size={13} className="text-accent" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-navy/60">Project Brief</span>
                    </div>
                    <div>
                      <label className="mb-2 block text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65">
                        Project Description <span className="text-accent">*</span>
                      </label>
                      <textarea
                        value={form.projectDescription}
                        onChange={set('projectDescription')}
                        rows={4}
                        placeholder="Describe the scope and goals of your project, the number of sites, known hazards, or any specific requirements…"
                        className="w-full resize-none rounded-xl border-2 border-[#f0f2f8] bg-surface p-4 text-[13px] font-medium text-navy outline-none transition-all placeholder:text-navy/55 focus:border-accent/30 focus:bg-white"
                      />
                    </div>
                    <ModernField
                      label="Preferred Timeline"
                      value={form.timeline}
                      onChange={set('timeline')}
                      placeholder="e.g. Within 1 month, Q3 2025, ASAP"
                      icon={Clock}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ══════ STEP 3 — Review ══════ */}
            {step === 3 && (
              <div className="space-y-7 px-6 py-6 pb-20">
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {stepN} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">Review & Submit</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">
                    Confirm your details before sending the inquiry to our team.
                  </p>
                </div>

                {/* Service summary card */}
                {service && (
                  <div className="group relative overflow-hidden rounded-[24px] bg-navy p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.3)]">
                    <img src={service.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-accent">
                        <div className="size-1.5 animate-pulse rounded-full bg-accent" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Requesting</span>
                      </div>
                      <h4 className="mt-2 max-w-[80%] font-display text-[15px] font-bold leading-tight text-white">
                        {serviceTitle}
                      </h4>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          <Clock size={12} className="text-accent" />
                          <span className="text-[11px] font-bold text-white/90">{service.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          {deliveryMode === 'webinar'
                            ? <Video size={12} className="text-violet-400" />
                            : <GraduationCap size={12} className="text-[#93b4ff]" />}
                          <span className="text-[11px] font-bold text-white/90">
                            {deliveryMode === 'webinar' ? 'Webinar' : 'On-Site'}
                          </span>
                        </div>
                        {service.level && (
                          <div className="flex items-center gap-1.5 text-white/65">
                            <Star size={10} />
                            <span className="text-[11px] font-bold">{service.level}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Details grid */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[20px] border border-navy/5 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={12} className="text-accent" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">Contact</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Full Name" value={fullName} />
                      <ReviewRow label="Email" value={form.email} />
                      <ReviewRow label="Phone" value={form.phone} />
                      {form.organization && <ReviewRow label="Organisation" value={form.organization} />}
                      {form.role && <ReviewRow label="Role" value={form.role} />}
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-navy/5 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <Briefcase size={12} className="text-accent" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">Project</span>
                    </div>
                    <div className="space-y-3">
                      {form.timeline && <ReviewRow label="Timeline" value={form.timeline} accent />}
                      {form.projectDescription && (
                        <div className="border-b border-[#f2f4fb] py-2 last:border-0">
                          <span className="text-[11px] text-navy/70">Description</span>
                          <p className="mt-1 text-[11px] font-semibold leading-relaxed text-navy">
                            {form.projectDescription}
                          </p>
                        </div>
                      )}
                      {!form.timeline && !form.projectDescription && (
                        <p className="text-[12px] text-navy/60">No project brief added</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-100/50 bg-amber-50/50 p-4">
                  <p className="text-[11px] leading-relaxed text-navy/60">
                    By submitting, you agree that the above details are accurate. A member of our consulting team will contact you at <span className="font-bold text-navy">{form.email}</span> within 2 business days to discuss your project and provide a tailored proposal.
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* ── Footer ── */}
          <footer className="shrink-0 border-t border-[#e2e8f5] bg-white px-6 py-3.5">
            {submitError && (
              <p className="mb-2 text-center text-[11px] font-semibold text-rose-600">{submitError}</p>
            )}
            <div className="flex items-center justify-between gap-3">
              {step > startStep ? (
                <button type="button" onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e4eaf5] px-4 py-2 text-[12px] font-bold text-navy/55 transition hover:border-accent/25 hover:text-accent">
                  <ChevronLeft size={13} /> Back
                </button>
              ) : (
                <button type="button" onClick={onClose}
                  className="rounded-xl border border-[#e4eaf5] px-4 py-2 text-[12px] font-bold text-navy/70 transition hover:text-navy">
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={step === 3 ? handleSubmit : () => setStep((s) => s + 1)}
                disabled={!canContinue || submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(250,115,4,0.30)] transition hover:bg-accent-dark hover:shadow-[0_6px_18px_rgba(250,115,4,0.38)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                {footerBtnLabel} <ArrowRight size={13} />
              </button>
            </div>
          </footer>

        </div>
      </div>

      {showModal && (
        <ConsultingSuccessModal
          onClose={() => { setShowModal(false); onClose() }}
          email={form.email}
          referenceCode={referenceCode}
          serviceTitle={serviceTitle}
        />
      )}
    </>
  )
}

/* ─── ModernField ─── */
function ModernField({ label, icon: Icon, required, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <div className="group relative">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65 transition-colors group-focus-within:text-accent">
        {Icon && <Icon size={10} className={cx('transition-colors', focused ? 'text-accent' : 'text-navy/55')} />}
        {label}{required && <span className="text-accent">*</span>}
      </label>
      <div className="relative mt-2">
        <input
          {...props}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cx(
            'h-12 w-full rounded-xl border-2 bg-white px-4 text-[13px] font-semibold text-navy outline-none transition-all duration-250',
            focused ? 'border-accent/40 shadow-[0_4px_16px_rgba(250,115,4,0.08)]' : 'border-[#f0f2f8] group-hover:border-[#e2e8f5]',
          )}
        />
      </div>
    </div>
  )
}

/* ─── PasswordField ─── */
function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  const [focused, setFocused] = useState(false)
  return (
    <div className="group relative">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65 transition-colors group-focus-within:text-accent">
        <Lock size={10} className={cx('transition-colors', focused ? 'text-accent' : 'text-navy/55')} />
        {label}<span className="text-accent">*</span>
      </label>
      <div className="relative mt-2">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cx(
            'h-12 w-full rounded-xl border-2 bg-white pl-4 pr-12 text-[13px] font-semibold text-navy outline-none transition-all duration-250',
            focused ? 'border-accent/40 shadow-[0_4px_16px_rgba(250,115,4,0.08)]' : 'border-[#f0f2f8] group-hover:border-[#e2e8f5]',
          )}
        />
        <button type="button" tabIndex={-1} onClick={() => setShow((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy/60 transition hover:text-navy/60">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

/* ─── ReviewRow ─── */
function ReviewRow({ label, value, accent }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f2f4fb] py-2 last:border-0">
      <span className="shrink-0 text-[11px] text-navy/70">{label}</span>
      <span className={cx('text-right text-[12px] font-semibold leading-snug', accent ? 'text-accent' : 'text-navy')}>
        {value || '—'}
      </span>
    </div>
  )
}

/* ─── Consulting success modal ─── */
function ConsultingSuccessModal({ onClose, email, referenceCode, serviceTitle }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-navy/65 backdrop-blur-[5px]" />
      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(6,14,103,0.28)]">
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #fa7304 0%, #ffc17a 100%)' }} />
        <div className="px-7 pb-7 pt-6 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-orange-50 text-accent">
            <Briefcase size={28} />
          </div>
          <h3 className="mt-4 font-display text-[16px] font-bold text-navy">Inquiry received!</h3>
          {referenceCode && (
            <p className="mt-2 font-mono text-sm font-bold text-accent">{referenceCode}</p>
          )}
          {serviceTitle && (
            <p className="mt-1 text-[12px] font-semibold text-navy/60">{serviceTitle}</p>
          )}
          <p className="mt-2 text-[13px] leading-relaxed text-navy/50">
            Our consulting team has received your request and will review it promptly.
          </p>
          <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-[11px] font-bold text-orange-700">
            <span className="size-1.5 animate-pulse rounded-full bg-orange-500" />
            Under review
          </div>
          <div className="mt-5 space-y-3 rounded-2xl bg-[#f4f6fc] p-4 text-left">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-navy/32">What happens next</p>
            {[
              'Our team reviews your inquiry (within 2 business days)',
              `We'll reach out to ${email || 'your email'} with a tailored proposal`,
              'A dedicated consultant is assigned to your project',
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-navy text-[9px] font-bold text-white">{i + 1}</div>
                <p className="text-[12px] leading-relaxed text-navy/58">{item}</p>
              </div>
            ))}
          </div>
          <button type="button" onClick={onClose}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy py-3 text-[13px] font-bold text-white transition hover:bg-[#0c157f]">
            Got it — close <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
