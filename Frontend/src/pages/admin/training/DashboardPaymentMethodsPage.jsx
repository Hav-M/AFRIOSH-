import { useCallback, useEffect, useState } from 'react'
import { CreditCard, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import {
  createPaymentMethod,
  deletePaymentMethod,
  fetchAdminPaymentMethods,
  paymentLogoUrl,
  updatePaymentMethod,
} from '../../../lib/paymentApi.js'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

const METHOD_TYPES = [
  { value: 'bank', label: 'Bank transfer' },
  { value: 'mobile', label: 'Mobile wallet' },
  { value: 'chapa', label: 'Chapa / Online' },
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment methods"
        subtitle="Add each payment option as its own row — CBE, Telebirr, Awash, etc. — with logo and account details."
        onRefresh={load}
        action={
          <button type="button" onClick={() => setModal({ type: 'bank' })}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-navy">
            <Plus size={16} /> Add method
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <p className="p-6 text-sm text-navy/50">Loading…</p>
        ) : methods.length === 0 ? (
          <p className="p-6 text-sm text-navy/50">No payment methods yet. Add CBE, Telebirr, or other options.</p>
        ) : (
          <ul className="divide-y divide-line/60">
            {methods.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
                {m.logoUrl ? (
                  <img src={paymentLogoUrl(m.logoUrl)} alt="" className="size-12 rounded-xl object-contain bg-surface-alt p-1" />
                ) : (
                  <div className="grid size-12 place-items-center rounded-xl bg-navy/5 text-xs font-bold text-navy/40">
                    <CreditCard size={18} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-navy">{m.name}</p>
                    <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[10px] font-bold uppercase text-navy/50">{m.type}</span>
                    {!m.isActive && <span className="text-[10px] font-bold text-rose-600">Inactive</span>}
                  </div>
                  <p className="mt-1 truncate text-xs text-navy/50">
                    {m.accountNumber || m.walletNumber || m.bankName || '—'}
                  </p>
                </div>
                <button type="button" onClick={() => setModal(m)} className="rounded-lg p-2 hover:bg-surface-alt"><Pencil size={16} /></button>
                <button type="button" onClick={async () => {
                  if (!confirm(`Delete "${m.name}"?`)) return
                  try { await deletePaymentMethod(token, m.id); await load() } catch (err) { setError(err.message) }
                }} className="rounded-lg p-2 hover:bg-rose-50"><Trash2 size={16} className="text-rose-500" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {modal && (
        <Modal title={modal.id ? 'Edit payment method' : 'New payment method'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-3">
            <Field label="Type" name="type" as="select" defaultValue={modal.type || 'bank'} required options={METHOD_TYPES}
              onChange={(e) => setModal((prev) => ({ ...prev, type: e.target.value }))} />
            <Field label="Name" name="name" defaultValue={modal.name} required placeholder="e.g. CBE, Telebirr, Awash" />
            <label className="block text-xs font-bold uppercase text-navy/40">
              Logo
              <input type="file" name="logo" accept="image/*" className="mt-1 w-full text-sm" />
              {modal.logoUrl && (
                <img src={paymentLogoUrl(modal.logoUrl)} alt="" className="mt-2 h-10 w-auto object-contain" />
              )}
            </label>
            {methodType === 'bank' && (
              <>
                <Field label="Bank name" name="bankName" defaultValue={modal.bankName} />
                <Field label="Account holder" name="accountHolder" defaultValue={modal.accountHolder} />
                <Field label="Account number" name="accountNumber" defaultValue={modal.accountNumber} />
              </>
            )}
            {methodType === 'mobile' && (
              <Field label="Wallet / phone number" name="walletNumber" defaultValue={modal.walletNumber} />
            )}
            <Field label="Sort order" name="sortOrder" type="number" defaultValue={modal.sortOrder ?? 0} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="requiresProof" defaultChecked={modal.requiresProof !== false} value="true" /> Requires payment proof
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isInstant" defaultChecked={modal.isInstant} value="true" /> Instant confirmation
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isActive" defaultChecked={modal.isActive !== false} value="true" /> Active
            </label>
            <Submit saving={saving} />
          </form>
        </Modal>
      )}
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-navy/50" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
        <h3 className="font-display text-base font-bold text-navy">{title}</h3>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, name, as = 'input', options, ...props }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase text-navy/40">{label}</span>
      {as === 'select' ? (
        <select name={name} {...props} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm">
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input name={name} {...props} className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-sm" />
      )}
    </label>
  )
}

function Submit({ saving }) {
  return (
    <button type="submit" disabled={saving}
      className="mt-2 w-full rounded-xl bg-navy py-2.5 text-sm font-bold text-white disabled:opacity-50">
      {saving ? 'Saving…' : 'Save'}
    </button>
  )
}
