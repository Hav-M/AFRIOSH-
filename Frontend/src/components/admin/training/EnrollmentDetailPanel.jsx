import { useEffect, useRef, useState } from 'react'
import { Check, ExternalLink, X, User, Mail, Phone, Building2, CreditCard, FileText, CheckCircle2, XCircle, Clock, ShieldCheck, MessageSquare, Ticket, Monitor, Video } from 'lucide-react'
import { fetchProofDownloadUrl, updateEnrollment } from '../../../lib/trainingApi.js'
import { PAYMENT_METHOD_LABELS } from './enrollmentConstants.js'
import { StatusBadge } from './StatusBadge.jsx'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'

const DELIVERY_LABELS = {
  classroom: 'Classroom (in-person)',
  elearning: 'E-learning',
  webinar: 'Webinar',
}

/* ─────────────── ModernField ─────────────── */
function ModernField({ label, icon: Icon, ...props }) {
  return (
    <div className="group">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/65">
        {Icon && <Icon size={10} className="text-navy/55" />}
        {label}
      </label>
      <div className="relative mt-2">
        <input
          {...props}
          className="h-11 w-full rounded-xl border-2 border-line bg-surface px-4 text-[13px] font-semibold text-navy outline-none transition-all focus:border-accent/40 focus:bg-white focus:shadow-[0_4px_16px_rgba(250,115,4,0.08)]"
        />
      </div>
    </div>
  )
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="flex size-7 items-center justify-center rounded-lg bg-accent/10 text-accent">
        <Icon size={14} />
      </div>
      <h4 className="font-display text-[11px] font-black uppercase tracking-widest text-navy">{title}</h4>
    </div>
  )
}

export function EnrollmentDetailPanel({
  enrollment,
  token,
  onClose,
  onUpdated,
}) {
  const [seatInput, setSeatInput] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [proof, setProof] = useState({ id: null, url: null })
  const panelRef = useRef(null)
  useFocusTrap(panelRef, Boolean(enrollment))

  useEffect(() => {
    if (!enrollment) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [enrollment, onClose])

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (enrollment) {
      setSeatInput(enrollment.assignedSeat || '')
      setAdminNotes(enrollment.adminNotes || '')
      setError('')
    }
  }, [enrollment])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    let cancelled = false
    if (enrollment?.proofFilePath && token) {
      fetchProofDownloadUrl(token, enrollment.id)
        .then((url) => { if (!cancelled) setProof({ id: enrollment.id, url }) })
        .catch(() => { if (!cancelled) setProof({ id: enrollment.id, url: null }) })
    }
    return () => { cancelled = true }
  }, [enrollment?.id, enrollment?.proofFilePath, token])

  if (!enrollment) return null

  const proofUrl = proof.id === enrollment.id ? proof.url : null
  const proofLoading = Boolean(enrollment.proofFilePath) && proof.id !== enrollment.id
  const isPending = enrollment.status === 'pending'
  const isApproved = enrollment.status === 'approved' || enrollment.status === 'payment_verified'
  const DeliveryIcon = enrollment.deliveryMode === 'webinar' ? Video : enrollment.deliveryMode === 'elearning' ? Monitor : Building2

  const handleStatus = async (status) => {
    if (!token) return
    setSaving(true)
    setError('')
    try {
      const updated = await updateEnrollment(token, enrollment.id, {
        status,
        assignedSeat: seatInput || undefined,
        adminNotes: adminNotes || undefined,
      })
      onUpdated?.(updated)
    } catch (err) {
      setError(err.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Enrollment details"
        className="relative z-10 flex h-full w-full max-w-[520px] flex-col bg-surface shadow-[-20px_0_60px_rgba(6,14,103,0.15)]"
      >
        <div className="relative overflow-hidden bg-navy px-8 py-8 text-white">
          <div className="absolute -right-20 -top-20 size-60 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/5 text-accent border border-white/10">
                <ShieldCheck size={28} />
              </div>
              <div>
                <p className="font-display text-[11px] font-black uppercase tracking-[0.3em] text-white/65">Enrollment</p>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-bold">{enrollment.firstName} {enrollment.lastName}</h3>
                  <StatusBadge status={enrollment.status} />
                </div>
              </div>
            </div>
            <button onClick={onClose} className="group flex size-10 items-center justify-center rounded-xl bg-white/5 transition hover:bg-white/10 border border-white/10">
              <X size={20} className="text-white/65 group-hover:text-white" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-10">
          {error && (
            <div className="flex items-center gap-3 rounded-2xl border-2 border-rose-500/20 bg-rose-500/5 px-4 py-3 text-rose-600">
              <XCircle size={18} />
              <p className="text-[12px] font-bold">{error}</p>
            </div>
          )}

          <div className="relative overflow-hidden rounded-[24px] bg-white p-6 shadow-sm border border-line/50">
            <p className="text-[9px] font-black uppercase tracking-widest text-navy/60 mb-2">Program</p>
            <h4 className="font-display text-base font-bold text-navy leading-snug">{enrollment.courseTitle}</h4>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-line/50 pt-4">
              <div className="flex items-center gap-2 text-navy/60">
                <Clock size={14} />
                <span className="text-xs font-semibold">{new Date(enrollment.sessionStartsAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
              <div className="flex items-center gap-2 text-navy/60">
                <DeliveryIcon size={14} />
                <span className="text-xs font-semibold">{DELIVERY_LABELS[enrollment.deliveryMode] || enrollment.deliveryMode}</span>
              </div>
              {enrollment.priceAmount != null && (
                <div className="font-display text-[12px] font-black text-accent">
                  {enrollment.priceCurrency} {Number(enrollment.priceAmount).toLocaleString()}
                </div>
              )}
            </div>
            {enrollment.deliveryMode === 'classroom' && enrollment.sessionLocation && (
              <p className="mt-3 text-xs font-semibold text-navy/55">Location: {enrollment.sessionLocation}</p>
            )}
          </div>

          <section>
            <SectionTitle icon={User} title="Trainee" />
            <div className="grid grid-cols-2 gap-6 bg-white rounded-2xl p-6 border border-line/50">
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase text-navy/60">Email</p>
                <div className="flex items-center gap-2 text-navy/80">
                  <Mail size={12} />
                  <span className="text-[13px] font-bold truncate">{enrollment.email}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase text-navy/60">Phone</p>
                <div className="flex items-center gap-2 text-navy/80">
                  <Phone size={12} />
                  <span className="text-[13px] font-bold">{enrollment.phone}</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <SectionTitle icon={CreditCard} title="Payment" />
            <div className="bg-white rounded-2xl p-6 border border-line/50 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase text-navy/60">Method</p>
                  <p className="text-[13px] font-bold text-navy capitalize">
                    {enrollment.paymentMethodName || PAYMENT_METHOD_LABELS[enrollment.paymentMethod] || enrollment.paymentMethod}
                  </p>
                </div>
                {enrollment.txRef && (
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-navy/60">Transaction ref</p>
                    <p className="font-mono text-[12px] font-bold text-accent">{enrollment.txRef}</p>
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-surface p-4 text-center">
                {enrollment.proofFilePath ? (
                  proofUrl ? (
                    <a href={proofUrl} target="_blank" rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-[11px] font-black uppercase tracking-widest text-white">
                      View payment proof <ExternalLink size={14} />
                    </a>
                  ) : (
                    <p className="py-3 text-[11px] font-black uppercase text-navy/60">{proofLoading ? 'Loading…' : 'Could not load proof'}</p>
                  )
                ) : (
                  <p className="py-2 text-[11px] font-black uppercase text-navy/60">No proof uploaded</p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <SectionTitle icon={FileText} title="Admin notes" />
            <ModernField label="Assigned seat (classroom)" icon={Ticket} value={seatInput}
              onChange={(e) => setSeatInput(e.target.value)} placeholder="e.g. B-012" />
            <textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={3}
              placeholder="Internal notes…"
              className="w-full rounded-2xl border-2 border-line bg-white p-4 text-[13px] font-semibold text-navy outline-none focus:border-accent/40" />
          </section>
        </div>

        <div className="border-t border-line bg-white p-6">
          <div className="flex gap-4">
            {isPending && (
              <button disabled={saving} onClick={() => handleStatus('approved')}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-[11px] font-black uppercase tracking-widest text-white disabled:opacity-30">
                {saving ? <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <><Check size={18} /> Verify payment & approve</>}
              </button>
            )}

            {!isPending && !isApproved && enrollment.status !== 'cancelled' && enrollment.status !== 'rejected' && (
              <button disabled={saving} onClick={() => handleStatus('approved')}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[11px] font-black uppercase text-white disabled:opacity-30">
                Approve enrollment
              </button>
            )}

            {isApproved && (
              <div className="w-full flex items-center justify-center gap-2 py-4 text-[11px] font-black uppercase text-emerald-600 bg-emerald-50 rounded-2xl">
                <CheckCircle2 size={16} /> Approved — trainee notified
              </div>
            )}

            {(isPending || enrollment.status === 'payment_verified') && (
              <button disabled={saving} onClick={() => handleStatus('cancelled')}
                className="rounded-2xl bg-rose-50 px-6 py-4 text-[11px] font-black uppercase text-rose-600 hover:bg-rose-100 disabled:opacity-30">
                Reject
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
