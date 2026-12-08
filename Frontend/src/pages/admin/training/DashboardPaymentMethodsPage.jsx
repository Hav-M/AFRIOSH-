import { useCallback, useEffect, useState } from 'react'
import { CreditCard, Pencil, Plus, Trash2, RefreshCw, Layers, ShieldCheck, Check, Sparkles, Building, PhoneCall, ArrowRight, X } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import {
  createPaymentMethod,
  deletePaymentMethod,
  fetchAdminPaymentMethods,
  paymentLogoUrl,
  updatePaymentMethod,
} from '../../../lib/paymentApi.js'
import { ErrorBanner } from './DashboardCoursesPage.jsx'
import { Loading } from '../../../components/admin/training/States.jsx'

const METHOD_TYPES = [
  { value: 'bank', label: 'Bank transfer' },
  { value: 'mobile', label: 'Mobile wallet' },
  // Online payment (Chapa) is not built yet, so it can't be chosen.
  { value: 'chapa', label: 'Chapa / Online (coming soon)', disabled: true },
]

export function DashboardPaymentMethodsPage() {
  const { token } = useAuth()
  const [methods, setMethods] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      setMethods(await fetchAdminPaymentMethods(token))
    } catch (err) {
      setError(err.message || 'Failed to load payment methods')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => { load() }, [load])

  const handleSave = async (e) => {
    e.preventDefault()
    const form = e.target
    const fd = new FormData(form)
    // Explicit booleans — unchecked checkboxes are omitted from FormData by default.
    fd.set('isActive', form.isActive?.checked ? 'true' : 'false')
    fd.set('requiresProof', form.requiresProof?.checked ? 'true' : 'false')
    fd.set('isInstant', form.isInstant?.checked ? 'true' : 'false')
    setSaving(true)
    try {
      if (modal?.id) await updatePaymentMethod(token, modal.id, fd)
      else await createPaymentMethod(token, fd)
      setModal(null)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const methodType = modal?.type || 'bank'

  // Dynamic stats calculation
  const totalMethods = methods.length
  const activeMethods = methods.filter((m) => m.isActive).length
  const instantMethods = methods.filter((m) => m.isInstant).length
  const proofMethods = methods.filter((m) => m.requiresProof).length

  return (
    <div className="space-y-8 pb-16 font-sans antialiased">
      
      {/* 1. Stunning Hero Banner */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-navy-light to-navy-deep p-8 text-white shadow-xl shadow-navy/15">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-accent/25 blur-3xl animate-pulse" />
        
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-accent backdrop-blur-md">
              <CreditCard size={12} />
              Billing Terminal
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Payment Methods
            </h1>
            <p className="max-w-2xl text-[13px] leading-relaxed text-sky/75">
              Set up local and international payment rails. Configure bank details (CBE, Awash, BOA), deploy mobile wallets (Telebirr, HelloCash), or toggle instant API integrations like Chapa.
            </p>
          </div>
          
          <div className="flex items-center gap-3 self-start md:self-center">
            <button 
              type="button" 
              onClick={load}
              className="group flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:border-white/30 active:scale-95"
              title="Sync Terminal Settings"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : 'transition-transform hover:rotate-180 duration-500'} />
            </button>
            <div className="h-8 w-px bg-white/20" />
            <button 
              type="button" 
              onClick={() => setModal({ type: 'bank' })}
              className="inline-flex h-11 items-center gap-2.5 rounded-2xl bg-accent px-6 text-[12px] font-black uppercase tracking-widest text-white shadow-[0_8px_20px_-6px_rgba(250,115,4,0.4)] transition-all hover:bg-accent-dark hover:shadow-[0_12px_24px_-4px_rgba(250,115,4,0.5)] active:scale-95"
            >
              <Plus size={16} strokeWidth={3} /> Add Method
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* 2. Bento Stats Deck */}
      {!loading && methods.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Total Gateways</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-navy">{totalMethods}</span>
              <span className="text-[11px] font-semibold text-navy/40">Methods</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Active Channels</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-emerald-600">{activeMethods}</span>
              <span className="text-[11px] font-semibold text-emerald-600/70">Online</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Instant Confirm</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-blue">{instantMethods}</span>
              <span className="text-[11px] font-semibold text-blue/70">API Rail</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Require Slip</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-amber-600">{proofMethods}</span>
              <span className="text-[11px] font-semibold text-amber-600/70">Manual</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Card-based Gateway Deck */}
      <div className="relative">
        {loading ? (
          <div className="rounded-[32px] border-2 border-line/45 bg-white p-12 shadow-xl shadow-navy/[0.02]">
            <Loading label="Gleaning transactional rails…" />
          </div>
        ) : methods.length === 0 ? (
          <div className="rounded-[32px] border-2 border-line/45 bg-white p-12 text-center shadow-xl shadow-navy/[0.02]">
            <CreditCard size={44} className="text-navy/20 mx-auto mb-4" />
            <p className="font-display text-sm font-bold text-navy">No Payment Gateways Configured</p>
            <p className="text-xs text-navy/40 mt-1 max-w-sm mx-auto">Click "Add Method" to publish bank options or mobile wallets for student checkout.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {methods.map((m) => {
              const isBank = m.type === 'bank'
              const isMobile = m.type === 'mobile'
              const isChapa = m.type === 'chapa'

              return (
                <div 
                  key={m.id} 
                  className={`group relative overflow-hidden rounded-[28px] border-2 p-6 bg-white shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${
                    m.isActive ? 'border-line/45 hover:border-accent/20' : 'border-rose-100 bg-rose-50/[0.05]'
                  }`}
                >
                  {/* Decorative background logo outline */}
                  <div className="pointer-events-none absolute z-0 -right-6 -bottom-6 opacity-[0.03] group-hover:scale-115 transition-transform duration-500" aria-hidden>
                    <CreditCard size={120} className="text-navy" />
                  </div>

                  {/* Header: Logo & Type Badge */}
                  <div className="flex items-start justify-between gap-4">
                    {m.logoUrl ? (
                      <div className="size-14 rounded-2xl bg-surface p-2 shadow-inner border border-line/30 flex items-center justify-center">
                        <img src={paymentLogoUrl(m.logoUrl)} alt="" className="size-full object-contain" />
                      </div>
                    ) : (
                      <div className="flex size-14 items-center justify-center rounded-2xl bg-navy/5 text-navy/40 shadow-inner">
                        <CreditCard size={24} />
                      </div>
                    )}
                    
                    <div className="text-right space-y-1">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                        isBank ? 'bg-blue/10 text-blue border border-blue/20' :
                        isMobile ? 'bg-violet-50 text-violet-700 border border-violet-100' :
                        'bg-accent/15 text-accent border border-accent/25'
                      }`}>
                        {m.type}
                      </span>
                      <div>
                        {m.isActive ? (
                          <span className="flex items-center justify-end gap-1 text-[9px] font-black uppercase tracking-widest text-emerald-600">
                            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                          </span>
                        ) : (
                          <span className="flex items-center justify-end gap-1 text-[9px] font-black uppercase tracking-widest text-rose-600">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Name */}
                  <div className="mt-5 space-y-1">
                    <h3 className="font-display text-[15px] font-black text-navy group-hover:text-accent transition-colors">{m.name}</h3>
                    <p className="text-[11px] font-semibold text-navy/45 uppercase tracking-wider">
                      {isBank ? 'Institutional Bank Account' : isMobile ? 'Mobile Payment Wallet' : 'Online API Gateway'}
                    </p>
                  </div>

                  {/* Account Metadata Detail */}
                  <div className="mt-4 rounded-2xl bg-surface p-4 border border-line/30 space-y-2.5 relative z-10">
                    {isBank && (
                      <>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-navy/40">Bank Partner</p>
                          <p className="text-xs font-bold text-navy">{m.bankName || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-navy/40">Account Name</p>
                          <p className="text-xs font-bold text-navy truncate">{m.accountHolder || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-navy/40">Account Number</p>
                          <p className="text-xs font-mono font-black text-accent tracking-wider">{m.accountNumber || '—'}</p>
                        </div>
                      </>
                    )}

                    {isMobile && (
                      <>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-navy/40">Registered Wallet Phone</p>
                          <p className="text-xs font-mono font-black text-accent tracking-wider">{m.walletNumber || '—'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-navy/40">Verification</p>
                          <p className="text-[11px] font-bold text-navy/60">Requires mobile screenshot receipt</p>
                        </div>
                      </>
                    )}

                    {isChapa && (
                      <div className="py-2 flex flex-col items-center justify-center text-center">
                        <ShieldCheck size={20} className="text-blue animate-pulse mb-1.5" />
                        <p className="text-xs font-bold text-navy">Direct Credit Card / Telebirr API</p>
                        <p className="text-[10px] font-medium text-navy/45">Instant automatic transaction settlement</p>
                      </div>
                    )}
                  </div>

                  {/* Properties Flags */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.requiresProof && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-100">
                        Requires Proof
                      </span>
                    )}
                    {m.isInstant && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-100">
                        Instant Confirmed
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-md bg-navy/5 px-2 py-0.5 text-[10px] font-bold text-navy/60">
                      Sort: {m.sortOrder ?? 0}
                    </span>
                  </div>

                  {/* Actions Dock */}
                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-line/30 pt-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-navy/40">Gateway Controls</p>
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => setModal(m)} 
                        className="flex size-9 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition-all hover:bg-navy hover:text-white"
                        title="Edit gateway settings"
                      >
                        <Pencil size={14} />
                      </button>
                      <button 
                        type="button" 
                        onClick={async () => {
                          if (!confirm(`Delete "${m.name}"? This cannot be undone. Bookings that used it will stay, but will show only the payment type (for example "Bank transfer").`)) return
                          try { await deletePaymentMethod(token, m.id); await load() } catch (err) { setError(err.message) }
                        }} 
                        className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-500 hover:text-white"
                        title="Remove gateway"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* 4. Elegant Modal Form Redesign */}
      {modal && (
        <Modal title={modal.id ? 'Edit Payment Method' : 'Add Payment Gateway'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-4 font-sans text-navy">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-navy/50 block mb-1">Payment Rail Type</label>
              <div className="relative">
                <select 
                  name="type" 
                  defaultValue={modal.type || 'bank'} 
                  required 
                  onChange={(e) => setModal((prev) => ({ ...prev, type: e.target.value }))}
                  className="h-11 w-full appearance-none rounded-xl border-2 border-line bg-surface/50 px-3.5 text-sm font-bold text-navy outline-none focus:border-accent/40 focus:bg-white"
                >
                  {METHOD_TYPES.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 border-l-4 border-r-4 border-t-4 border-transparent border-t-navy/50" />
              </div>
            </div>

            <Field label="Gateway Name" name="name" defaultValue={modal.name} required placeholder="e.g. CBE Bank Transfer, Telebirr Wallet" />
            
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-navy/50 mb-1">
                Gateway Logo / Visual Icon
              </label>
              <div className="rounded-xl border-2 border-dashed border-line p-3 bg-surface/40 flex items-center justify-between gap-4">
                <input type="file" name="logo" accept="image/*" className="text-xs text-navy/60 outline-none w-full file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-black file:bg-navy/5 file:text-navy file:cursor-pointer" />
                {modal.logoUrl && (
                  <div className="size-10 shrink-0 rounded-lg bg-white border p-1">
                    <img src={paymentLogoUrl(modal.logoUrl)} alt="" className="size-full object-contain" />
                  </div>
                )}
              </div>
            </div>

            {methodType === 'bank' && (
              <div className="space-y-4">
                <Field label="Partner Bank Name" name="bankName" defaultValue={modal.bankName} placeholder="e.g. Commercial Bank of Ethiopia" />
                <Field label="Registered Account Holder" name="accountHolder" defaultValue={modal.accountHolder} placeholder="e.g. Afriosh Training PLC" />
                <Field label="Institutional Account Number" name="accountNumber" defaultValue={modal.accountNumber} placeholder="e.g. 100029384747" />
              </div>
            )}
            
            {methodType === 'mobile' && (
              <Field label="Registered Phone Number / Wallet Merchant" name="walletNumber" defaultValue={modal.walletNumber} placeholder="e.g. 0912345678" />
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <Field label="Sorting Order Priority" name="sortOrder" type="number" defaultValue={modal.sortOrder ?? 0} />
            </div>

            <div className="border-t border-line/50 pt-4 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div className="relative flex items-center">
                  <input type="checkbox" name="requiresProof" defaultChecked={modal.requiresProof !== false} value="true" className="peer size-4 appearance-none rounded border-2 border-line checked:border-accent checked:bg-accent outline-none" />
                  <Check size={10} className="absolute left-0.5 pointer-events-none text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs font-semibold text-navy/70 peer-checked:text-navy">Requires payment slip proof file</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div className="relative flex items-center">
                  <input type="checkbox" name="isInstant" defaultChecked={modal.isInstant} value="true" className="peer size-4 appearance-none rounded border-2 border-line checked:border-accent checked:bg-accent outline-none" />
                  <Check size={10} className="absolute left-0.5 pointer-events-none text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs font-semibold text-navy/70 peer-checked:text-navy">Instant confirmation (no manual verification needed)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <div className="relative flex items-center">
                  <input type="checkbox" name="isActive" defaultChecked={modal.isActive !== false} value="true" className="peer size-4 appearance-none rounded border-2 border-line checked:border-accent checked:bg-accent outline-none" />
                  <Check size={10} className="absolute left-0.5 pointer-events-none text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                </div>
                <span className="text-xs font-semibold text-navy/70 peer-checked:text-navy">Enable this gateway for public checkout</span>
              </label>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={saving}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-navy text-xs font-black uppercase tracking-widest text-white shadow-md hover:bg-navy-light disabled:opacity-55 transition-all"
              >
                {saving ? 'Synchronizing Channel...' : modal.id ? 'Update Gateway Settings' : 'Deploy Payment Rail'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-navy/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg overflow-y-auto rounded-[28px] border-2 border-line/45 bg-white p-6 shadow-2xl transition-all max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-line/50 pb-4 mb-4">
          <h3 className="font-display text-[15px] font-black uppercase tracking-wider text-navy">{title}</h3>
          <button 
            type="button" 
            onClick={onClose} 
            className="flex size-8 items-center justify-center rounded-xl bg-navy/5 text-navy/50 hover:bg-rose-50 hover:text-rose-500 transition-colors"
          >
            <X size={15} />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}

function Field({ label, name, type = 'text', ...props }) {
  return (
    <div className="space-y-1">
      <span className="text-[10px] font-black uppercase tracking-widest text-navy/50 block">{label}</span>
      <input 
        name={name} 
        type={type}
        {...props} 
        className="h-11 w-full rounded-xl border-2 border-line bg-surface/50 px-3.5 text-sm font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white" 
      />
    </div>
  )
}
