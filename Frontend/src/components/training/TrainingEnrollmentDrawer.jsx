import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  Briefcase,
  Check,
  ChevronLeft,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MessageSquare,
  Monitor,
  Phone,
  Smartphone,
  Upload,
  User,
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
  cx,
} from '../enquiry/enquiryShared.js'
import { StepBar } from '../enquiry/StepBar.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'

const courseImageBySlug = Object.fromEntries(
  trainingCourses.map((c) => [c.id, c.image])
)

/* ─────────────── constants ─────────────── */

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
  const { training: trainingCatalog, consulting: consultingCatalog } = useCatalog()
  const { user: authUser, token } = useAuth()
  const deliveryModesBySlug = useMemo(
    () => Object.fromEntries(trainingCatalog.map((c) => [c.id, c.deliveryModes ?? []])),
    [trainingCatalog],
  )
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

  // Delivery modes: always follow the selected service/course; fall back to prop
  const courseDeliveryModes = useMemo(() => {
    let modes
    if (isConsulting) {
      if (consultingService?.id) modes = consultingModesBySlug[consultingService.id] ?? []
      else modes = availableModes ?? []
    } else if (course?.slug) modes = deliveryModesBySlug[course.slug] ?? []
    else modes = availableModes ?? []

    if (guestClassroomOnly && !isConsulting) {
      const classroom = modes.filter((m) => m.mode === 'classroom')
      return classroom.length > 0 ? classroom : modes
    }
    return modes
  }, [availableModes, course, consultingService, isConsulting, consultingModesBySlug, deliveryModesBySlug, guestClassroomOnly])

  // Active steps adapt based on whether a consulting service is selected
  const activeBaseSteps = isConsulting ? CONSULTING_STEPS : TRAINING_STEPS
  const maxStep = activeBaseSteps[activeBaseSteps.length - 1].id
  const totalSteps = activeBaseSteps.length
  const needsOnlineAuth = !guestClassroomOnly && !isConsulting && (deliveryMode === 'elearning' || deliveryMode === 'webinar')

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
    if (guestClassroomOnly && mode !== 'classroom') return
    setDeliveryMode(mode)
    if (!guestClassroomOnly && (mode === 'elearning' || mode === 'webinar') && !authUser) {
      setAuthModalOpen(true)
    }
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
      const mode = guestClassroomOnly ? 'classroom' : (defaultMode ?? 'classroom')
      setDeliveryMode(mode)
      if (authUser) prefillFromUser(authUser)
      setStep(1)
      if (!guestClassroomOnly && (mode === 'elearning' || mode === 'webinar') && !authUser) {
        setAuthModalOpen(true)
      }
      return
    }
    // close: full reset (global session NOT cleared)
    setStep(1); setSelectedCourseId(null); setSelectedSessionId(null)
    setPaymentMethods([]); setSelectedPaymentMethodId(null); setPaymentLoading(false)
    setForm(INITIAL_FORM); setShowModal(false)
    setReferenceCode(''); setSubmitError(''); setHoveredId(null)
    setDeliveryMode(guestClassroomOnly ? 'classroom' : (defaultMode ?? 'classroom'))
    setCatalogTab('training'); setSelectedConsultingId(null)
    setAuthModalOpen(false)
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

  const canContinue =
    step === 1 ? (isConsulting ? Boolean(consultingService) : Boolean(course && session)) :
    step === 2 ? Boolean(form.firstName && form.lastName && form.email && form.phone) :
    step === 3 ? (isConsulting ? true : Boolean(selectedPaymentMethodId) && (
      selectedPaymentMethod?.type === 'chapa' || form.txRef.trim().length >= 4
    )) :
    true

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
                    {isConsulting ? 'Request a Consultation' : 'Apply & Book'}
                  </h2>
                </div>
              </div>
              <div className="hidden sm:block"><StepBar current={step} steps={activeBaseSteps} /></div>
              <button type="button" onClick={onClose}
                className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/8 text-white/50 transition hover:bg-white/14 hover:text-white">
                <X size={15} />
              </button>
            </div>
            <div className="px-6 pb-4 sm:hidden"><StepBar current={step} steps={activeBaseSteps} /></div>
          </header>

          {/* ── Body ── */}
          <div className="min-h-0 flex-1 overflow-y-auto">

            {/* ══════ STEP 1 — Training / Consulting grid ══════ */}
            {step === 1 && (
              <div className="px-6 py-6">
                <div className="mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  <h3 className="mt-1 font-display text-[17px] font-bold text-navy">
                    {showAllTypes ? 'Choose your programme' : isConsulting ? 'Choose a consulting service' : 'Choose your program'}
                  </h3>
                  <p className="mt-1 text-[12px] text-navy/48">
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
                  <>
                    {catalogLoading && <p className="text-sm text-navy/50">Loading courses…</p>}
                    {!catalogLoading && catalog.length === 0 && (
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

                {/* ── Delivery mode selector ── */}
                {(course || consultingService) && courseDeliveryModes.length > 0 && (
                  <div className="mt-7">
                    <h4 className="mb-3 font-display text-[13px] font-bold text-navy">Delivery Mode</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {courseDeliveryModes.map((dm) => {
                        const cfg = MODE_SELECTOR_CONFIG[dm.mode]
                        if (!cfg) return null
                        const { Icon } = cfg
                        const isActive = deliveryMode === dm.mode
                        return (
                          <button key={dm.mode} type="button" onClick={() => pickDeliveryMode(dm.mode)}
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
                    <h4 className="font-display text-[13px] font-bold text-navy">Select session</h4>
                    <div className="space-y-2">
                      {course.sessions.map((s) => {
                        const sel = selectedSessionId === s.id
                        return (
                          <button key={s.id} type="button" onClick={() => setSelectedSessionId(s.id)}
                            className={cx('flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition',
                              sel ? 'border-accent bg-accent/5' : 'border-[#e4eaf5] bg-white hover:border-navy/20')}>
                            <div>
                              <p className="text-[13px] font-bold text-navy">
                                {new Date(s.startsAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                              <p className="text-[11px] text-navy/50">{s.location || 'TBA'} · {s.seatsAvailable} seats left</p>
                            </div>
                            {sel && <Check size={16} className="text-accent" strokeWidth={3} />}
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
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">Tell us about you</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">
                    {isConsulting ? 'Provide your details and a brief about your project.' : 'Provide your professional details to personalize your experience.'}
                  </p>
                </div>

                {/* Selected course/service pill */}
                {(course || consultingService) && (
                  <div className="group relative mb-10 overflow-hidden rounded-[24px] bg-white p-4 shadow-[0_10px_30px_-10px_rgba(6,14,103,0.12)] border border-navy/5">
                    <div className="absolute right-0 top-0 -mr-4 -mt-4 size-24 rounded-full bg-accent/5 blur-2xl" />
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
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent">
                          {isConsulting ? 'Selected Service' : 'Reserved Course'}
                        </p>
                        <h4 className="mt-1 truncate font-display text-[14px] font-bold text-navy">
                          {isConsulting ? consultingTitle : course?.title}
                        </h4>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1 text-[11px] font-medium text-navy/70">
                            <Clock size={11} className="text-accent" />
                            {isConsulting ? consultingService.duration : course?.duration || 'Flexible'}
                          </span>
                          <span className="h-3 w-px bg-navy/10" />
                          <span className="flex items-center gap-1 text-[11px] font-medium text-navy/70">
                            {deliveryMode === 'elearning' ? <Monitor size={11} className="text-emerald-500" />
                              : deliveryMode === 'webinar' ? <Video size={11} className="text-violet-500" />
                              : <GraduationCap size={11} className="text-royal" />}
                            {deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : isConsulting ? 'On-Site' : 'Classroom'}
                          </span>
                          <span className="h-3 w-px bg-navy/10" />
                          <span className="flex items-center gap-1 text-[11px] font-medium text-navy/70">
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
                      <div className="flex size-8 items-center justify-center rounded-lg bg-navy text-white shadow-[0_4px_12px_rgba(6,14,103,0.2)]">
                        <User size={14} />
                      </div>
                      <h4 className="font-display text-[12px] font-bold uppercase tracking-wider text-navy">Identity Profile</h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-navy/10 to-transparent" />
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
                      <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-white shadow-[0_4px_12px_rgba(250,115,4,0.2)]">
                        {isConsulting ? <Briefcase size={14} /> : <GraduationCap size={14} />}
                      </div>
                      <h4 className="font-display text-[12px] font-bold uppercase tracking-wider text-navy">
                        {isConsulting ? 'Organisation' : 'Professional Context'}
                      </h4>
                      <div className="h-px flex-1 bg-gradient-to-r from-accent/10 to-transparent" />
                    </div>
                    <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
                      <ModernField label="Organisation" value={form.organization} onChange={set('organization')} placeholder="Company, NGO or Self" icon={FileText} />
                      <ModernField label="Your Current Role" value={form.role} onChange={set('role')} placeholder="e.g. Safety Manager" icon={Shield} />
                    </div>
                  </div>

                  {/* Notes / Project brief */}
                  <div className="rounded-2xl bg-white p-5 border border-navy/5">
                    <div className="mb-4 flex items-center gap-2">
                      <MessageSquare size={13} className="text-accent" />
                      <label className="text-[11px] font-bold uppercase tracking-wider text-navy/60">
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
                      className="w-full resize-none rounded-xl border-2 border-[#f0f2f8] bg-surface p-4 text-[13px] font-medium text-navy outline-none transition-all placeholder:text-navy/55 focus:border-accent/30 focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ══════ STEP 3 — Payment (training) OR Review (consulting) ══════ */}
            {step === 3 && !isConsulting && (
              <div className="px-6 py-6 space-y-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  <h3 className="mt-1 font-display text-[17px] font-bold text-navy">How would you like to pay?</h3>
                  <p className="mt-1 text-[12px] text-navy/48">Select a payment option and transfer the course fee.</p>
                </div>


                {transferAmount && (
                  <div className="overflow-hidden rounded-2xl border-2 border-accent/25 bg-gradient-to-r from-accent/10 to-white p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-navy/55">Amount to transfer</p>
                    <p className="mt-1 font-display text-[22px] font-bold text-navy">{transferAmount}</p>
                    <p className="mt-2 text-[12px] leading-relaxed text-navy/60">
                      Please transfer exactly this amount using your chosen method below, then upload your payment proof.
                    </p>
                  </div>
                )}

                {paymentLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="size-8 animate-spin rounded-full border-2 border-navy/15 border-t-accent" />
                  </div>
                ) : paymentMethods.length === 0 ? (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5 text-[13px] text-navy/70">
                    Payment methods are not available right now. Please contact support or try again later.
                  </div>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                              'group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-250',
                              active ? 'border-navy bg-navy shadow-[0_8px_28px_rgba(6,14,103,0.22)]' : 'border-[#e4eaf5] bg-white hover:border-navy/25 hover:shadow-md',
                            )}
                          >
                            <div className="relative flex items-start gap-3">
                              <div className={cx(
                                'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl',
                                active ? 'bg-white/15' : 'bg-navy/7',
                              )}>
                                {logo ? (
                                  <img src={logo} alt="" className="size-full object-contain p-1.5" />
                                ) : (
                                  <FallbackIcon size={18} className={active ? 'text-white' : 'text-navy'} />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className={cx('text-[13px] font-bold truncate', active ? 'text-white' : 'text-navy')}>{method.name}</p>
                                <p className={cx('mt-0.5 text-[11px] truncate capitalize', active ? 'text-white/55' : 'text-navy/42')}>{method.type}</p>
                              </div>
                              <div className={cx('flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-all', active ? 'border-accent bg-accent' : 'border-[#d5dff0]')}>
                                {active && <Check size={7} className="text-white" strokeWidth={3} />}
                              </div>
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    {selectedPaymentMethod && selectedPaymentMethod.type === 'chapa' && (
                      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                        <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #fa7304, #ffa04d)' }} />
                        <div className="flex items-start gap-5 p-5">
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent"><Zap size={20} /></div>
                          <div>
                            <p className="font-display text-[13px] font-bold text-navy">{selectedPaymentMethod.name}</p>
                            {transferAmount && (
                              <p className="mt-1.5 text-[13px] font-bold text-accent">Pay {transferAmount}</p>
                            )}
                            <p className="mt-1.5 text-[12px] leading-relaxed text-navy/55">
                              After confirming, you will be redirected to complete payment online.
                            </p>
                            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600"><Shield size={11} /> Instant confirmation after payment</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedPaymentMethod && selectedPaymentMethod.type === 'bank' && (
                      <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                          <div className="h-1 w-full bg-[#1a56db]" />
                          <div className="p-5">
                            {transferAmount && (
                              <p className="mb-4 rounded-xl bg-accent/10 px-4 py-3 text-[13px] font-bold text-navy">
                                Transfer {transferAmount} to the account below
                              </p>
                            )}
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-navy/65">Bank details</p>
                            <div className="space-y-3">
                              {[
                                selectedPaymentMethod.bankName && { k: 'Bank', v: selectedPaymentMethod.bankName },
                                selectedPaymentMethod.accountHolder && { k: 'Account name', v: selectedPaymentMethod.accountHolder },
                                selectedPaymentMethod.accountNumber && { k: 'Account number', v: selectedPaymentMethod.accountNumber },
                              ].filter(Boolean).map(({ k, v }) => (
                                <div key={k} className="flex items-center justify-between gap-4 border-b border-[#f0f3fa] pb-2.5 last:border-0 last:pb-0">
                                  <span className="text-[12px] text-navy/70">{k}</span>
                                  <span className="text-[13px] font-bold text-navy">{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <ProofUploadSection label="Transaction reference" placeholder="e.g. FT2406XXXXXXX" form={form} set={set} handleFile={handleFile} fileRef={fileRef} setForm={setForm} />
                      </div>
                    )}

                    {selectedPaymentMethod && selectedPaymentMethod.type === 'mobile' && (
                      <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,14,103,0.07)]">
                          <div className="h-1 w-full bg-[#059669]" />
                          <div className="p-5">
                            {transferAmount && (
                              <p className="mb-4 rounded-xl bg-accent/10 px-4 py-3 text-[13px] font-bold text-navy">
                                Send {transferAmount} to the wallet below
                              </p>
                            )}
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-navy/65">Wallet details</p>
                            <div className="rounded-xl bg-[#f4f6fc] p-4 text-center">
                              {selectedPaymentMethod.logoUrl && (
                                <img src={paymentLogoUrl(selectedPaymentMethod.logoUrl)} alt="" className="mx-auto mb-2 h-10 w-auto object-contain" />
                              )}
                              <p className="text-[14px] font-bold text-navy">{selectedPaymentMethod.name}</p>
                              {selectedPaymentMethod.walletNumber && (
                                <p className="mt-1 text-[13px] font-bold text-accent">{selectedPaymentMethod.walletNumber}</p>
                              )}
                              {selectedPaymentMethod.accountHolder && (
                                <p className="mt-1 text-[11px] text-navy/50">{selectedPaymentMethod.accountHolder}</p>
                              )}
                            </div>
                          </div>
                        </div>
                        <ProofUploadSection label="Transaction number" placeholder="e.g. TBER24XXXXXXXXX" form={form} set={set} handleFile={handleFile} fileRef={fileRef} setForm={setForm} />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ══════ STEP 3 (consulting) — Review & Submit ══════ */}
            {step === 3 && isConsulting && (
              <div className="space-y-7 px-6 py-6 pb-20">
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">Review & Submit</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">Confirm your details before sending the inquiry to our team.</p>
                </div>

                {consultingService && (
                  <div className="group relative overflow-hidden rounded-[24px] bg-navy p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.3)]">
                    <img src={consultingService.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-accent">
                        <div className="size-1.5 animate-pulse rounded-full bg-accent" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Requesting</span>
                      </div>
                      <h4 className="mt-2 max-w-[80%] font-display text-[15px] font-bold leading-tight text-white">{consultingTitle}</h4>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          <Clock size={12} className="text-accent" />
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
                    {form.note ? (
                      <p className="text-[11px] font-semibold leading-relaxed text-navy">{form.note}</p>
                    ) : (
                      <p className="text-[12px] text-navy/60">No project description added</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-100/50 bg-amber-50/50 p-4">
                  <p className="text-[11px] leading-relaxed text-navy/60">
                    By submitting, you agree that the above details are accurate. A member of our consulting team will contact you at <span className="font-bold text-navy">{form.email}</span> within 2 business days with a tailored proposal.
                  </p>
                </div>
              </div>
            )}

            {/* ══════ STEP 4 — Final Verification (training only) ══════ */}
            {step === 4 && !isConsulting && (
              <div className="px-6 py-6 pb-20 space-y-7">
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-6 rounded-full bg-accent" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-accent">Step {step} of {totalSteps}</p>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-bold text-navy">Review Details</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-navy/50">Verify everything is correct before final submission.</p>
                </div>

                {course && (
                  <div className="group relative overflow-hidden rounded-[24px] bg-navy p-5 shadow-[0_12px_40px_-8px_rgba(6,14,103,0.3)]">
                    <img src={course.imageUrl || courseImageBySlug[course.slug]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 text-accent">
                        <div className="size-1.5 rounded-full bg-accent animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Enrolling In</span>
                      </div>
                      <h4 className="mt-2 max-w-[80%] font-display text-[15px] font-bold leading-tight text-white">{course.title}</h4>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 backdrop-blur-md">
                          <Clock size={12} className="text-accent" />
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
                        {course.price && <div className="text-white/65 font-bold text-[11px] uppercase tracking-widest">{course.price}</div>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[20px] bg-white p-5 border border-navy/5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <User size={12} className="text-accent" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">Identity</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Full Name" value={fullName} />
                      <ReviewRow label="Email" value={form.email} />
                      <ReviewRow label="Phone" value={form.phone} />
                    </div>
                  </div>
                  <div className="rounded-[20px] bg-white p-5 border border-navy/5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <Banknote size={12} className="text-accent" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-navy/60">Payment</span>
                    </div>
                    <div className="space-y-3">
                      <ReviewRow label="Method" value={pmLabel} accent />
                      {transferAmount && <ReviewRow label="Amount" value={transferAmount} accent />}
                      <ReviewRow label="Delivery" value={deliveryMode === 'elearning' ? 'E-Learning' : deliveryMode === 'webinar' ? 'Webinar' : 'Classroom'} />
                      {form.txRef && <ReviewRow label="Ref ID" value={form.txRef} />}
                      {form.screenshot && (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600"><Check size={12} strokeWidth={3} /> Proof Attached</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-50/50 p-4 border border-amber-100/50">
                  <p className="text-[11px] leading-relaxed text-navy/60">
                    By confirming, you agree that your details are accurate. A confirmation SMS will be sent to <span className="text-navy font-bold">{form.phone}</span> once our team verifies your payment within 24 hours.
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

/* ─────────────── Confirmation Modal ─────────────── */
function ConfirmationModal({ onClose, phone, email, referenceCode, isConsulting, consultingTitle }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-navy/65 backdrop-blur-[5px]" />
      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(6,14,103,0.28)]">
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #fa7304 0%, #ffc17a 100%)' }} />
        <div className="px-7 pb-7 pt-6 text-center">
          <div className={cx('mx-auto flex size-16 items-center justify-center rounded-full', isConsulting ? 'bg-orange-50 text-accent' : 'bg-amber-50 text-amber-500')}>
            {isConsulting ? <Briefcase size={28} /> : <Clock size={28} />}
          </div>
          <h3 className="mt-4 font-display text-[16px] font-bold text-navy">
            {isConsulting ? 'Inquiry received!' : 'Booking received!'}
          </h3>
          {referenceCode && <p className="mt-2 font-mono text-sm font-bold text-accent">{referenceCode}</p>}
          {isConsulting && consultingTitle && <p className="mt-1 text-[12px] font-semibold text-navy/60">{consultingTitle}</p>}
          <p className="mt-2 text-[13px] leading-relaxed text-navy/50">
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
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-navy/32">What happens next</p>
            {(isConsulting
              ? ['Our team reviews your inquiry (within 2 business days)', `We'll reach out to ${email || 'your email'} with a tailored proposal`, 'A dedicated consultant is assigned to your project']
              : ['Our team verifies your payment (within 24 hrs)', `You'll receive an SMS confirmation to ${phone || 'your number'}`, 'Your seat is officially reserved after SMS']
            ).map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-navy text-white text-[9px] font-bold">{i + 1}</div>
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
