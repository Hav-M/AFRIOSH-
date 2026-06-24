import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  Briefcase,
  CalendarDays,
  CalendarX,
  Check,
  ChevronLeft,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Monitor,
  Phone,
  Smartphone,
  Upload,
  User,
  Users,
  Video,
  X,
  ZoomIn,
  Shield,
  Zap,
} from 'lucide-react'
import { trainingCourses } from '../../constants/trainingCourses.js'
import { fetchTrainingCatalog, submitEnrollment, submitConsultingInquiry } from '../../lib/trainingApi.js'
import { fetchPublicPaymentMethods, paymentLogoUrl } from '../../lib/paymentApi.js'
import { useCatalog } from '../../context/CatalogContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { AuthModal } from '../auth/AuthModal.jsx'
import {
  MODE_SELECTOR_CONFIG,
  DELIVERY_MODE_META,
  TRAINING_DELIVERY_MODES,
  COMING_SOON_DELIVERY_MESSAGE,
  isComingSoonDeliveryMode,
  cx,
} from '../enquiry/enquiryShared.js'
import { StepBar } from '../enquiry/StepBar.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'
import { AppLoader } from '../ui/AppLoader.jsx'

const courseImageBySlug = Object.fromEntries(
  trainingCourses.map((c) => [c.id, c.image])
)

/* ─────────────── constants ─────────────── */

const TRAINING_STEPS = [
  { id: 1, label: 'Program' },
  { id: 2, label: 'Delivery' },
  { id: 3, label: 'Details' },
  { id: 4, label: 'Payment' },
  { id: 5, label: 'Review' },
]

const CONSULTING_STEPS = [
  { id: 1, label: 'Service' },
  { id: 2, label: 'Details' },
  { id: 3, label: 'Review' },
]

const PAYMENT_TYPE_META = {
  bank: { icon: Banknote, color: '#1a56db' },
  chapa: { icon: CreditCard, color: '#fa7304' },
  mobile: { icon: Smartphone, color: '#059669' },
}

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  organization: '', role: '', note: '', txRef: '', screenshot: null,
}
/* ─────────────── main drawer ─────────────── */
export function TrainingEnrollmentDrawer({
  open,
  onClose,
  defaultMode = null,
  availableModes = null,
  defaultServiceId = null,
  guestClassroomOnly = false,
}) {
  const { consulting: consultingCatalog } = useCatalog()
  const { user: authUser, token } = useAuth()
  const navigate = useNavigate()
  const consultingModesBySlug = useMemo(
    () => Object.fromEntries(consultingCatalog.map((c) => [c.id, c.deliveryModes ?? []])),
    [consultingCatalog],
  )

  const [step, setStep] = useState(1)
  const [catalog, setCatalog] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(false)
  const [selectedCourseId, setSelectedCourseId] = useState(null)
  const [selectedSessionId, setSelectedSessionId] = useState(null)
  const [paymentMethods, setPaymentMethods] = useState([])
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [showModal, setShowModal] = useState(false)
  const [referenceCode, setReferenceCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [hoveredId, setHoveredId] = useState(null)
  const [deliveryMode, setDeliveryMode] = useState(defaultMode ?? 'classroom')
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [comingSoonNotice, setComingSoonNotice] = useState('')

  // Catalog tab (training | consulting) — shown when no specific service context
  const [catalogTab, setCatalogTab] = useState('training')
  const [selectedConsultingId, setSelectedConsultingId] = useState(null)

  const fileRef = useRef(null)
  const panelRef = useRef(null)
  useFocusTrap(panelRef, open)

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
    [selectedConsultingId, consultingCatalog],
  )

  // Whether the user has picked a consulting service (drives the consulting flow)
  const isConsulting = Boolean(selectedConsultingId)

  // Training: always classroom + webinar + e-learning; consulting follows catalog
  const courseDeliveryModes = useMemo(() => {
    if (isConsulting) {
      if (consultingService?.id) return consultingModesBySlug[consultingService.id] ?? []
      return availableModes ?? []
    }
    return TRAINING_DELIVERY_MODES
  }, [availableModes, consultingService, isConsulting, consultingModesBySlug])

  const activeBaseSteps = isConsulting ? CONSULTING_STEPS : TRAINING_STEPS
  const maxStep = activeBaseSteps[activeBaseSteps.length - 1].id
  const totalSteps = activeBaseSteps.length
  const isOnlineMode = deliveryMode === 'elearning' || deliveryMode === 'webinar'
  const needsOnlineAuth = !isConsulting && isOnlineMode

  const prefillFromUser = (user) => {
    if (!user) return
    setForm((f) => ({
      ...f,
      firstName: user.firstName || f.firstName,
      lastName: user.lastName || f.lastName,
      email: user.email || f.email,
    }))
  }

  const ensureOnlineAuth = () => {
    if (needsOnlineAuth && !authUser) {
      setAuthModalOpen(true)
      return false
    }
    return true
  }

  const pickDeliveryMode = (mode) => {
    if (isComingSoonDeliveryMode(mode)) {
      setComingSoonNotice(COMING_SOON_DELIVERY_MESSAGE)
      return
    }
    setComingSoonNotice('')
    setDeliveryMode(mode)
  }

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
  // drawer's open/prop lifecycle (catalog fetch on open, initialise on open,
  // reset on close, keep the delivery mode / selection valid). setState-in-effect
  // is the correct pattern here — there is no "onOpen" event — so the rule is
  // scoped off for this block.
  /* eslint-disable react-hooks/set-state-in-effect */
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

  useEffect(() => {
    if (!open || isConsulting) return
    let cancelled = false
    setPaymentLoading(true)
    fetchPublicPaymentMethods()
      .then((items) => {
        if (cancelled) return
        const list = Array.isArray(items) ? items : []
        setPaymentMethods(list)
        if (list.length > 0) setSelectedPaymentMethodId(list[0].id)
      })
      .catch(() => { if (!cancelled) setPaymentMethods([]) })
      .finally(() => { if (!cancelled) setPaymentLoading(false) })
    return () => { cancelled = true }
  }, [open, isConsulting])

  // Set initial step + sync delivery mode when drawer opens; full reset on close
  useEffect(() => {
    if (open) {
      let mode = defaultMode ?? 'classroom'
      if (isComingSoonDeliveryMode(mode)) mode = 'classroom'
      setDeliveryMode(mode)
      if (authUser) prefillFromUser(authUser)
      setStep(defaultServiceId ? 2 : 1)
      setShowModal(false)
      setComingSoonNotice('')
      return
    }
    // close: full reset (global session NOT cleared)
    setStep(1); setSelectedCourseId(null); setSelectedSessionId(null)
    setPaymentMethods([]); setSelectedPaymentMethodId(null); setPaymentLoading(false)
    setForm(INITIAL_FORM); setShowModal(false)
    setReferenceCode(''); setSubmitError(''); setHoveredId(null)
    setDeliveryMode(isComingSoonDeliveryMode(defaultMode ?? 'classroom') ? 'classroom' : (defaultMode ?? 'classroom'))
    setCatalogTab('training'); setSelectedConsultingId(null)
    setAuthModalOpen(false); setComingSoonNotice('')
  }, [open]) // eslint-disable-line

  // Consulting only: keep delivery mode valid when service changes
  useEffect(() => {
    if (!isConsulting || !consultingService) return
    const modes = consultingModesBySlug[consultingService.id] ?? []
    if (modes.length === 0) return
    const available = modes.map((m) => m.mode)
    if (!available.includes(deliveryMode) || isComingSoonDeliveryMode(deliveryMode)) {
      const firstAvailable = modes.find((m) => !isComingSoonDeliveryMode(m.mode))
      setDeliveryMode(firstAvailable?.mode ?? modes[0].mode)
    }
  }, [consultingService?.id]) // eslint-disable-line

  // Auto-select the training course that matches defaultServiceId once the catalog loads
  useEffect(() => {
    if (!open || !defaultServiceId || catalog.length === 0) return
    if (selectedCourseId) return
    const match = catalog.find((c) => c.slug === defaultServiceId)
    if (match) setSelectedCourseId(match.id)
  }, [open, catalog, defaultServiceId]) // eslint-disable-line
  /* eslint-enable react-hooks/set-state-in-effect */

  // When user switches catalog tabs, clear the other side's selection
  const switchTab = (tab) => {
    setCatalogTab(tab)
    if (tab === 'training') { setSelectedConsultingId(null) }
    else { setSelectedCourseId(null); setSelectedSessionId(null) }
    if (step > 1) setStep(1)
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (file) setForm((f) => ({ ...f, screenshot: file }))
  }

  const handleContinue = () => {
    if (!ensureOnlineAuth()) return
    setStep((s) => s + 1)
  }

  const selectedPaymentMethod = useMemo(() => {
    if (!paymentMethods.length) return null
    return paymentMethods.find((m) => m.id === selectedPaymentMethodId) ?? paymentMethods[0]
  }, [paymentMethods, selectedPaymentMethodId])

  const transferAmount = useMemo(() => {
    if (!course) return null
    if (course.price) return course.price
    if (course.priceAmount != null) {
      return `${course.priceCurrency || 'ETB'} ${Number(course.priceAmount).toLocaleString()}`
    }
    return null
  }, [course])

  const canContinue = isConsulting
    ? (
      step === 1 ? Boolean(consultingService) :
      step === 2 ? Boolean(form.firstName && form.lastName && form.email && form.phone) :
      true
    )
    : (
      step === 1 ? Boolean(course) :
      step === 2 ? Boolean(deliveryMode && session) :
      step === 3 ? Boolean(form.firstName && form.lastName && form.email && form.phone) :
      step === 4 ? Boolean(selectedPaymentMethodId) && (
        selectedPaymentMethod?.type === 'chapa' || form.txRef.trim().length >= 4
      ) :
      true
    )

  const handleConfirm = async () => {
    if (submitting) return
    if (!ensureOnlineAuth()) return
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
        const data = await submitConsultingInquiry(body, token)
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
        body.append('paymentMethodId', String(selectedPaymentMethodId))
        if (form.organization) body.append('organization', form.organization)
        if (form.role) body.append('roleTitle', form.role)
        if (form.note) body.append('note', form.note)
        if (form.txRef) body.append('txRef', form.txRef)
        if (form.screenshot) body.append('screenshot', form.screenshot)
        const data = await submitEnrollment(body, token)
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
  const pmLabel = selectedPaymentMethod?.name ?? ''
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
          className="absolute inset-0 bg-navy/65 backdrop-blur-[4px]" />

        {/* Panel */}
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Training enrollment"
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
                  {isConsulting ? <Briefcase size={17} /> : <GraduationCap size={17} />}
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.26em] text-accent/90">
                    {isConsulting ? 'Consulting Service' :
                     deliveryMode === 'elearning' ? 'E-Learning Sign Up' :
                     deliveryMode === 'webinar' ? 'Webinar Sign Up' :
                     'Training Enrollment'}
                  </p>
                  <h2 className="font-display text-[15px] font-bold leading-tight text-white">
                    {showModal ? 'Application received' : isConsulting ? 'Request a Consultation' : 'Apply & Book'}
                  </h2>
                </div>
              </div>
              <div className="hidden sm:block">
                {!showModal && <StepBar current={step} steps={activeBaseSteps} />}
              </div>
              <button type="button" onClick={onClose}
                className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/8 text-white/50 transition hover:bg-white/14 hover:text-white">
                <X size={15} />
              </button>
            </div>
            <div className="px-6 pb-4 sm:hidden">
              {!showModal && <StepBar current={step} steps={activeBaseSteps} />}
            </div>
          </header>

          {/* ── Body ── */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {showModal ? (
              <EnrollmentSuccessView
                email={form.email}
                referenceCode={referenceCode}
                isConsulting={isConsulting}
                consultingTitle={consultingTitle}
                isAuthenticated={Boolean(authUser)}
                onClose={() => { setShowModal(false); onClose() }}
                onMyLearning={() => {
                  setShowModal(false)
                  onClose()
                  if (authUser) navigate('/my-learning')
                }}
              />
            ) : (
            <>
            {/* ══════ STEP 1 — Training / Consulting grid ══════ */}
            {step === 1 && (
              <div className="px-6 py-6">
                <div className="mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  <h3 className="mt-1 font-display text-[17px] font-bold text-navy">
                    {showAllTypes ? 'Choose your programme' : isConsulting ? 'Choose a consulting service' : 'Choose your program'}
                  </h3>
                  <p className="mt-1 text-[12px] text-navy/48">
                    {isConsulting ? 'Select the consulting service that fits your needs.' : 'Pick a course — delivery mode and session come next.'}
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
                            ? 'bg-white text-navy shadow-[0_2px_10px_rgba(6,14,103,0.12)]'
                            : 'text-navy/70 hover:text-navy/70',
                        )}
                      >
                        <Icon size={13} />{label}
                      </button>
                    ))}
                  </div>
                )}

                {/* ── Training catalog ── */}
                {(!showAllTypes || catalogTab === 'training') && (
                  catalogLoading ? (
                    <AppLoader variant="section" label="Loading courses" className="py-16" />
                  ) : (
                  <>
                    {catalog.length === 0 && (
                      <p className="text-sm text-navy/50">No courses available. Please try again later.</p>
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
                                ? 'shadow-[0_8px_28px_rgba(250,115,4,0.28)] ring-[2.5px] ring-accent'
                                : 'shadow-[0_4px_14px_rgba(6,14,103,0.1)] ring-1 ring-white/0 hover:shadow-[0_8px_22px_rgba(6,14,103,0.16)] hover:ring-white/20',
                            )}
                            style={{ aspectRatio: '3/4' }}
                          >
                            <img src={image} alt={c.title}
                              className={cx('absolute inset-0 h-full w-full object-cover transition-transform duration-500', (sel || hov) ? 'scale-105' : 'scale-100')} />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/45 to-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
                            {sel && (
                              <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-accent shadow-lg shadow-accent/40">
                                <Check size={11} className="text-white" strokeWidth={3} />
                              </div>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-3.5">
                              {c.category && (
                                <span className="mb-1.5 inline-block rounded-md bg-accent/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white">{c.category}</span>
                              )}
                              <h4 className="font-display text-[11px] font-bold leading-snug tracking-wide text-white">{c.title}</h4>
                              {c.duration && (
                                <p className="mt-1 flex items-center gap-1 text-[10px] text-white/55"><Clock size={9} />{c.duration}</p>
                              )}
                              <div className={cx('mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-200',
                                sel ? 'bg-accent text-white' : 'bg-white/15 text-white/70 group-hover:bg-white/25 group-hover:text-white')}>
                                {sel ? <><Check size={9} strokeWidth={3} /> Selected</> : 'Select'}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </>
                  )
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
                              ? 'shadow-[0_8px_28px_rgba(250,115,4,0.28)] ring-[2.5px] ring-accent'
                              : 'shadow-[0_4px_14px_rgba(6,14,103,0.1)] ring-1 ring-white/0 hover:shadow-[0_8px_22px_rgba(6,14,103,0.16)]',
                          )}
                          style={{ aspectRatio: '3/4' }}
                        >
                          <img src={c.image} alt={title}
                            className={cx('absolute inset-0 h-full w-full object-cover transition-transform duration-500', (sel || hov) ? 'scale-105' : 'scale-100')} />
                          <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/45 to-transparent" />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-transparent" />
                          {sel && (
                            <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-accent shadow-lg shadow-accent/40">
                              <Check size={11} className="text-white" strokeWidth={3} />
                            </div>
                          )}
                          <div className="absolute inset-x-0 bottom-0 p-3.5">
                            <span className="mb-1.5 inline-block rounded-md bg-accent/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white">Consulting</span>
                            <h4 className="font-display text-[11px] font-bold leading-snug tracking-wide text-white">{title}</h4>
                            {c.duration && (
                              <p className="mt-1 flex items-center gap-1 text-[10px] text-white/55"><Clock size={9} />{c.duration}</p>
                            )}
                            <div className={cx('mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-200',
                              sel ? 'bg-accent text-white' : 'bg-white/15 text-white/70 group-hover:bg-white/25 group-hover:text-white')}>
                              {sel ? <><Check size={9} strokeWidth={3} /> Selected</> : 'Select'}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* ── Delivery mode (consulting only on step 1) ── */}
                {isConsulting && consultingService && courseDeliveryModes.length > 0 && (
                  <div className="mt-7">
                    <h4 className="mb-3 font-display text-[13px] font-bold text-navy">Delivery mode</h4>
                    <DeliveryModeCards modes={courseDeliveryModes} deliveryMode={deliveryMode} onPick={pickDeliveryMode} comingSoonNotice={comingSoonNotice} />
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 2 — Delivery & session (training) ══════ */}
            {step === 2 && !isConsulting && (
              <div className="px-6 py-6">

                {/* Delivery Mode Section */}
                <div className="mb-10">
                  <div className="mb-5">
                    <h4 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy">
                      <div className="flex size-6 items-center justify-center rounded-lg bg-accent/15 text-accent">
                        <Monitor size={13} />
                      </div>
                      How do you prefer to learn?
                    </h4>
                    <p className="mt-1 pl-8 text-[12px] text-navy/50">Choose the format that fits your schedule best.</p>
                  </div>
                  <DeliveryModeCards modes={courseDeliveryModes} deliveryMode={deliveryMode} onPick={pickDeliveryMode} comingSoonNotice={comingSoonNotice} />
                </div>

                {/* Session Selection */}
                {course && course.sessions?.length > 0 && (
                  <div className="mb-6">
                    <div className="mb-5">
                      <h4 className="flex items-center gap-2 font-display text-[14px] font-bold text-navy">
                        <div className="flex size-6 items-center justify-center rounded-lg bg-accent/15 text-accent">
                          <CalendarDays size={13} />
                        </div>
                        Select Your Session
                      </h4>
                      <p className="mt-1 pl-8 text-[12px] text-navy/50">Pick an upcoming session that works for you.</p>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {course.sessions.map((s) => {
                        const sel = selectedSessionId === s.id
                        const date = new Date(s.startsAt)
                        const formattedDate = date.toLocaleDateString(undefined, { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })
                        const formattedTime = date.toLocaleTimeString(undefined, { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })
                        const isSoon = (date.getTime() - Date.now()) < 7 * 24 * 60 * 60 * 1000 // within 7 days
                        
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedSessionId(s.id)}
                            className={cx(
                              'group relative overflow-hidden rounded-xl border-2 text-left transition-all duration-300',
                              sel
                                ? 'border-accent bg-gradient-to-br from-accent/5 to-accent/10 shadow-[0_8px_28px_rgba(250,115,4,0.22)]'
                                : 'border-line bg-white hover:border-accent/30 hover:shadow-[0_8px_20px_rgba(6,14,103,0.12)]'
                            )}
                          >
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <div className={cx(
                                      'flex size-9 shrink-0 items-center justify-center rounded-lg',
                                      sel ? 'bg-accent text-white' : 'bg-navy/5 text-navy'
                                    )}>
                                      <CalendarDays size={15} />
                                    </div>
                                    <div>
                                      <p className="font-display text-[13px] font-bold text-navy">{formattedDate}</p>
                                      <p className="text-[11px] text-navy/50">{formattedTime}</p>
                                    </div>
                                  </div>
                                  <div className="pl-11 space-y-1.5">
                                    {s.location && (
                                      <p className="flex items-center gap-1.5 text-[11px] text-navy/70">
                                        <MapPin size={11} className="text-navy/50" /> {s.location}
                                      </p>
                                    )}
                                    <p className="flex items-center gap-1.5 text-[11px]">
                                      <span className={cx(
                                        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold',
                                        s.seatsAvailable > 10
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : s.seatsAvailable > 3
                                          ? 'bg-amber-100 text-amber-700'
                                          : 'bg-rose-100 text-rose-700'
                                      )}>
                                        <Users size={9} /> {s.seatsAvailable} seats left
                                      </span>
                                      {isSoon && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-700">
                                          <Clock size={9} /> Soon
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                                {sel && (
                                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent shadow-lg">
                                    <Check size={12} className="text-white" strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {course && (!course.sessions || course.sessions.length === 0) && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5 text-center">
                    <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <CalendarX size={20} />
                    </div>
                    <h4 className="font-display text-[14px] font-bold text-amber-800">No Sessions Available</h4>
                    <p className="mt-1 text-[12px] text-amber-700/80">
                      There are no open sessions for this course at the moment. Please check back later or contact us for more information.
                    </p>
                  </div>
                )}

                {/* Help Text */}
                <div className="mt-8 rounded-2xl bg-[#f4f6fc] p-4">
                  <p className="text-[11px] leading-relaxed text-navy/60">
                    <span className="font-bold text-accent">Tip:</span> Classroom sessions include hands-on training and networking opportunities. 
                    Webinar sessions allow remote participation with live Q&A. E-learning provides flexible self-paced learning.
                  </p>
                </div>
              </div>
            )}

            {/* ══════ STEP 2/3 — Identity & Context ══════ */}
            {(step === 2 && isConsulting) || (step === 3 && !isConsulting) ? (
              <div className="px-6 py-6 pb-20">
                {/* Step Header */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                      <User size={17} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent/80">Step {step} of {totalSteps}</p>
                      <h3 className="mt-1 font-display text-[18px] font-bold text-navy">Complete Your Profile</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-navy/50">
                        {isConsulting ? 'Tell us about yourself and your project needs.' : 'Share your details to personalize your learning experience.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Selection Summary Card */}
                {(course || consultingService) && (
                  <div className="mb-10 relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy/97 to-navy/90 p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.35)]">
                    <div className="absolute right-0 top-0 -mr-8 -mt-8 size-32 rounded-full bg-accent/10 blur-2xl" />
                    <div className="relative z-10">
                      <div className="flex items-start gap-5">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl shadow-lg">
                          <img
                            src={isConsulting ? consultingService.image : (course.imageUrl || courseImageBySlug[course.slug])}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            {isConsulting ? (
                              <Briefcase size={20} className="text-white/90" />
                            ) : (
                              <GraduationCap size={20} className="text-white/90" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-accent">
                              {isConsulting ? <Briefcase size={9} /> : <GraduationCap size={9} />}
                              {isConsulting ? 'Service' : 'Course'}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-white/90">
                              <Clock size={9} />
                              {isConsulting ? consultingService.duration : course?.duration || 'Flexible'}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-white/90">
                              {deliveryMode === 'elearning' ? <Monitor size={9} className="text-emerald-300" />
                                : deliveryMode === 'webinar' ? <Video size={9} className="text-violet-300" />
                                : <GraduationCap size={9} className="text-blue-300" />}
                              {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : isConsulting ? 'On-Site' : 'Classroom'}
                            </span>
                          </div>
                          <h4 className="font-display text-[15px] font-bold leading-tight text-white truncate">
                            {isConsulting ? consultingTitle : course?.title}
                          </h4>
                          <p className="mt-2 text-[11px] text-white/70">
                            {isConsulting ? 'Expert consulting service tailored to your needs' : 'Comprehensive training program with practical applications'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Sections */}
                <div className="space-y-8">
                  {/* Personal Information Section */}
                  <div className="rounded-2xl bg-white p-6 border border-navy/5 shadow-[0_8px_30px_rgba(6,14,103,0.08)]">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-navy text-white shadow-[0_4px_12px_rgba(6,14,103,0.25)]">
                        <User size={18} />
                      </div>
                      <div>
                        <h4 className="font-display text-[14px] font-bold text-navy">Personal Information</h4>
                        <p className="mt-1 text-[12px] text-navy/50">Basic details we need to get in touch with you</p>
                      </div>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <EnhancedField
                        label="First Name"
                        value={form.firstName}
                        onChange={set('firstName')}
                        placeholder="e.g. Abebe"
                        icon={User}
                        required
                        type="text"
                        description="Your given name"
                      />
                      <EnhancedField
                        label="Last Name"
                        value={form.lastName}
                        onChange={set('lastName')}
                        placeholder="e.g. Kebede"
                        icon={User}
                        required
                        type="text"
                        description="Your family name"
                      />
                      <EnhancedField
                        label="Email Address"
                        value={form.email}
                        onChange={set('email')}
                        placeholder="name@company.com"
                        icon={Mail}
                        required
                        type="email"
                        description="We'll send confirmation here"
                      />
                      <EnhancedField
                        label="WhatsApp / Phone"
                        value={form.phone}
                        onChange={set('phone')}
                        placeholder="+251 9..."
                        icon={Phone}
                        required
                        type="tel"
                        description="For enrollment updates and support"
                      />
                    </div>
                  </div>

                  {/* Professional Information Section */}
                  <div className="rounded-2xl bg-white p-6 border border-navy/5 shadow-[0_8px_30px_rgba(6,14,103,0.08)]">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-white shadow-[0_4px_12px_rgba(250,115,4,0.25)]">
                        {isConsulting ? <Briefcase size={18} /> : <GraduationCap size={18} />}
                      </div>
                      <div>
                        <h4 className="font-display text-[14px] font-bold text-navy">
                          {isConsulting ? 'Organization Details' : 'Professional Context'}
                        </h4>
                        <p className="mt-1 text-[12px] text-navy/50">
                          {isConsulting ? 'Tell us about your company and role' : 'Help us understand your professional background'}
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <EnhancedField
                        label="Organization"
                        value={form.organization}
                        onChange={set('organization')}
                        placeholder="Company, NGO, or Self"
                        icon={Briefcase}
                        type="text"
                        description="Your company or organization name"
                      />
                      <EnhancedField
                        label="Current Role"
                        value={form.role}
                        onChange={set('role')}
                        placeholder="e.g. Safety Manager, Engineer"
                        icon={Shield}
                        type="text"
                        description="Your professional position"
                      />
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <Shield size={16} />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-emerald-800">Your Information is Secure</p>
                        <p className="mt-1 text-[11px] text-emerald-700/80">
                          All personal details are encrypted and will only be used for enrollment purposes. We respect your privacy.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Auto-fill Notice for Logged-in Users */}
                  {authUser && (
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                          <Check size={16} />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-emerald-800">Profile Auto-filled</p>
                          <p className="mt-1 text-[11px] text-emerald-700/80">
                            Your profile information has been pre-filled from your account. You can update any details as needed.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* ══════ STEP 4 — Payment (training) ══════ */}
            {step === 4 && !isConsulting && (
              <div className="px-6 py-6">

                {/* Payment Loading State */}
                {paymentLoading ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="size-10 animate-spin rounded-full border-3 border-navy/10 border-t-accent" />
                    <p className="mt-4 text-[13px] font-medium text-navy/60">Loading payment options...</p>
                  </div>
                ) : paymentMethods.length === 0 ? (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-6 text-center">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <CreditCard size={24} />
                    </div>
                    <h4 className="font-display text-[15px] font-bold text-amber-800">Payment Options Unavailable</h4>
                    <p className="mt-2 text-[12px] text-amber-700/80">
                      We're temporarily unable to load payment methods. Please try again in a few minutes or contact support for assistance.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Payment Method Selection - Icon Only */}
                    <div className="rounded-xl bg-white p-4 border border-navy/5">
                      <div className="flex justify-center gap-3">
                        {paymentMethods.map((method) => {
                          const active = selectedPaymentMethod?.id === method.id
                          const logo = paymentLogoUrl(method.logoUrl)
                          const meta = PAYMENT_TYPE_META[method.type] || PAYMENT_TYPE_META.bank
                          const FallbackIcon = meta.icon
                          
                          return (
                            <button
                              key={method.id}
                              type="button"
                              onClick={() => setSelectedPaymentMethodId(method.id)}
                              className={cx(
                                'group relative overflow-hidden rounded-lg p-2 transition-all duration-200',
                                active
                                  ? 'bg-accent/10 border border-accent/30'
                                  : 'hover:bg-navy/5'
                              )}
                              title={method.name}
                            >
                              <div className="flex flex-col items-center justify-center">
                                <div className={cx(
                                  'flex size-12 items-center justify-center overflow-hidden rounded-lg transition-all duration-200 mb-1',
                                  active ? 'bg-white shadow-sm' : 'bg-navy/5'
                                )}>
                                  {logo ? (
                                    <img src={logo} alt="" className="size-full object-contain p-2" />
                                  ) : (
                                    <FallbackIcon size={20} className={active ? 'text-accent' : 'text-navy/80'} />
                                  )}
                                </div>
                                {active && (
                                  <div className="absolute -top-1 -right-1 flex size-3 items-center justify-center rounded-full bg-accent">
                                    <Check size={6} className="text-white" strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Payment Details based on Selected Method */}
                    {selectedPaymentMethod && (
                      <div className="space-y-6">
                        {/* Chapa (Online Payment) */}
                        {selectedPaymentMethod.type === 'chapa' && (
                          <div className="rounded-2xl bg-gradient-to-r from-white to-orange-50/30 p-6 border border-orange-100 shadow-[0_8px_30px_rgba(250,115,4,0.08)]">
                            <div className="mb-5">
                              <div className="flex items-center gap-3 mb-4">
                                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-400 text-white shadow-[0_4px_12px_rgba(250,115,4,0.3)]">
                                  <Zap size={18} />
                                </div>
                                <div>
                                  <h4 className="font-display text-[14px] font-bold text-navy">Online Payment Details</h4>
                                  <p className="mt-1 text-[12px] text-navy/50">Complete payment securely through Chapa</p>
                                </div>
                              </div>
                              <div className="rounded-xl bg-white p-5 border border-orange-100">
                                <div className="flex items-center justify-between mb-4">
                                  <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-navy/60">Payment Gateway</p>
                                    <p className="mt-1 font-display text-[15px] font-bold text-navy">{selectedPaymentMethod.name}</p>
                                  </div>
                                  {selectedPaymentMethod.logoUrl && (
                                    <img src={paymentLogoUrl(selectedPaymentMethod.logoUrl)} alt="" className="h-10 w-auto" />
                                  )}
                                </div>
                                <div className="space-y-4">
                                  {transferAmount && (
                                    <div className="flex items-center justify-between rounded-lg bg-accent/10 p-3">
                                      <span className="text-[12px] font-bold text-navy">Amount to Pay</span>
                                      <span className="font-display text-[16px] font-bold text-accent">{transferAmount}</span>
                                    </div>
                                  )}
                                  <div className="rounded-lg bg-emerald-50/70 p-3 border border-emerald-100">
                                    <div className="flex items-center gap-2 text-emerald-700">
                                      <Shield size={14} />
                                      <span className="text-[11px] font-bold">Secure & Instant Processing</span>
                                    </div>
                                    <p className="mt-1 text-[11px] text-emerald-700/80">
                                      Your payment will be processed instantly. You'll be redirected to Chapa's secure payment page after confirming.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Bank Transfer */}
                        {selectedPaymentMethod.type === 'bank' && (
                          <div className="space-y-6">
                            <div className="rounded-2xl bg-gradient-to-r from-white to-blue-50/30 p-6 border border-blue-100 shadow-[0_8px_30px_rgba(37,99,235,0.08)]">
                              <div className="mb-5">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500 text-white">
                                    <Banknote size={16} />
                                  </div>
                                  <h4 className="font-display text-[13px] font-bold text-navy">Bank Transfer</h4>
                                </div>
                                <div className="rounded-xl bg-white p-5 border border-blue-100">
                                  <div className="mb-4">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-navy/60 mb-3">Bank Account Details</p>
                                    <div className="space-y-4">
                                      {selectedPaymentMethod.bankName && (
                                        <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                                          <span className="text-[12px] text-navy/70">Bank Name</span>
                                          <span className="text-[13px] font-bold text-navy">{selectedPaymentMethod.bankName}</span>
                                        </div>
                                      )}
                                      {selectedPaymentMethod.accountHolder && (
                                        <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                                          <span className="text-[12px] text-navy/70">Account Holder</span>
                                          <span className="text-[13px] font-bold text-navy">{selectedPaymentMethod.accountHolder}</span>
                                        </div>
                                      )}
                                      {selectedPaymentMethod.accountNumber && (
                                        <div className="flex items-center justify-between">
                                          <span className="text-[12px] text-navy/70">Account Number</span>
                                          <span className="text-[13px] font-bold text-navy">{selectedPaymentMethod.accountNumber}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  {transferAmount && (
                                    <div className="rounded-lg bg-blue-50/70 p-3 border border-blue-100">
                                      <p className="text-[11px] font-bold text-blue-700 mb-1">Important</p>
                                      <p className="text-[11px] text-blue-700/80">
                                        Please transfer exactly <span className="font-bold">{transferAmount}</span> and include your name as reference.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <EnhancedProofUploadSection 
                              label="Transaction Reference" 
                              placeholder="e.g. FT2406XXXXXXX or your name"
                              description="Enter the reference number from your bank transfer"
                              form={form} 
                              set={set} 
                              handleFile={handleFile} 
                              fileRef={fileRef} 
                              setForm={setForm} 
                            />
                          </div>
                        )}

                        {/* Mobile Money */}
                        {selectedPaymentMethod.type === 'mobile' && (
                          <div className="space-y-6">
                            <div className="rounded-2xl bg-gradient-to-r from-white to-emerald-50/30 p-6 border border-emerald-100 shadow-[0_8px_30px_rgba(16,185,129,0.08)]">
                              <div className="mb-5">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
                                    <Smartphone size={16} />
                                  </div>
                                  <h4 className="font-display text-[13px] font-bold text-navy">Mobile Money</h4>
                                </div>
                                <div className="rounded-xl bg-white p-5 border border-emerald-100">
                                  <div className="mb-4">
                                    <div className="flex items-center justify-between mb-4">
                                      <div>
                                        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-navy/60">Wallet Provider</p>
                                        <p className="mt-1 font-display text-[15px] font-bold text-navy">{selectedPaymentMethod.name}</p>
                                      </div>
                                      {selectedPaymentMethod.logoUrl && (
                                        <img src={paymentLogoUrl(selectedPaymentMethod.logoUrl)} alt="" className="h-12 w-auto" />
                                      )}
                                    </div>
                                    <div className="space-y-4">
                                      {selectedPaymentMethod.walletNumber && (
                                        <div className="rounded-lg bg-emerald-50 p-4 text-center">
                                          <p className="text-[11px] font-bold text-emerald-700 mb-1">Wallet Number</p>
                                          <p className="font-mono text-[16px] font-bold text-emerald-800">{selectedPaymentMethod.walletNumber}</p>
                                          {selectedPaymentMethod.accountHolder && (
                                            <p className="mt-1 text-[11px] text-emerald-700/80">{selectedPaymentMethod.accountHolder}</p>
                                          )}
                                        </div>
                                      )}
                                      {transferAmount && (
                                        <div className="rounded-lg bg-accent/10 p-3">
                                          <p className="text-[11px] font-bold text-accent mb-1">Payment Amount</p>
                                          <p className="text-[13px] font-bold text-navy">Send exactly: {transferAmount}</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <EnhancedProofUploadSection 
                              label="Transaction Number" 
                              placeholder="e.g. TBER24XXXXXXXXX"
                              description="Enter the transaction ID from your mobile money transfer"
                              form={form} 
                              set={set} 
                              handleFile={handleFile} 
                              fileRef={fileRef} 
                              setForm={setForm} 
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Security Notice */}
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                          <Shield size={18} />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-emerald-800 mb-1">Payment Security</p>
                          <p className="text-[11px] text-emerald-700/80">
                            All payment methods are secure. Your transaction details are encrypted. We will verify your payment within 24 hours and email confirmation to {form.email || 'your inbox'}.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ══════ STEP 3 (consulting) — Review & Submit ══════ */}
            {step === 3 && isConsulting && (
              <div className="px-6 py-6">
                {/* Step Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                      <Check size={17} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent/80">Step {step} of {totalSteps}</p>
                      <h3 className="mt-1 font-display text-[18px] font-bold text-navy">Review Inquiry</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-navy/50">Confirm details before submitting to our team.</p>
                    </div>
                  </div>
                </div>

                {/* Service Summary Card */}
                {consultingService && (
                  <div className="mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy/95 to-navy/90 p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.35)]">
                    <div className="absolute right-0 top-0 -mr-8 -mt-8 size-32 rounded-full bg-accent/10 blur-2xl" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-xl shadow-lg">
                            <img
                              src={consultingService.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-accent">
                                <Briefcase size={9} /> Service
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white/90">
                                <Clock size={9} /> {consultingService.duration}
                              </span>
                            </div>
                            <h4 className="font-display text-[14px] font-bold leading-tight text-white truncate">{consultingTitle}</h4>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-white">
                          <div className="size-1.5 animate-pulse rounded-full bg-accent" />
                          Ready to Submit
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3">
                        <span className="flex items-center gap-1.5 text-[11px] text-white/80">
                          {deliveryMode === 'webinar' ? <Video size={12} className="text-violet-300" /> : <GraduationCap size={12} className="text-blue-300" />}
                          {deliveryMode === 'webinar' ? 'Webinar' : 'On-Site'}
                        </span>
                        <span className="flex items-center gap-1.5 text-[11px] text-white/80">
                          <Shield size={12} className="text-emerald-300" />
                          Expert Team
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Review Grid */}
                <div className="mb-8 grid gap-4 md:grid-cols-2">
                  {/* Contact Details Card */}
                  <div className="rounded-xl bg-white p-4 border border-navy/5 shadow-[0_4px_16px_rgba(6,14,103,0.08)]">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-navy/10 text-navy">
                        <User size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold text-navy">Contact Details</h4>
                    </div>
                    <div className="space-y-2.5">
                      <CompactReviewRow label="Full Name" value={fullName} />
                      <CompactReviewRow label="Email" value={form.email} />
                      <CompactReviewRow label="Phone" value={form.phone} />
                      {form.organization && <CompactReviewRow label="Organization" value={form.organization} />}
                      {form.role && <CompactReviewRow label="Role" value={form.role} />}
                    </div>
                  </div>

                  {/* Project Details Card */}
                  <div className="rounded-xl bg-white p-4 border border-navy/5 shadow-[0_4px_16px_rgba(6,14,103,0.08)]">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Briefcase size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold text-navy">Project Details</h4>
                    </div>
                    <div className="space-y-2.5">
                      {form.note ? (
                        <div className="py-1.5">
                          <p className="text-[10px] font-medium text-navy/60 mb-1.5">Description</p>
                          <p className="text-[11px] text-navy leading-relaxed max-h-12 overflow-hidden">{form.note}</p>
                        </div>
                      ) : (
                        <div className="py-1.5">
                          <p className="text-[10px] font-medium text-navy/60 mb-1.5">Description</p>
                          <p className="text-[11px] text-navy/50">No additional details provided</p>
                        </div>
                      )}
                      <div className="pt-2 border-t border-[#f8f9fc]">
                        <p className="text-[10px] font-medium text-navy/60 mb-1">Next Steps</p>
                        <p className="text-[10px] text-navy/70">Our team will contact you within 2 business days</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Final Confirmation Notice */}
                <div className="rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50/70 to-amber-50/30 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <Shield size={16} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-amber-800 mb-1">Ready to Submit?</p>
                      <p className="text-[11px] text-amber-700/80">
                        By clicking "Submit Inquiry", you confirm all details are accurate. 
                        Our consulting team will review your request and contact you at <span className="font-bold text-amber-800">{form.email || 'your email'}</span> within 2 business days.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Duration</p>
                    <p className="mt-1 text-[12px] font-bold text-navy">{consultingService?.duration || 'Flexible'}</p>
                  </div>
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Format</p>
                    <p className="mt-1 text-[12px] font-bold text-navy">
                      {deliveryMode === 'webinar' ? 'Webinar' : 'On-Site'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Status</p>
                    <p className="mt-1 text-[12px] font-bold text-emerald-600">Pending Review</p>
                  </div>
                </div>
              </div>
            )}

            {/* ══════ STEP 5 — Final Verification (training only) ══════ */}
            {step === 5 && !isConsulting && (
              <div className="px-6 py-6">
                {/* Step Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                      <Check size={17} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent/80">Step {step} of {totalSteps}</p>
                      <h3 className="mt-1 font-display text-[18px] font-bold text-navy">Review & Confirm</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-navy/50">Verify all details before final submission.</p>
                    </div>
                  </div>
                </div>

                {/* Course Summary Card */}
                {course && (
                  <div className="mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy/95 to-navy/90 p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.35)]">
                    <div className="absolute right-0 top-0 -mr-8 -mt-8 size-32 rounded-full bg-accent/10 blur-2xl" />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-xl shadow-lg">
                            <img
                              src={course.imageUrl || courseImageBySlug[course.slug]}
                              alt={course.title}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-accent">
                                <GraduationCap size={9} /> Course
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white/90">
                                <Clock size={9} /> {course.duration}
                              </span>
                            </div>
                            <h4 className="font-display text-[14px] font-bold leading-tight text-white truncate">{course.title}</h4>
                          </div>
                        </div>
                        {transferAmount && (
                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">Total</p>
                            <p className="mt-1 font-display text-[16px] font-bold text-white">{transferAmount}</p>
                          </div>
                        )}
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1.5 text-[11px] text-white/80">
                            {deliveryMode === 'elearning' ? <Monitor size={12} className="text-emerald-300" />
                              : deliveryMode === 'webinar' ? <Video size={12} className="text-violet-300" />
                              : <GraduationCap size={12} className="text-blue-300" />}
                            {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : 'Classroom'}
                          </span>
                          {session && (
                            <span className="flex items-center gap-1.5 text-[11px] text-white/80">
                              <CalendarDays size={12} className="text-accent" />
                              {new Date(session.startsAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-white">
                          <div className="size-1.5 animate-pulse rounded-full bg-accent" />
                          Ready to Confirm
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Review Grid */}
                <div className="mb-8 grid gap-4 md:grid-cols-2">
                  {/* Personal Details Card */}
                  <div className="rounded-xl bg-white p-4 border border-navy/5 shadow-[0_4px_16px_rgba(6,14,103,0.08)]">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-navy/10 text-navy">
                        <User size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold text-navy">Your Details</h4>
                    </div>
                    <div className="space-y-2.5">
                      <CompactReviewRow label="Name" value={fullName} />
                      <CompactReviewRow label="Email" value={form.email} />
                      <CompactReviewRow label="Phone" value={form.phone} />
                      {form.organization && <CompactReviewRow label="Organization" value={form.organization} />}
                      {form.role && <CompactReviewRow label="Role" value={form.role} />}
                    </div>
                  </div>

                  {/* Payment Details Card */}
                  <div className="rounded-xl bg-white p-4 border border-navy/5 shadow-[0_4px_16px_rgba(6,14,103,0.08)]">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <CreditCard size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold text-navy">Payment</h4>
                    </div>
                    <div className="space-y-2.5">
                      {selectedPaymentMethod && (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-navy/70">Method</span>
                          <div className="flex items-center gap-1.5">
                            {selectedPaymentMethod.logoUrl && (
                              <img src={paymentLogoUrl(selectedPaymentMethod.logoUrl)} alt="" className="h-4 w-auto" />
                            )}
                            <span className="text-[11px] font-bold text-navy">{pmLabel}</span>
                          </div>
                        </div>
                      )}
                      {transferAmount && <CompactReviewRow label="Amount" value={transferAmount} accent />}
                      {form.txRef && <CompactReviewRow label="Transaction ID" value={form.txRef} />}
                      {form.screenshot ? (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-navy/70">Proof</span>
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                            <Check size={10} strokeWidth={3} /> Attached
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-navy/70">Proof</span>
                          <span className="text-[10px] text-rose-500">Required</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Final Confirmation Notice */}
                <div className="rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50/70 to-amber-50/30 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                      <Shield size={16} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-amber-800 mb-1">Ready to Confirm?</p>
                      <p className="text-[11px] text-amber-700/80">
                        By clicking "Confirm Booking", you agree that all details are accurate.
                        We will email updates to <span className="font-bold text-amber-800">{form.email || 'your inbox'}</span>.
                        Once payment is approved, you will receive a detailed email with next steps — please stay tuned!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Duration</p>
                    <p className="mt-1 text-[12px] font-bold text-navy">{course?.duration || 'Flexible'}</p>
                  </div>
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Format</p>
                    <p className="mt-1 text-[12px] font-bold text-navy">
                      {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : 'Classroom'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-3 text-center border border-navy/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-navy/50">Status</p>
                    <p className="mt-1 text-[12px] font-bold text-emerald-600">Pending</p>
                  </div>
                </div>
              </div>
            )}

            </>
            )}
          </div>

          {/* ── Footer ── */}
          {!showModal && (
          <footer className="shrink-0 border-t border-[#e2e8f5] bg-white px-6 py-3.5">
            {submitError && (
              <p className="mb-2 text-center text-[11px] font-semibold text-rose-600">{submitError}</p>
            )}
            <div className="flex items-center justify-between gap-3">
              {step > 1 ? (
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
                onClick={step === maxStep ? handleConfirm : handleContinue}
                disabled={!canContinue || submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(250,115,4,0.30)] transition hover:bg-accent-dark hover:shadow-[0_6px_18px_rgba(250,115,4,0.38)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                {footerBtnLabel}{' '}<ArrowRight size={13} />
              </button>
            </div>
          </footer>
          )}

        </div>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={prefillFromUser}
        subtitle={
          deliveryMode === 'webinar'
            ? 'Sign in or register to enroll in this webinar.'
            : 'Sign in or register to enroll in e-learning.'
        }
      />
    </>
  )
}

/* ─────────────── Delivery mode cards (photo backgrounds) ─────────────── */
function DeliveryModeCards({ modes, deliveryMode, onPick, comingSoonNotice = '' }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {modes.map((dm) => {
        const cfg = MODE_SELECTOR_CONFIG[dm.mode]
        const meta = DELIVERY_MODE_META[dm.mode]
        if (!cfg || !meta) return null
        const { Icon } = cfg
        const isActive = deliveryMode === dm.mode
        const comingSoon = isComingSoonDeliveryMode(dm.mode)
        return (
          <button
            key={dm.mode}
            type="button"
            disabled={comingSoon}
            onClick={() => onPick(dm.mode)}
            className={cx(
              'group relative overflow-hidden rounded-2xl text-left transition-all duration-300 focus:outline-none',
              comingSoon
                ? (cfg.disabledClass ?? 'opacity-55 grayscale cursor-not-allowed ring-1 ring-white/5')
                : isActive ? cfg.activeClass : cfg.inactiveClass,
            )}
            style={{ aspectRatio: '4/3' }}
          >
            <img
              src={meta.image}
              alt=""
              className={cx(
                'absolute inset-0 h-full w-full object-cover transition-transform duration-500',
                comingSoon ? 'brightness-75 grayscale' : isActive ? 'scale-105 brightness-110' : 'group-hover:scale-105',
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/75 to-navy/30" />
            <div className={cx(
              'absolute inset-0 transition-opacity duration-300',
              comingSoon
                ? 'bg-navy/40 opacity-100'
                : isActive ? 'bg-accent/20 mix-blend-multiply opacity-100' : 'bg-navy/10 opacity-0 group-hover:opacity-100',
            )} />
            {comingSoon && (
              <div className="absolute left-2.5 top-2.5 rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-white/80 backdrop-blur-sm">
                Coming soon
              </div>
            )}
            {isActive && !comingSoon && (
              <div className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-accent shadow-lg">
                <Check size={11} className="text-white" strokeWidth={3} />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <div className="flex items-center gap-2 text-white">
                <Icon size={16} className={comingSoon ? 'text-white/50' : 'text-accent'} />
                <span className={`font-display text-[12px] font-bold ${comingSoon ? 'text-white/55' : ''}`}>{dm.label}</span>
              </div>
              <p className={`mt-1 text-[10px] font-medium ${comingSoon ? 'text-white/45' : 'text-white/70'}`}>{meta.tagline}</p>
              {dm.duration && (
                <p className="mt-1.5 text-[9px] font-bold uppercase tracking-wider text-white/45">{dm.duration}</p>
              )}
            </div>
          </button>
        )
      })}
      </div>
      {comingSoonNotice && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] font-semibold leading-relaxed text-amber-900">
          {comingSoonNotice}
        </p>
      )}
    </div>
  )
}

/* ─────────────── ModernField ─────────────── */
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
        <div className={cx(
          'absolute inset-x-4 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 blur-[2px] transition-all duration-500',
          focused && 'opacity-60 scale-x-100', !focused && 'scale-x-0',
        )} />
      </div>
    </div>
  )
}

/* ─────────────── EnhancedField ─────────────── */
function EnhancedField({ label, icon: Icon, required, description, ...props }) {
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  
  return (
    <div 
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center justify-between mb-2">
        <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-navy/70">
          {Icon && <Icon size={12} className={cx('transition-colors', focused ? 'text-accent' : 'text-navy/50')} />}
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
        {description && (
          <span className={cx(
            'text-[9px] text-navy/40 transition-opacity duration-300',
            hovered || focused ? 'opacity-100' : 'opacity-0'
          )}>
            {description}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          {...props}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cx(
            'h-12 w-full rounded-xl border-2 bg-white px-4 text-[14px] font-medium text-navy outline-none transition-all duration-300',
            focused 
              ? 'border-accent/50 shadow-[0_4px_20px_rgba(250,115,4,0.12)] bg-white' 
              : hovered
              ? 'border-navy/20 shadow-[0_2px_12px_rgba(6,14,103,0.06)]'
              : 'border-[#eef0f8]'
          )}
        />
        <div className={cx(
          'absolute inset-x-0 -bottom-1 h-[3px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 blur-[3px] transition-all duration-500',
          focused && 'opacity-70 scale-x-100', !focused && 'scale-x-0',
        )} />
      </div>
    </div>
  )
}
/* ─────────────── OpenField ─────────────── */
function OpenField({ label, icon: Icon, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-navy/32">
        {Icon && <Icon size={10} />}{label}
      </span>
      <input {...props}
        className="h-10 w-full border-0 border-b-2 border-[#e0e6f5] bg-transparent px-0 text-[14px] font-medium text-navy outline-none transition-all placeholder:text-navy/22 focus:border-accent" />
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
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-navy/32">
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
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#d5dff0] bg-[#f7f9fd] py-5 text-[12px] font-semibold text-navy/70 transition hover:border-accent/40 hover:text-accent">
              <Upload size={15} /> Upload screenshot
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── EnhancedProofUploadSection ─────────────── */
function EnhancedProofUploadSection({ label, placeholder, description, form, set, handleFile, fileRef, setForm }) {
  return (
    <div className="rounded-2xl bg-white p-6 border border-navy/5 shadow-[0_8px_30px_rgba(6,14,103,0.08)]">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-[#8b5cf6] text-white shadow-[0_4px_12px_rgba(139,92,246,0.25)]">
          <FileText size={18} />
        </div>
        <div>
          <h4 className="font-display text-[14px] font-bold text-navy">Transaction Details</h4>
          <p className="mt-1 text-[12px] text-navy/50">Provide proof of your payment</p>
        </div>
      </div>
      
      <div className="space-y-6">
        {/* Transaction Reference */}
        <div>
          <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-navy/70 mb-3">
            <FileText size={12} className="text-navy/50" />
            {label}
          </label>
          <div className="relative">
            <input
              value={form.txRef}
              onChange={set('txRef')}
              placeholder={placeholder}
              className="h-12 w-full rounded-xl border-2 border-[#eef0f8] bg-white px-4 text-[14px] font-medium text-navy outline-none transition-all duration-300 placeholder:text-navy/40 focus:border-[#8b5cf6]/40 focus:shadow-[0_4px_16px_rgba(139,92,246,0.08)]"
            />
            {description && (
              <p className="mt-2 text-[10px] text-navy/40">{description}</p>
            )}
          </div>
        </div>

        {/* Screenshot Upload */}
        <div>
          <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-navy/70 mb-3">
            <Upload size={12} className="text-navy/50" />
            Payment Proof Screenshot
          </label>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          
          {form.screenshot ? (
            <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
                    <ZoomIn size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold text-emerald-800 truncate">{form.screenshot.name}</p>
                    <p className="text-[10px] text-emerald-700/80">
                      {(form.screenshot.size / 1024).toFixed(1)} KB • Uploaded
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, screenshot: null }))}
                  className="flex size-8 items-center justify-center rounded-lg bg-white text-rose-500 hover:bg-rose-50 transition"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group w-full rounded-xl border-2 border-dashed border-[#d5dff0] bg-[#f7f9fd] p-6 transition-all duration-300 hover:border-[#8b5cf6]/40 hover:shadow-[0_4px_16px_rgba(139,92,246,0.08)]"
            >
              <div className="flex flex-col items-center justify-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-[#8b5cf6]/10 text-[#8b5cf6] group-hover:bg-[#8b5cf6]/20 transition">
                  <Upload size={20} />
                </div>
                <div className="text-center">
                  <p className="text-[13px] font-bold text-navy">Upload Payment Screenshot</p>
                  <p className="mt-1 text-[11px] text-navy/50">
                    Take a screenshot of your successful payment confirmation
                  </p>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Upload Instructions */}
        {!form.screenshot && (
          <div className="rounded-lg bg-[#f4f6fc] p-3">
            <p className="text-[10px] font-bold text-navy/60 mb-1">Upload Tips:</p>
            <ul className="text-[10px] text-navy/50 space-y-1">
              <li className="flex items-start gap-1.5">
                <Check size={10} className="text-emerald-500 mt-0.5 shrink-0" />
                <span>Screenshot should show transaction ID, amount, and date</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check size={10} className="text-emerald-500 mt-0.5 shrink-0" />
                <span>Make sure all text is clear and readable</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check size={10} className="text-emerald-500 mt-0.5 shrink-0" />
                <span>Accepted formats: PNG, JPG, JPEG (max 5MB)</span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────── ReviewRow ─────────────── */
function ReviewRow({ label, value, accent }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f2f4fb] py-2 last:border-0">
      <span className="text-[11px] text-navy/70 shrink-0">{label}</span>
      <span className={cx('text-[12px] font-semibold text-right leading-snug', accent ? 'text-accent' : 'text-navy')}>
        {value || '—'}
      </span>
    </div>
  )
}

/* ─────────────── CompactReviewRow ─────────────── */
/* ─────────────── In-drawer success (email + QR) ─────────────── */
function EnrollmentSuccessView({
  email,
  referenceCode,
  isConsulting,
  consultingTitle,
  isAuthenticated,
  onClose,
  onMyLearning,
}) {
  const qrPayload = referenceCode ? `Afriosh Ref: ${referenceCode}` : `Afriosh enrollment — ${email}`
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(qrPayload)}`

  return (
    <div className="flex flex-col items-center px-6 py-10 pb-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
        <Check size={32} strokeWidth={2.5} />
      </div>
      <h3 className="mt-5 font-display text-xl font-bold text-navy">
        {isConsulting ? 'Inquiry received!' : 'Booking received!'}
      </h3>
      {referenceCode && (
        <p className="mt-2 font-mono text-sm font-bold tracking-wide text-accent">{referenceCode}</p>
      )}
      {isConsulting && consultingTitle && (
        <p className="mt-1 text-[12px] font-semibold text-navy/55">{consultingTitle}</p>
      )}

      <div className="mt-8 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <img src={qrUrl} alt="Enrollment reference QR code" width={180} height={180} className="mx-auto rounded-lg" />
        <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-navy/40">Your reference</p>
      </div>

      <div className="mt-8 max-w-md space-y-3 text-left">
        <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4">
          <Mail size={20} className="mt-0.5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-bold text-navy">Check your email</p>
            <p className="mt-1 text-[13px] leading-relaxed text-navy/60">
              We have sent a confirmation to <span className="font-semibold text-navy">{email || 'your inbox'}</span>.
              Please check your inbox and spam folder.
            </p>
          </div>
        </div>
        {!isConsulting && (
          <p className="rounded-2xl border border-line bg-white p-4 text-[13px] leading-relaxed text-navy/60">
            Once your payment is approved, you will receive a detailed email with classroom location,
            session details, or dashboard access. Please stay tuned!
          </p>
        )}
        {isConsulting && (
          <p className="rounded-2xl border border-line bg-white p-4 text-[13px] leading-relaxed text-navy/60">
            Our consulting team will review your request and email you within 2 business days.
          </p>
        )}
      </div>

      <div className="mt-10 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onClose}
          className="flex-1 rounded-xl border-2 border-line bg-white py-3 text-sm font-bold text-navy transition hover:border-navy/20">
          Close drawer
        </button>
        {!isConsulting && isAuthenticated && (
          <button type="button" onClick={onMyLearning}
            className="flex-1 rounded-xl bg-navy py-3 text-sm font-bold text-white transition hover:bg-navy/90">
            My learning
          </button>
        )}
      </div>
    </div>
  )
}

function CompactReviewRow({ label, value, accent }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[#f8f9fc] last:border-0">
      <span className="text-[10px] font-medium text-navy/60 truncate">{label}</span>
      <span className={cx('text-[11px] font-bold text-right truncate', accent ? 'text-accent' : 'text-navy')}>
        {value || '—'}
      </span>
    </div>
  )
}
