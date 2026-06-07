import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  Briefcase,
  Check,
  ChevronLeft,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  Mail,
  MessageSquare,
  Monitor,
  Phone,
  Smartphone,
  Upload,
  User,
  UserPlus,
  Video,
  X,
  ZoomIn,
  Shield,
  Zap,
} from 'lucide-react'
import { trainingCourses } from '../../constants/trainingCourses.js'
import { fetchTrainingCatalog, loginUser, registerUser, submitEnrollment, submitConsultingInquiry } from '../../lib/trainingApi.js'
import { trainingCatalog, consultingCatalog } from '../../constants/serviceCatalog.js'

const courseImageBySlug = Object.fromEntries(
  trainingCourses.map((c) => [c.id, c.image])
)

const deliveryModesBySlug = Object.fromEntries(
  trainingCatalog.map((c) => [c.id, c.deliveryModes ?? []])
)

const consultingModesBySlug = Object.fromEntries(
  consultingCatalog.map((c) => [c.id, c.deliveryModes ?? []])
)

/* ─────────────── constants ─────────────── */

const AUTH_STEP = { id: 0, label: 'Account' }

const TRAINING_STEPS = [
  { id: 1, label: 'Training' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Payment' },
  { id: 4, label: 'Review' },
]

const CONSULTING_STEPS = [
  { id: 1, label: 'Service' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Review' },
]

const MODE_SELECTOR_CONFIG = {
  classroom: {
    Icon: GraduationCap,
    activeClass: 'border-[#1a3bcc] bg-[#1a3bcc]/10 text-[#1a3bcc] shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-[#060e67]/55 hover:border-[#1a3bcc]/30 hover:text-[#060e67]',
  },
  elearning: {
    Icon: Monitor,
    activeClass: 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-[#060e67]/55 hover:border-emerald-300 hover:text-[#060e67]',
  },
  webinar: {
    Icon: Video,
    activeClass: 'border-violet-500 bg-violet-50 text-violet-700 shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-[#060e67]/55 hover:border-violet-300 hover:text-[#060e67]',
  },
}

const PAYMENT_METHODS = [
  { id: 'bank',   label: 'Bank Transfer',  sub: 'CBE · Abyssinia · Dashen',   icon: Banknote,    requiresProof: true,  color: '#1a56db', badge: 'Manual'   },
  { id: 'chapa',  label: 'Chapa',          sub: 'Cards · Telebirr · Mobile',   icon: CreditCard,  requiresProof: false, color: '#fa7304', badge: 'Instant'  },
  { id: 'mobile', label: 'Mobile Wallet',  sub: 'Telebirr · M-Pesa · Hello Cash', icon: Smartphone, requiresProof: true,  color: '#059669', badge: 'Transfer' },
]

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  organization: '', role: '', note: '', txRef: '', screenshot: null,
}
const INITIAL_AUTH_FORM = {
  firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
}

const AUTH_STORAGE_KEY = 'afriosh_auth'
function saveAuth(user, token) {
  try { localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, token })) } catch {}
}
function loadAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null') } catch { return null }
}
function clearAuth() {
  try { localStorage.removeItem(AUTH_STORAGE_KEY) } catch {}
}

/* ─────────────── helpers ─────────────── */
function cx(...args) { return args.filter(Boolean).join(' ') }

/* ─────────────── StepBar ─────────────── */
function StepBar({ current, steps }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => {
        const done = current > s.id
        const active = current === s.id
        return (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center gap-[5px]">
              <div className={cx(
                'flex size-[26px] items-center justify-center rounded-full text-[11px] font-bold transition-all duration-300',
                active && 'bg-[#fa7304] text-white shadow-[0_0_0_3px_rgba(250,115,4,0.22)]',
                done && 'bg-white/90 text-[#060e67]',
                !active && !done && 'bg-white/10 text-white/35',
              )}>
                {done ? <Check size={10} strokeWidth={3} /> : i + 1}
              </div>
              <span className={cx(
                'text-[10px] font-semibold tracking-wide',
                active && 'text-[#fa7304]',
                done && 'text-white/65',
                !active && !done && 'text-white/28',
              )}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={cx(
                'mx-2 mb-4 h-px w-5 shrink-0 transition-all duration-500',
                done ? 'bg-white/45' : 'bg-white/13',
              )} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ─────────────── main drawer ─────────────── */
export function TrainingEnrollmentDrawer({ open, onClose, defaultMode = null, availableModes = null, defaultServiceId = null }) {
  const [step, setStep] = useState(1)
  const [catalog, setCatalog] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(false)
  const [selectedCourseId, setSelectedCourseId] = useState(null)
  const [selectedSessionId, setSelectedSessionId] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('bank')
  const [form, setForm] = useState(INITIAL_FORM)
  const [showModal, setShowModal] = useState(false)
  const [referenceCode, setReferenceCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [hoveredId, setHoveredId] = useState(null)
  const [deliveryMode, setDeliveryMode] = useState(defaultMode ?? 'classroom')

  // Catalog tab (training | consulting) — shown when no specific service context
  const [catalogTab, setCatalogTab] = useState('training')
  const [selectedConsultingId, setSelectedConsultingId] = useState(null)

  // Auth step state
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(INITIAL_AUTH_FORM)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authUser, setAuthUser] = useState(null)

  const fileRef = useRef(null)

  // Whether opened without a specific service context (e.g. Navbar "GET CERTIFIED")
  const showAllTypes = !availableModes && !defaultServiceId

  const course = useMemo(
    () => (catalog ?? []).find((c) => c.id === selectedCourseId) ?? null,
    [catalog, selectedCourseId],
  )

  const session = useMemo(
    () => course?.sessions?.find((s) => s.id === selectedSessionId) ?? null,
    [course, selectedSessionId],
  )

  const consultingService = useMemo(
    () => consultingCatalog.find((c) => c.id === selectedConsultingId) ?? null,
    [selectedConsultingId],
  )

  // Whether the user has picked a consulting service (drives the consulting flow)
  const isConsulting = Boolean(selectedConsultingId)

  // Delivery modes: always follow the selected service/course; fall back to prop
  const courseDeliveryModes = useMemo(() => {
    if (isConsulting) {
      if (consultingService?.id) return consultingModesBySlug[consultingService.id] ?? []
      return availableModes ?? []
    }
    if (course?.slug) return deliveryModesBySlug[course.slug] ?? []
    return availableModes ?? []
  }, [availableModes, course, consultingService, isConsulting])

  // Active steps adapt based on whether a consulting service is selected
  const activeBaseSteps = isConsulting ? CONSULTING_STEPS : TRAINING_STEPS
  const maxStep = activeBaseSteps[activeBaseSteps.length - 1].id

  const needsAuthStep = Boolean(availableModes) && (deliveryMode === 'elearning' || deliveryMode === 'webinar')
  const effectiveSteps = needsAuthStep ? [AUTH_STEP, ...activeBaseSteps] : activeBaseSteps
  const startStep = needsAuthStep ? 0 : 1
  const totalSteps = effectiveSteps.length
  const stepN = needsAuthStep ? step + 1 : step

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setCatalogLoading(true)
    fetchTrainingCatalog()
      .then((courses) => { if (!cancelled) setCatalog(Array.isArray(courses) ? courses : []) })
      .catch(() => { if (!cancelled) setCatalog([]) })
      .finally(() => { if (!cancelled) setCatalogLoading(false) })
    return () => { cancelled = true }
  }, [open])

  // Set initial step + sync delivery mode when drawer opens; full reset on close
  useEffect(() => {
    if (open) {
      const mode = defaultMode ?? 'classroom'
      setDeliveryMode(mode)
      const stored = loadAuth()
      if (stored?.user) {
        setAuthUser(stored.user)
        setForm((f) => ({
          ...f,
          firstName: stored.user.firstName || f.firstName,
          lastName: stored.user.lastName || f.lastName,
          email: stored.user.email || f.email,
        }))
      }
      const isNeedsAuth = Boolean(availableModes) && (mode === 'elearning' || mode === 'webinar')
      setStep(isNeedsAuth && !stored?.user ? 0 : 1)
      return
    }
    // close: full reset (localStorage NOT cleared)
    setStep(1); setSelectedCourseId(null); setSelectedSessionId(null)
    setPaymentMethod('bank'); setForm(INITIAL_FORM); setShowModal(false)
    setReferenceCode(''); setSubmitError(''); setHoveredId(null)
    setDeliveryMode(defaultMode ?? 'classroom')
    setCatalogTab('training'); setSelectedConsultingId(null)
    setAuthMode('login'); setAuthForm(INITIAL_AUTH_FORM); setAuthError(''); setAuthUser(null)
  }, [open]) // eslint-disable-line

  // When the selected course/service changes, keep current mode if valid; else reset
  useEffect(() => {
    if (isConsulting) {
      if (!consultingService) return
      const modes = consultingModesBySlug[consultingService.id] ?? []
      if (modes.length === 0) return
      const available = modes.map((m) => m.mode)
      if (!available.includes(deliveryMode)) setDeliveryMode(modes[0].mode)
    } else {
      if (!course?.slug) return
      const modes = deliveryModesBySlug[course.slug] ?? []
      if (modes.length === 0) return
      const available = modes.map((m) => m.mode)
      if (!available.includes(deliveryMode)) setDeliveryMode(modes[0].mode)
    }
  }, [course?.id, consultingService?.id]) // eslint-disable-line

  // Auto-select the training course that matches defaultServiceId once the catalog loads
  useEffect(() => {
    if (!open || !defaultServiceId || catalog.length === 0) return
    if (selectedCourseId) return
    const match = catalog.find((c) => c.slug === defaultServiceId)
    if (match) setSelectedCourseId(match.id)
  }, [open, catalog, defaultServiceId]) // eslint-disable-line

  // When user switches catalog tabs, clear the other side's selection
  const switchTab = (tab) => {
    setCatalogTab(tab)
    if (tab === 'training') { setSelectedConsultingId(null) }
    else { setSelectedCourseId(null); setSelectedSessionId(null) }
    if (step > 1) setStep(1)
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const setAuth = (field) => (e) => setAuthForm((f) => ({ ...f, [field]: e.target.value }))
  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (file) setForm((f) => ({ ...f, screenshot: file }))
  }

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
      const data = authMode === 'signup'
        ? await registerUser(authForm.firstName, authForm.lastName, authForm.email, authForm.password)
        : await loginUser(authForm.email, authForm.password)
      setAuthUser(data.user)
      saveAuth(data.user, data.token)
      setForm((f) => ({
        ...f,
        firstName: data.user.firstName || f.firstName,
        lastName: data.user.lastName || f.lastName,
        email: data.user.email || f.email,
      }))
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const canContinue =
    step === 0 ? Boolean(authUser) :
    step === 1 ? (isConsulting ? Boolean(consultingService) : Boolean(course && session)) :
    step === 2 ? Boolean(form.firstName && form.lastName && form.email && form.phone) :
    step === 3 ? (isConsulting ? true : (paymentMethod === 'chapa' || form.txRef.trim().length >= 4)) :
    true

  const handleConfirm = async () => {
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      if (isConsulting) {
        const body = new FormData()
        body.append('serviceId', selectedConsultingId)
        body.append('deliveryMode', deliveryMode)
        body.append('firstName', form.firstName)
        body.append('lastName', form.lastName)
        body.append('email', form.email)
        body.append('phone', form.phone)
        if (form.organization) body.append('organization', form.organization)
        if (form.role) body.append('roleTitle', form.role)
        if (form.note) body.append('projectDescription', form.note)
        const data = await submitConsultingInquiry(body)
        setReferenceCode(data.inquiry?.referenceCode || '')
      } else {
        if (!session) return
        const body = new FormData()
        body.append('sessionId', String(session.id))
        body.append('deliveryMode', deliveryMode)
        body.append('firstName', form.firstName)
        body.append('lastName', form.lastName)
        body.append('email', form.email)
        body.append('phone', form.phone)
        body.append('paymentMethod', paymentMethod)
        if (form.organization) body.append('organization', form.organization)
        if (form.role) body.append('roleTitle', form.role)
        if (form.note) body.append('note', form.note)
        if (form.txRef) body.append('txRef', form.txRef)
        if (form.screenshot) body.append('screenshot', form.screenshot)
        const data = await submitEnrollment(body)
        setReferenceCode(data.enrollment?.referenceCode || '')
      }
      setShowModal(true)
    } catch (err) {
      setSubmitError(err.message || 'Could not submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const fullName = [form.firstName, form.lastName].filter(Boolean).join(' ')
  const pmLabel = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label ?? ''
  const consultingTitle = consultingService
    ? (consultingService.titleLines ? consultingService.titleLines.join(' ') : consultingService.title)
    : ''

  const footerBtnLabel =
    step < maxStep ? 'Continue' :
    submitting ? 'Submitting…' :
    isConsulting ? 'SUBMIT INQUIRY' :
    deliveryMode === 'elearning' ? 'SIGN UP FOR E-LEARNING' :
    deliveryMode === 'webinar'   ? 'SIGN UP FOR WEBINAR'    :
    'CONFIRM BOOKING'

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
          className="absolute inset-0 bg-[#060e67]/65 backdrop-blur-[4px]" />

        {/* Panel */}
        <div className={cx(
          'absolute right-0 top-0 flex h-full w-full max-w-[800px] flex-col bg-[#f2f4fb] shadow-[0_0_80px_rgba(6,14,103,0.32)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'translate-x-0' : 'translate-x-full',
        )}>

          {/* ── Header ── */}
          <header className="relative shrink-0 overflow-hidden bg-[#060e67]">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -right-16 -top-16 size-48 rounded-full bg-[#fa7304]/14 blur-3xl" />
              <div className="absolute -left-8 bottom-0 size-32 rounded-full bg-[#1a3cff]/10 blur-2xl" />
            </div>
            <div className="relative flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fa7304]/18 text-[#fa7304]">
                  {step === 0 ? <LogIn size={17} /> : isConsulting ? <Briefcase size={17} /> : <GraduationCap size={17} />}
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-[#fa7304]/90">
                    {isConsulting ? 'Consulting Service' :
                     deliveryMode === 'elearning' ? 'E-Learning Sign Up' :
                     deliveryMode === 'webinar' ? 'Webinar Sign Up' :
                     'Training Enrollment'}
                  </p>
                  <h2 className="font-['Unbounded'] text-[15px] font-bold leading-tight text-white">
                    {step === 0 ? 'Your Account' : isConsulting ? 'Request a Consultation' : 'Apply & Book'}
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

            {/* ══════ STEP 0 — Account / Auth ══════ */}
            {step === 0 && (
              <div className="px-6 py-6 pb-24">
                <div className="mb-7">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-[#fa7304]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step 1 of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-['Unbounded'] text-[18px] font-bold text-[#060e67]">
                    {authUser ? `Welcome, ${authUser.firstName}!` : authMode === 'login' ? 'Welcome back' : 'Create your account'}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#060e67]/50">
                    {authUser
                      ? `You're signed in as ${authUser.email}. Click Continue to proceed.`
                      : authMode === 'login'
                      ? 'Sign in to your Afriosh account to continue with enrollment.'
                      : 'Create your account to access Afriosh training and track your certifications.'}
                  </p>
                </div>

                {authUser ? (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.08)] border border-[#060e67]/5">
                      <div className="h-1 w-full bg-gradient-to-r from-emerald-400 to-emerald-500" />
                      <div className="flex items-center gap-4 p-5">
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#060e67] text-white font-['Unbounded'] text-[18px] font-bold shadow-[0_4px_14px_rgba(6,14,103,0.28)]">
                          {authUser.firstName?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-['Unbounded'] text-[14px] font-bold text-[#060e67]">{authUser.firstName} {authUser.lastName}</p>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <Check size={9} strokeWidth={3} /> Verified
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] text-[#060e67]/50">{authUser.email}</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#f0f8f4] border border-emerald-100 p-4">
                      <p className="text-[12px] leading-relaxed text-emerald-800">
                        Your account is verified. Click <strong>Continue</strong> below to proceed.
                      </p>
                    </div>
                    <button type="button" onClick={() => { setAuthUser(null); setAuthForm(INITIAL_AUTH_FORM); clearAuth() }}
                      className="text-[11px] font-semibold text-[#060e67]/40 hover:text-[#fa7304] transition">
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
                            authMode === mode ? 'bg-white text-[#060e67] shadow-[0_2px_10px_rgba(6,14,103,0.12)]' : 'text-[#060e67]/40 hover:text-[#060e67]/70',
                          )}>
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
                        <button type="button" className="text-[11px] font-semibold text-[#fa7304] hover:underline">Forgot your password?</button>
                      </div>
                    )}
                    {authMode === 'signup' && (
                      <PasswordField label="Confirm Password" value={authForm.confirmPassword} onChange={setAuth('confirmPassword')} placeholder="Re-enter password" />
                    )}

                    <button type="button" onClick={handleAuth} disabled={authLoading}
                      className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#060e67] py-3.5 text-[13px] font-bold text-white shadow-[0_4px_18px_rgba(6,14,103,0.22)] transition hover:bg-[#0c157f] disabled:cursor-not-allowed disabled:opacity-55">
                      {authLoading
                        ? <><Loader2 size={15} className="animate-spin" /> Please wait…</>
                        : authMode === 'login'
                        ? <><LogIn size={15} /> Sign In to Afriosh</>
                        : <><UserPlus size={15} /> Create My Account</>}
                    </button>

                    <div className="flex items-center gap-3 py-1">
                      <div className="h-px flex-1 bg-[#e4eaf5]" />
                      <span className="text-[11px] font-bold text-[#060e67]/25">OR</span>
                      <div className="h-px flex-1 bg-[#e4eaf5]" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[{ label: 'Continue with Google', logo: 'G', color: '#ea4335' }, { label: 'Continue with LinkedIn', logo: 'in', color: '#0a66c2' }].map((s) => (
                        <button key={s.label} type="button" disabled title="Coming soon"
                          className="flex items-center justify-center gap-2.5 rounded-xl border-2 border-[#e4eaf5] bg-white px-3 py-2.5 text-[11px] font-bold text-[#060e67]/40 disabled:cursor-not-allowed">
                          <span className="flex size-5 items-center justify-center rounded-md text-[11px] font-black text-white" style={{ background: s.color }}>{s.logo}</span>
                          <span className="hidden sm:inline">{s.label}</span>
                          <span className="sm:hidden">{s.logo === 'G' ? 'Google' : 'LinkedIn'}</span>
                        </button>
                      ))}
                    </div>

                    <p className="text-center text-[10px] text-[#060e67]/30">
                      {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                      <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError('') }}
                        className="font-bold text-[#fa7304] hover:underline">
                        {authMode === 'login' ? 'Create one now' : 'Sign in'}
                      </button>
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 1 — Training / Consulting grid ══════ */}
            {step === 1 && (
              <div className="px-6 py-6">
                <div className="mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {stepN} of {totalSteps}</p>
                  <h3 className="mt-1 font-['Unbounded'] text-[17px] font-bold text-[#060e67]">
                    {showAllTypes ? 'Choose your programme' : isConsulting ? 'Choose a consulting service' : 'Choose your program'}
                  </h3>
                  <p className="mt-1 text-[12px] text-[#060e67]/48">
                    {isConsulting ? 'Select the consulting service that fits your needs.' : 'Select a course and an upcoming session.'}
                  </p>
                </div>

                {/* Tab toggle — only when no specific service context */}
                {showAllTypes && (
                  <div className="mb-6 flex rounded-2xl bg-[#eef0f8] p-1">
                    {[['training', GraduationCap, 'Training Programmes'], ['consulting', Briefcase, 'Consulting Services']].map(([tab, Icon, label]) => (
                      <button key={tab} type="button"
                        onClick={() => switchTab(tab)}
                        className={cx(
                          'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-bold transition-all duration-200',
                          catalogTab === tab
                            ? 'bg-white text-[#060e67] shadow-[0_2px_10px_rgba(6,14,103,0.12)]'
                            : 'text-[#060e67]/40 hover:text-[#060e67]/70',
                        )}
                      >
                        <Icon size={13} />{label}
                      </button>
                    ))}
                  </div>
                )}

                {/* ── Training catalog ── */}
                {(!showAllTypes || catalogTab === 'training') && (
                  <>
                    {catalogLoading && <p className="text-sm text-[#060e67]/50">Loading courses…</p>}
                    {!catalogLoading && catalog.length === 0 && (
                      <p className="text-sm text-[#060e67]/50">No courses available. Please try again later.</p>
                    )}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {catalog.map((c) => {
                        const sel = selectedCourseId === c.id
                        const hov = hoveredId === c.id
                        const image = c.imageUrl || courseImageBySlug[c.slug] || courseImageBySlug.hazard
                        return (
                          <button key={c.id} type="button"
                            onClick={() => { setSelectedCourseId(c.id); setSelectedSessionId(null) }}
                            onMouseEnter={() => setHoveredId(c.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            className={cx(
                              'group relative overflow-hidden rounded-2xl text-left transition-all duration-300 focus:outline-none',
                              sel
                                ? 'shadow-[0_8px_28px_rgba(250,115,4,0.28)] ring-[2.5px] ring-[#fa7304]'
                                : 'shadow-[0_4px_14px_rgba(6,14,103,0.1)] ring-1 ring-white/0 hover:shadow-[0_8px_22px_rgba(6,14,103,0.16)] hover:ring-white/20',
                            )}
                            style={{ aspectRatio: '3/4' }}
                          >
                            <img src={image} alt={c.title}
                              className={cx('absolute inset-0 h-full w-full object-cover transition-transform duration-500', (sel || hov) ? 'scale-105' : 'scale-100')} />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#060e67]/95 via-[#060e67]/45 to-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
                            {sel && (
                              <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-[#fa7304] shadow-lg shadow-[#fa7304]/40">
                                <Check size={11} className="text-white" strokeWidth={3} />
                              </div>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-3.5">
                              {c.category && (
                                <span className="mb-1.5 inline-block rounded-md bg-[#fa7304]/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white">{c.category}</span>
                              )}
                              <h4 className="font-['Unbounded'] text-[11px] font-bold leading-snug tracking-wide text-white">{c.title}</h4>
                              {c.duration && (
                                <p className="mt-1 flex items-center gap-1 text-[10px] text-white/55"><Clock size={9} />{c.duration}</p>
                              )}
                              <div className={cx('mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-200',
                                sel ? 'bg-[#fa7304] text-white' : 'bg-white/15 text-white/70 group-hover:bg-white/25 group-hover:text-white')}>
                                {sel ? <><Check size={9} strokeWidth={3} /> Selected</> : 'Select'}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}

                {/* ── Consulting catalog ── */}
                {showAllTypes && catalogTab === 'consulting' && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {consultingCatalog.map((c) => {
                      const sel = selectedConsultingId === c.id
                      const hov = hoveredId === c.id
                      const title = c.titleLines ? c.titleLines.join(' ') : c.title
                      return (
                        <button key={c.id} type="button"
                          onClick={() => setSelectedConsultingId(c.id)}
                          onMouseEnter={() => setHoveredId(c.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          className={cx(
                            'group relative overflow-hidden rounded-2xl text-left transition-all duration-300 focus:outline-none',
                            sel
                              ? 'shadow-[0_8px_28px_rgba(250,115,4,0.28)] ring-[2.5px] ring-[#fa7304]'
                              : 'shadow-[0_4px_14px_rgba(6,14,103,0.1)] ring-1 ring-white/0 hover:shadow-[0_8px_22px_rgba(6,14,103,0.16)]',
                          )}
                          style={{ aspectRatio: '3/4' }}
                        >
                          <img src={c.image} alt={title}
                            className={cx('absolute inset-0 h-full w-full object-cover transition-transform duration-500', (sel || hov) ? 'scale-105' : 'scale-100')} />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#060e67]/95 via-[#060e67]/45 to-transparent" />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
                          {sel && (
                            <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-[#fa7304] shadow-lg shadow-[#fa7304]/40">
                              <Check size={11} className="text-white" strokeWidth={3} />
                            </div>
                          )}
                          <div className="absolute inset-x-0 bottom-0 p-3.5">
                            <span className="mb-1.5 inline-block rounded-md bg-[#fa7304]/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white">Consulting</span>
                            <h4 className="font-['Unbounded'] text-[11px] font-bold leading-snug tracking-wide text-white">{title}</h4>
                            {c.duration && (
                              <p className="mt-1 flex items-center gap-1 text-[10px] text-white/55"><Clock size={9} />{c.duration}</p>
                            )}
                            <div className={cx('mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-200',
                              sel ? 'bg-[#fa7304] text-white' : 'bg-white/15 text-white/70 group-hover:bg-white/25 group-hover:text-white')}>
                              {sel ? <><Check size={9} strokeWidth={3} /> Selected</> : 'Select'}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* ── Delivery mode selector ── */}
                {(course || consultingService) && courseDeliveryModes.length > 0 && (
                  <div className="mt-7">
                    <h4 className="mb-3 font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Delivery Mode</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {courseDeliveryModes.map((dm) => {
                        const cfg = MODE_SELECTOR_CONFIG[dm.mode]
                        if (!cfg) return null
                        const { Icon } = cfg
                        const isActive = deliveryMode === dm.mode
                        return (
                          <button key={dm.mode} type="button" onClick={() => setDeliveryMode(dm.mode)}
                            className={cx('flex flex-col items-center gap-1.5 rounded-xl border-2 px-3 py-3.5 text-[11px] font-bold transition-all',
                              isActive ? cfg.activeClass : cfg.inactiveClass)}>
                            <Icon size={17} />
                            <span>{dm.label}</span>
                            {dm.duration && <span className="text-[9px] font-medium opacity-60">{dm.duration}</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* ── Session picker (training only) ── */}
                {!isConsulting && course && course.sessions?.length > 0 && (
                  <div className="mt-8 space-y-3">
                    <h4 className="font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Select session</h4>
                    <div className="space-y-2">
                      {course.sessions.map((s) => {
                        const sel = selectedSessionId === s.id
                        return (
                          <button key={s.id} type="button" onClick={() => setSelectedSessionId(s.id)}
                            className={cx('flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition',
                              sel ? 'border-[#fa7304] bg-[#fa7304]/5' : 'border-[#e4eaf5] bg-white hover:border-[#060e67]/20')}>
                            <div>
                              <p className="text-[13px] font-bold text-[#060e67]">
                                {new Date(s.startsAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                              <p className="text-[11px] text-[#060e67]/50">{s.location || 'TBA'} · {s.seatsAvailable} seats left</p>
                            </div>
                            {sel && <Check size={16} className="text-[#fa7304]" strokeWidth={3} />}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {!isConsulting && course && (!course.sessions || course.sessions.length === 0) && (
                  <p className="mt-6 text-sm text-amber-700">No open sessions for this course yet.</p>
                )}
              </div>
            )}

            {/* ══════ STEP 2 — Identity & Context ══════ */}
            {step === 2 && (
              <div className="px-6 py-6 pb-20">
                <div className="mb-8">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-[#fa7304]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {stepN} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-['Unbounded'] text-[18px] font-bold text-[#060e67]">Tell us about you</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#060e67]/50">
                    {isConsulting ? 'Provide your details and a brief about your project.' : 'Provide your professional details to personalize your experience.'}
                  </p>
                </div>

                {/* Selected course/service pill */}
                {(course || consultingService) && (
                  <div className="group relative mb-10 overflow-hidden rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-10px_rgba(6,14,103,0.12)] border border-[#060e67]/5">
                    <div className="absolute right-0 top-0 -mr-4 -mt-4 size-24 rounded-full bg-[#fa7304]/5 blur-2xl" />
                    <div className="flex items-center gap-4">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl shadow-sm">
                        <img
                          src={isConsulting ? consultingService.image : (course.imageUrl || courseImageBySlug[course.slug])}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#fa7304]">
                          {isConsulting ? 'Selected Service' : 'Reserved Course'}
                        </p>
                        <h4 className="mt-1 truncate font-['Unbounded'] text-[14px] font-bold text-[#060e67]">
                          {isConsulting ? consultingTitle : course?.title}
                        </h4>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1 text-[11px] font-medium text-[#060e67]/40">
                            <Clock size={11} className="text-[#fa7304]" />
                            {isConsulting ? consultingService.duration : course?.duration || 'Flexible'}
                          </span>
                          <span className="h-3 w-px bg-[#060e67]/10" />
                          <span className="flex items-center gap-1 text-[11px] font-medium text-[#060e67]/40">
                            {deliveryMode === 'elearning' ? <Monitor size={11} className="text-emerald-500" />
                              : deliveryMode === 'webinar' ? <Video size={11} className="text-violet-500" />
                              : <GraduationCap size={11} className="text-[#1a3bcc]" />}
                            {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : isConsulting ? 'On-Site' : 'Classroom'}
                          </span>
                          <span className="h-3 w-px bg-[#060e67]/10" />
                          <span className="flex items-center gap-1 text-[11px] font-medium text-[#060e67]/40">
                            <Shield size={11} className="text-emerald-500" />{isConsulting ? 'Expert Team' : 'Secure Seat'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-10">
                  {/* Personal Info */}
                  <div className="relative">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-[#060e67] text-white shadow-[0_4px_12px_rgba(6,14,103,0.2)]">
                        <User size={14} />
                      </div>
                      <h4 className="font-['Unbounded'] text-[12px] font-bold uppercase tracking-wider text-[#060e67]">Identity Profile</h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-[#060e67]/10 to-transparent" />
                    </div>
                    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
                      <ModernField label="First Name" value={form.firstName} onChange={set('firstName')} placeholder="e.g. Abebe" icon={User} required />
                      <ModernField label="Last Name" value={form.lastName} onChange={set('lastName')} placeholder="e.g. Kebede" icon={User} required />
                      <ModernField label="Email Address" value={form.email} onChange={set('email')} placeholder="name@company.com" icon={Mail} type="email" required />
                      <ModernField label="WhatsApp / Phone" value={form.phone} onChange={set('phone')} placeholder="+251 9..." icon={Phone} required />
                    </div>
                  </div>

                  {/* Career & Org */}
                  <div className="relative">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-[#fa7304] text-white shadow-[0_4px_12px_rgba(250,115,4,0.2)]">
                        {isConsulting ? <Briefcase size={14} /> : <GraduationCap size={14} />}
                      </div>
                      <h4 className="font-['Unbounded'] text-[12px] font-bold uppercase tracking-wider text-[#060e67]">
                        {isConsulting ? 'Organisation' : 'Professional Context'}
                      </h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-[#fa7304]/10 to-transparent" />
                    </div>
                    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
                      <ModernField label="Organisation" value={form.organization} onChange={set('organization')} placeholder="Company, NGO or Self" icon={FileText} />
                      <ModernField label="Your Current Role" value={form.role} onChange={set('role')} placeholder="e.g. Safety Manager" icon={Shield} />
                    </div>
                  </div>

                  {/* Notes / Project brief */}
                  <div className="rounded-2xl bg-white p-5 border border-[#060e67]/5">
                    <div className="mb-4 flex items-center gap-2">
                      <MessageSquare size={13} className="text-[#fa7304]" />
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#060e67]/60">
                        {isConsulting ? 'Project Description (Optional)' : 'Additional Notes (Optional)'}
                      </label>
                    </div>
                    <textarea
                      value={form.note}
                      onChange={set('note')}
                      rows={3}
                      placeholder={isConsulting
                        ? 'Describe the scope, goals, or any specific requirements for your consulting project…'
                        : 'Any specific goals or requirements for this training?'}
                      className="w-full resize-none rounded-xl border-2 border-[#f0f2f8] bg-[#f8faff] p-4 text-[13px] font-medium text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/20 focus:border-[#fa7304]/30 focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ══════ STEP 3 — Payment (training) OR Review (consulting) ══════ */}
            {step === 3 && !isConsulting && (
              <div className="px-6 py-6 space-y-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {stepN} of {totalSteps}</p>
                  <h3 className="mt-1 font-['Unbounded'] text-[17px] font-bold text-[#060e67]">How would you like to pay?</h3>
                  <p className="mt-1 text-[12px] text-[#060e67]/48">Choose your preferred payment method.</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((m) => {
                    const active = paymentMethod === m.id
                    const Icon = m.icon
                    return (
                      <button key={m.id} type="button" onClick={() => setPaymentMethod(m.id)}
                        className={cx('group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-250',
                          active ? 'border-[#060e67] bg-[#060e67] shadow-[0_8px_28px_rgba(6,14,103,0.22)]' : 'border-[#e4eaf5] bg-white hover:border-[#060e67]/25 hover:shadow-md')}>
                        {active && <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full opacity-20 blur-2xl" style={{ background: m.color }} />}
                        <div className="relative space-y-3">
                          <div className={cx('flex size-10 items-center justify-center rounded-xl transition-all', active ? 'bg-white/15 text-white' : 'bg-[#060e67]/7 text-[#060e67]')}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className={cx('text-[13px] font-bold', active ? 'text-white' : 'text-[#060e67]')}>{m.label}</p>
                              <span className={cx('rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide',
                                active ? 'bg-white/18 text-white/80' : 'bg-[#060e67]/8 text-[#060e67]/50')}>{m.badge}</span>
                            </div>
                            <p className={cx('mt-0.5 text-[11px]', active ? 'text-white/55' : 'text-[#060e67]/42')}>{m.sub}</p>
                          </div>
                          <div className={cx('flex size-4 items-center justify-center rounded-full border-2 transition-all', active ? 'border-[#fa7304] bg-[#fa7304]' : 'border-[#d5dff0]')}>
                            {active && <Check size={7} className="text-white" strokeWidth={3} />}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {paymentMethod === 'chapa' && (
                  <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                    <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #fa7304, #ffa04d)' }} />
                    <div className="flex items-start gap-5 p-5">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#fa7304]/10 text-[#fa7304]"><Zap size={20} /></div>
                      <div>
                        <p className="font-['Unbounded'] text-[13px] font-bold text-[#060e67]">Redirect to Chapa</p>
                        <p className="mt-1.5 text-[12px] leading-relaxed text-[#060e67]/55">After confirming, you'll be securely redirected to Chapa's checkout.</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {['Telebirr', 'CBE Birr', 'Bank Cards', 'Hello Cash'].map((t) => (
                            <span key={t} className="rounded-full bg-[#f4f6fc] px-2.5 py-1 text-[10px] font-semibold text-[#060e67]/60">{t}</span>
                          ))}
                        </div>
                        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600"><Shield size={11} /> Instant confirmation after payment</div>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'bank' && (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                      <div className="h-1 w-full bg-[#1a56db]" />
                      <div className="p-5">
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#060e67]/35">Transfer funds to</p>
                        <div className="space-y-3">
                          {[{ k: 'Bank', v: 'Commercial Bank of Ethiopia' }, { k: 'Account name', v: 'Africon Training Center' }, { k: 'Account number', v: '1000XXXXXXXXXX' }].map(({ k, v }) => (
                            <div key={k} className="flex items-center justify-between gap-4 border-b border-[#f0f3fa] pb-2.5 last:border-0 last:pb-0">
                              <span className="text-[12px] text-[#060e67]/40">{k}</span>
                              <span className="text-[13px] font-bold text-[#060e67]">{v}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <ProofUploadSection label="Transaction reference" placeholder="e.g. FT2406XXXXXXX" form={form} set={set} handleFile={handleFile} fileRef={fileRef} setForm={setForm} />
                  </div>
                )}

                {paymentMethod === 'mobile' && (
                  <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                      <div className="h-1 w-full bg-[#059669]" />
                      <div className="p-5">
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#060e67]/35">Send to wallet number</p>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {[{ name: 'Telebirr', num: '+251 9XX XXX XXX', icon: '📱' }, { name: 'M-Pesa', num: '+251 9XX XXX XXX', icon: '💚' }, { name: 'Hello Cash', num: '+251 9XX XXX XXX', icon: '💛' }].map((w) => (
                            <div key={w.name} className="rounded-xl bg-[#f4f6fc] p-3 text-center">
                              <p className="text-lg">{w.icon}</p>
                              <p className="mt-1 text-[12px] font-bold text-[#060e67]">{w.name}</p>
                              <p className="mt-0.5 text-[10px] text-[#060e67]/45">{w.num}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <ProofUploadSection label="Transaction number" placeholder="e.g. TBER24XXXXXXXXX" form={form} set={set} handleFile={handleFile} fileRef={fileRef} setForm={setForm} />
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 3 (consulting) — Review & Submit ══════ */}
            {step === 3 && isConsulting && (
              <div className="space-y-7 px-6 py-6 pb-20">
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-[#fa7304]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {stepN} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-['Unbounded'] text-[18px] font-bold text-[#060e67]">Review & Submit</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#060e67]/50">Confirm your details before sending the inquiry to our team.</p>
                </div>

                {consultingService && (
                  <div className="group relative overflow-hidden rounded-[24px] bg-[#060e67] p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.3)]">
                    <img src={consultingService.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#060e67] via-[#060e67]/80 to-transparent" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-[#fa7304]">
                        <div className="size-1.5 animate-pulse rounded-full bg-[#fa7304]" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Requesting</span>
                      </div>
                      <h4 className="mt-2 max-w-[80%] font-['Unbounded'] text-[15px] font-bold leading-tight text-white">{consultingTitle}</h4>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          <Clock size={12} className="text-[#fa7304]" />
                          <span className="text-[11px] font-bold text-white/90">{consultingService.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          {deliveryMode === 'webinar' ? <Video size={12} className="text-violet-400" /> : <GraduationCap size={12} className="text-[#93b4ff]" />}
                          <span className="text-[11px] font-bold text-white/90">{deliveryMode === 'webinar' ? 'Webinar' : 'On-Site'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[20px] border border-[#060e67]/5 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={12} className="text-[#fa7304]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Contact</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Full Name" value={fullName} />
                      <ReviewRow label="Email" value={form.email} />
                      <ReviewRow label="Phone" value={form.phone} />
                      {form.organization && <ReviewRow label="Organisation" value={form.organization} />}
                      {form.role && <ReviewRow label="Role" value={form.role} />}
                    </div>
                  </div>
                  <div className="rounded-[20px] border border-[#060e67]/5 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <Briefcase size={12} className="text-[#fa7304]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Project</span>
                    </div>
                    {form.note ? (
                      <p className="text-[11px] font-semibold leading-relaxed text-[#060e67]">{form.note}</p>
                    ) : (
                      <p className="text-[12px] text-[#060e67]/30">No project description added</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-100/50 bg-amber-50/50 p-4">
                  <p className="text-[11px] leading-relaxed text-[#060e67]/60">
                    By submitting, you agree that the above details are accurate. A member of our consulting team will contact you at <span className="font-bold text-[#060e67]">{form.email}</span> within 2 business days with a tailored proposal.
                  </p>
                </div>
              </div>
            )}

            {/* ══════ STEP 4 — Final Verification (training only) ══════ */}
            {step === 4 && !isConsulting && (
              <div className="px-6 py-6 pb-20 space-y-7">
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-[#fa7304]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#fa7304]">Step {stepN} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-['Unbounded'] text-[18px] font-bold text-[#060e67]">Review Details</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#060e67]/50">Verify everything is correct before final submission.</p>
                </div>

                {course && (
                  <div className="group relative overflow-hidden rounded-[24px] bg-[#060e67] p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.3)]">
                    <img src={course.imageUrl || courseImageBySlug[course.slug]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#060e67] via-[#060e67]/80 to-transparent" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-[#fa7304]">
                        <div className="size-1.5 rounded-full bg-[#fa7304] animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Enrolling In</span>
                      </div>
                      <h4 className="mt-2 max-w-[80%] font-['Unbounded'] text-[15px] font-bold leading-tight text-white">{course.title}</h4>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          <Clock size={12} className="text-[#fa7304]" />
                          <span className="text-[11px] font-bold text-white/90">{course.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          {deliveryMode === 'elearning' ? <Monitor size={12} className="text-emerald-400" />
                            : deliveryMode === 'webinar' ? <Video size={12} className="text-violet-400" />
                            : <GraduationCap size={12} className="text-[#93b4ff]" />}
                          <span className="text-[11px] font-bold text-white/90">
                            {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : 'Classroom'}
                          </span>
                        </div>
                        {course.price && <div className="text-white/40 font-bold text-[11px] uppercase tracking-widest">{course.price}</div>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[20px] bg-white p-5 border border-[#060e67]/5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={12} className="text-[#fa7304]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Identity</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Full Name" value={fullName} />
                      <ReviewRow label="Email" value={form.email} />
                      <ReviewRow label="Phone" value={form.phone} />
                    </div>
                  </div>
                  <div className="rounded-[20px] bg-white p-5 border border-[#060e67]/5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <Banknote size={12} className="text-[#fa7304]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Payment</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Method" value={pmLabel} accent />
                      <ReviewRow label="Delivery" value={deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : 'Classroom'} />
                      {form.txRef && <ReviewRow label="Ref ID" value={form.txRef} />}
                      {form.screenshot && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600"><Check size={12} strokeWidth={3} /> Proof Attached</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-50/50 p-4 border border-amber-100/50">
                  <p className="text-[11px] leading-relaxed text-[#060e67]/60">
                    By confirming, you agree that your details are accurate. A confirmation SMS will be sent to <span className="text-[#060e67] font-bold">{form.phone}</span> once our team verifies your payment within 24 hours.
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e4eaf5] px-4 py-2 text-[12px] font-bold text-[#060e67]/55 transition hover:border-[#fa7304]/25 hover:text-[#fa7304]">
                  <ChevronLeft size={13} /> Back
                </button>
              ) : (
                <button type="button" onClick={onClose}
                  className="rounded-xl border border-[#e4eaf5] px-4 py-2 text-[12px] font-bold text-[#060e67]/40 transition hover:text-[#060e67]">
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={step === maxStep ? handleConfirm : () => setStep((s) => s + 1)}
                disabled={!canContinue || submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#fa7304] px-5 py-2.5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(250,115,4,0.30)] transition hover:bg-[#e56800] hover:shadow-[0_6px_18px_rgba(250,115,4,0.38)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                {footerBtnLabel}{' '}<ArrowRight size={13} />
              </button>
            </div>
          </footer>

        </div>
      </div>

      {/* ── Confirmation modal ── */}
      {showModal && (
        <ConfirmationModal
          onClose={() => { setShowModal(false); onClose() }}
          phone={form.phone}
          email={form.email}
          referenceCode={referenceCode}
          isConsulting={isConsulting}
          consultingTitle={consultingTitle}
        />
      )}
    </>
  )
}

/* ─────────────── ModernField ─────────────── */
function ModernField({ label, icon: Icon, required, ...props }) {
  const [focused, setFocused] = useState(false)
  return (
    <div className="group relative">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-[#060e67]/35 transition-colors group-focus-within:text-[#fa7304]">
        {Icon && <Icon size={10} className={cx('transition-colors', focused ? 'text-[#fa7304]' : 'text-[#060e67]/25')} />}
        {label}{required && <span className="text-[#fa7304]">*</span>}
      </label>
      <div className="relative mt-2">
        <input
          {...props}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cx(
            'h-12 w-full rounded-xl border-2 bg-white px-4 text-[13px] font-semibold text-[#060e67] outline-none transition-all duration-250',
            focused ? 'border-[#fa7304]/40 shadow-[0_4px_16px_rgba(250,115,4,0.08)]' : 'border-[#f0f2f8] group-hover:border-[#e2e8f5]',
          )}
        />
        <div className={cx(
          'absolute inset-x-4 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#fa7304] to-transparent opacity-0 blur-[2px] transition-all duration-500',
          focused && 'opacity-60 scale-x-100', !focused && 'scale-x-0',
        )} />
      </div>
    </div>
  )
}

/* ─────────────── PasswordField ─────────────── */
function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  const [focused, setFocused] = useState(false)
  return (
    <div className="group relative">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-[#060e67]/35 transition-colors group-focus-within:text-[#fa7304]">
        <Lock size={10} className={cx('transition-colors', focused ? 'text-[#fa7304]' : 'text-[#060e67]/25')} />
        {label}<span className="text-[#fa7304]">*</span>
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
            'h-12 w-full rounded-xl border-2 bg-white pl-4 pr-12 text-[13px] font-semibold text-[#060e67] outline-none transition-all duration-250',
            focused ? 'border-[#fa7304]/40 shadow-[0_4px_16px_rgba(250,115,4,0.08)]' : 'border-[#f0f2f8] group-hover:border-[#e2e8f5]',
          )}
        />
        <button type="button" tabIndex={-1} onClick={() => setShow((v) => !v)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#060e67]/30 transition hover:text-[#060e67]/60">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

/* ─────────────── OpenField ─────────────── */
function OpenField({ label, icon: Icon, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#060e67]/32">
        {Icon && <Icon size={10} />}{label}
      </span>
      <input {...props}
        className="h-10 w-full border-0 border-b-2 border-[#e0e6f5] bg-transparent px-0 text-[14px] font-medium text-[#060e67] outline-none transition-all placeholder:text-[#060e67]/22 focus:border-[#fa7304]" />
    </label>
  )
}

/* ─────────────── ProofUploadSection ─────────────── */
function ProofUploadSection({ label, placeholder, form, set, handleFile, fileRef, setForm }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
      <div className="p-5 space-y-4">
        <OpenField label={label} icon={FileText} value={form.txRef} onChange={set('txRef')} placeholder={placeholder} />
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#060e67]/32">
            <Upload size={10} /> Payment screenshot
          </span>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          {form.screenshot ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white"><ZoomIn size={14} /></div>
              <p className="min-w-0 flex-1 truncate text-[12px] font-semibold text-emerald-800">{form.screenshot.name}</p>
              <button type="button" onClick={() => setForm((f) => ({ ...f, screenshot: null }))}
                className="text-emerald-400 hover:text-emerald-700 transition"><X size={13} /></button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#d5dff0] bg-[#f7f9fd] py-5 text-[12px] font-semibold text-[#060e67]/40 transition hover:border-[#fa7304]/40 hover:text-[#fa7304]">
              <Upload size={15} /> Upload screenshot
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── ReviewRow ─────────────── */
function ReviewRow({ label, value, accent }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f2f4fb] py-2 last:border-0">
      <span className="text-[11px] text-[#060e67]/40 shrink-0">{label}</span>
      <span className={cx('text-[12px] font-semibold text-right leading-snug', accent ? 'text-[#fa7304]' : 'text-[#060e67]')}>
        {value || '—'}
      </span>
    </div>
  )
}

/* ─────────────── Confirmation Modal ─────────────── */
function ConfirmationModal({ onClose, phone, email, referenceCode, isConsulting, consultingTitle }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-[#060e67]/65 backdrop-blur-[5px]" />
      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(6,14,103,0.28)]">
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #fa7304 0%, #ffc17a 100%)' }} />
        <div className="px-7 pb-7 pt-6 text-center">
          <div className={cx('mx-auto flex size-16 items-center justify-center rounded-full', isConsulting ? 'bg-orange-50 text-[#fa7304]' : 'bg-amber-50 text-amber-500')}>
            {isConsulting ? <Briefcase size={28} /> : <Clock size={28} />}
          </div>
          <h3 className="mt-4 font-['Unbounded'] text-[16px] font-bold text-[#060e67]">
            {isConsulting ? 'Inquiry received!' : 'Booking received!'}
          </h3>
          {referenceCode && <p className="mt-2 font-mono text-sm font-bold text-[#fa7304]">{referenceCode}</p>}
          {isConsulting && consultingTitle && <p className="mt-1 text-[12px] font-semibold text-[#060e67]/60">{consultingTitle}</p>}
          <p className="mt-2 text-[13px] leading-relaxed text-[#060e67]/50">
            {isConsulting
              ? 'Our consulting team has received your request and will review it promptly.'
              : 'Your application is submitted. Our team is now reviewing your payment — this usually takes less than 24 hours.'}
          </p>
          <div className={cx('mx-auto mt-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold border',
            isConsulting ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-amber-50 border-amber-200 text-amber-700')}>
            <span className={cx('size-1.5 animate-pulse rounded-full', isConsulting ? 'bg-orange-500' : 'bg-amber-500')} />
            {isConsulting ? 'Under review' : 'Payment under review'}
          </div>
          <div className="mt-5 rounded-2xl bg-[#f4f6fc] p-4 text-left space-y-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#060e67]/32">What happens next</p>
            {(isConsulting
              ? ['Our team reviews your inquiry (within 2 business days)', `We'll reach out to ${email || 'your email'} with a tailored proposal`, 'A dedicated consultant is assigned to your project']
              : ['Our team verifies your payment (within 24 hrs)', `You'll receive an SMS confirmation to ${phone || 'your number'}`, 'Your seat is officially reserved after SMS']
            ).map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#060e67] text-white text-[9px] font-bold">{i + 1}</div>
                <p className="text-[12px] leading-relaxed text-[#060e67]/58">{item}</p>
              </div>
            ))}
          </div>
          <button type="button" onClick={onClose}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#060e67] py-3 text-[13px] font-bold text-white transition hover:bg-[#0c157f]">
            Got it — close <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
