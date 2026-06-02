import { useEffect, useState } from 'react'
import { Check, ExternalLink, X, User, Mail, Phone, Building2, CreditCard, FileText, CheckCircle2, XCircle, Clock, ShieldCheck, MessageSquare, Ticket } from 'lucide-react'
import { proofImageUrl, updateEnrollment } from '../../../lib/trainingApi.js'
import { PAYMENT_METHOD_LABELS } from './enrollmentConstants.js'
import { StatusBadge } from './StatusBadge.jsx'

/* ─────────────── ModernField ─────────────── */
function ModernField({ label, icon: Icon, ...props }) {
  return (
    <div className="group">
      <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-[#060e67]/35">
        {Icon && <Icon size={10} className="text-[#060e67]/25" />}
        {label}
      </label>
      <div className="relative mt-2">
        <input
          {...props}
          className="h-11 w-full rounded-xl border-2 border-[#dde5f0] bg-[#f8faff] px-4 text-[13px] font-semibold text-[#060e67] outline-none transition-all focus:border-[#fa7304]/40 focus:bg-white focus:shadow-[0_4px_16px_rgba(250,115,4,0.08)]"
        />
      </div>
    </div>
  )
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="flex size-7 items-center justify-center rounded-lg bg-[#fa7304]/10 text-[#fa7304]">
        <Icon size={14} />
      </div>
      <h4 className="font-['Unbounded'] text-[11px] font-black uppercase tracking-widest text-[#060e67]">{title}</h4>
    </div>
  )
}

export function EnrollmentDetailPanel({
  enrollment,
  token,
  onClose,
  onUpdated,
  paymentFocus = false,
}) {
  const [seatInput, setSeatInput] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (enrollment) {
      setSeatInput(enrollment.assignedSeat || '')
      setAdminNotes(enrollment.adminNotes || '')
      setError('')
    }
  }, [enrollment])

  if (!enrollment) return null

  const proofUrl = enrollment.proofFilePath ? proofImageUrl(enrollment.proofFilePath) : null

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
      <div className="absolute inset-0 bg-[#060e67]/60 backdrop-blur-sm" onClick={onClose} />
      
      <aside className={`relative z-10 flex h-full w-full max-w-[520px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}>
        
        {/* Header */}
        <div className="relative overflow-hidden bg-[#060e67] px-8 py-8 text-white">
          <div className="absolute -right-20 -top-20 size-60 rounded-full bg-[#fa7304]/10 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/5 text-[#fa7304] border border-white/10">
                <ShieldCheck size={28} />
              </div>
              <div>
                <p className="font-['Unbounded'] text-[11px] font-black uppercase tracking-[0.3em] text-white/40">Registration Hub</p>
                <div className="flex items-center gap-2">
                  <h3 className="font-['Unbounded'] text-xl font-bold">{enrollment.firstName} {enrollment.lastName}</h3>
                  <div className="mt-0.5"><StatusBadge status={enrollment.status} /></div>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="group flex size-10 items-center justify-center rounded-xl bg-white/5 transition hover:bg-white/10 border border-white/10">
              <X size={20} className="text-white/40 group-hover:text-white" />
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

          {/* Program Card */}
          <div className="relative overflow-hidden rounded-[24px] bg-white p-6 shadow-sm border border-[#dde5f0]/50">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
              <Ticket size={80} />
            </div>
            <p className="text-[9px] font-black uppercase tracking-widest text-[#060e67]/30 mb-2">Target Program</p>
            <h4 className="font-['Unbounded'] text-base font-bold text-[#060e67] leading-snug">{enrollment.courseTitle}</h4>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-[#dde5f0]/50 pt-4">
              <div className="flex items-center gap-2 text-[#060e67]/60">
                <Clock size={14} />
                <span className="text-xs font-semibold">{new Date(enrollment.sessionStartsAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
              {enrollment.priceAmount != null && (
                <div className="font-['Unbounded'] text-[12px] font-black text-[#fa7304]">
                  {enrollment.priceCurrency} {Number(enrollment.priceAmount).toLocaleString()}
                </div>
              )}
            </div>
          </div>

          {/* Contact Details */}
          <section>
            <SectionTitle icon={User} title="Trainee Profile" />
            <div className="grid grid-cols-2 gap-6 bg-white rounded-2xl p-6 border border-[#dde5f0]/50">
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase text-[#060e67]/30">Email Address</p>
                <div className="flex items-center gap-2 text-[#060e67]/80">
                  <Mail size={12} />
                  <span className="text-[13px] font-bold truncate">{enrollment.email}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase text-[#060e67]/30">Phone Number</p>
                <div className="flex items-center gap-2 text-[#060e67]/80">
                  <Phone size={12} />
                  <span className="text-[13px] font-bold">{enrollment.phone}</span>
                </div>
              </div>
              {enrollment.organization && (
                <div className="col-span-2 space-y-1 border-t border-[#dde5f0]/30 pt-4">
                  <p className="text-[9px] font-black uppercase text-[#060e67]/30">Organization / Company</p>
                  <div className="flex items-center gap-2 text-[#060e67]/80">
                    <Building2 size={12} />
                    <span className="text-[13px] font-bold">{enrollment.organization}</span>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Verification Section */}
          <section>
            <SectionTitle icon={CreditCard} title="Billing & Verification" />
            <div className="bg-white rounded-2xl p-6 border border-[#dde5f0]/50 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase text-[#060e67]/30">Selected Method</p>
                  <p className="text-[13px] font-bold text-[#060e67] capitalize">
                    {PAYMENT_METHOD_LABELS[enrollment.paymentMethod] || enrollment.paymentMethod}
                  </p>
                </div>
                {enrollment.txRef && (
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase text-[#060e67]/30">Transaction Ref</p>
                    <p className="font-mono text-[12px] font-bold text-[#fa7304]">{enrollment.txRef}</p>
                  </div>
                )}
              </div>
              
              <div className="rounded-xl bg-[#f8faff] p-4 text-center">
                {proofUrl ? (
                  <a
                    href={proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-600"
                  >
                    View Receipt Proof <ExternalLink size={14} strokeWidth={3} />
                  </a>
                ) : (
                  <div className="flex flex-col items-center py-2">
                    <CheckCircle2 size={24} className="text-[#060e67]/10" />
                    <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-[#060e67]/30">No digital proof shared</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {!paymentFocus && (
            <section className="space-y-6">
              <SectionTitle icon={FileText} title="Administrative Control" />
              <div className="space-y-6">
                <ModernField 
                  label="Assigned Seat Index" 
                  icon={Ticket} 
                  value={seatInput} 
                  onChange={(e) => setSeatInput(e.target.value)} 
                  placeholder="e.g. B-012" 
                />
                <div className="group">
                  <label className="flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-[#060e67]/35">
                    <MessageSquare size={10} className="text-[#060e67]/25" />
                    Admin Observations
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    rows={4}
                    placeholder="Internal documentation..."
                    className="mt-2 w-full rounded-2xl border-2 border-[#dde5f0] bg-[#f8faff] p-4 text-[13px] font-semibold text-[#060e67] outline-none transition-all focus:border-[#fa7304]/40 focus:bg-white focus:shadow-[0_4px_16px_rgba(250,115,4,0.08)]"
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Action Footer */}
        <div className="border-t border-[#dde5f0] bg-white p-6">
          <div className="flex gap-4">
            {enrollment.status === 'pending' && (
              <button
                disabled={saving}
                onClick={() => handleStatus('payment_verified')}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-[11px] font-black uppercase tracking-[0.15em] text-white shadow-xl shadow-emerald-500/20 transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-30"
              >
                {saving ? <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <><Check size={18} strokeWidth={3} /> Verify & Confirm</>}
              </button>
            )}
            
            {enrollment.status === 'payment_verified' && (
              <button
                disabled={saving}
                onClick={() => handleStatus('completed')}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-[#fa7304] py-4 text-[11px] font-black uppercase tracking-[0.15em] text-white shadow-xl shadow-[#fa7304]/20 transition-all hover:bg-[#e56800] active:scale-[0.98] disabled:opacity-30"
              >
                {saving ? <div className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : <><CheckCircle2 size={18} strokeWidth={3} /> Complete Process</>}
              </button>
            )}

            {(enrollment.status !== 'cancelled' && enrollment.status !== 'completed') && (
              <button
                disabled={saving}
                onClick={() => handleStatus('cancelled')}
                className="flex items-center justify-center rounded-2xl bg-rose-50 px-6 py-4 text-[11px] font-black uppercase tracking-[0.15em] text-rose-600 transition hover:bg-rose-100 disabled:opacity-30"
              >
                Reject
              </button>
            )}
            
            {enrollment.status === 'completed' && (
              <div className="w-full flex items-center justify-center py-4 text-[11px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 rounded-2xl">
                Archived & Completed
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
                </ActionButton>
              )}
              {!paymentFocus && ['pending', 'payment_verified'].includes(enrollment.status) && (
                <ActionButton disabled={saving} onClick={() => handleStatus('approved')} primary>
                  Approve & reserve seat
                </ActionButton>
              )}
              {!['rejected', 'cancelled'].includes(enrollment.status) && !paymentFocus && (
                <>
                  <ActionButton disabled={saving} onClick={() => handleStatus('rejected')}>Reject</ActionButton>
                  <ActionButton disabled={saving} onClick={() => handleStatus('cancelled')}>Cancel</ActionButton>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

function ActionButton({ children, onClick, disabled, primary }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-50',
        primary ? 'bg-[#fa7304] text-white' : 'border border-[#dde5f0] text-[#060e67]',
      ].join(' ')}
    >
      {primary && <Check size={12} />}
      {children}
    </button>
  )
}
