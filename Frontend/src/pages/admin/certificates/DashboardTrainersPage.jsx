import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2, Search, UserCheck, XCircle, Mail, AlertTriangle, UserPlus, Send } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { fetchTrainers, approveTrainer, rejectTrainer, createTrainer, resendTrainerInvite } from '../../../lib/certificateApi.js'
import { CertDrawer, inputCls, labelCls } from '../../../components/admin/certificates/CertDrawer.jsx'

const INVITE_NOTES = {
  sent: 'They have been emailed a link to choose their password (valid for 3 days).',
  not_configured: 'Email is not set up on this server, so no link was sent. Use “Resend invitation” once email is set up.',
  failed: 'The invitation email failed. Use “Resend invitation” to try again.',
}

// Admin adds a trainer: approved straight away; the trainer chooses their own
// password from the emailed link.
function AddTrainerForm({ token, onClose, onCreated }) {
  const [f, setF] = useState({ firstName: '', middleName: '', lastName: '', email: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const save = async () => {
    setError('')
    if (!f.firstName.trim() || !f.middleName.trim() || !f.lastName.trim() || !f.email.trim()) { setError('All fields are required.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) { setError('Enter a valid email address.'); return }
    setSaving(true)
    try { onCreated(await createTrainer(token, f)) } catch (err) { setError(err.message || 'Could not add the trainer') } finally { setSaving(false) }
  }
  return (
    <CertDrawer eyebrow="Trainers" title="Add trainer" onClose={onClose} onSave={save} saving={saving} saveLabel="Add and send invitation" error={error}>
      <div className="grid gap-5 sm:grid-cols-3">
        <div><label className={labelCls} htmlFor="nt-first">First name *</label><input id="nt-first" className={`mt-1.5 ${inputCls}`} maxLength={100} value={f.firstName} onChange={set('firstName')} /></div>
        <div><label className={labelCls} htmlFor="nt-middle">Middle name *</label><input id="nt-middle" className={`mt-1.5 ${inputCls}`} maxLength={100} value={f.middleName} onChange={set('middleName')} /></div>
        <div><label className={labelCls} htmlFor="nt-last">Last name *</label><input id="nt-last" className={`mt-1.5 ${inputCls}`} maxLength={100} value={f.lastName} onChange={set('lastName')} /></div>
      </div>
      <div><label className={labelCls} htmlFor="nt-email">Email *</label><input id="nt-email" type="email" className={`mt-1.5 ${inputCls}`} maxLength={255} value={f.email} onChange={set('email')} /></div>
      <p className="rounded-xl bg-white p-4 text-[12px] leading-relaxed text-navy/65">
        The trainer is <strong>approved straight away</strong>. They get an email with a link to choose their own password; you never see or send it. The link works once and expires in 3 days.
      </p>
    </CertDrawer>
  )
}

const PAGE_SIZE = 25
const TABS = [
  { key: 'pending', label: 'Waiting' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: '', label: 'All' },
]
const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
}
const STATUS_LABELS = { pending: 'Waiting', approved: 'Approved', rejected: 'Rejected' }
const EMAIL_NOTES = {
  sent: 'The trainer has been emailed.',
  not_configured: 'Email is not set up on this server, so the trainer was not emailed.',
  failed: 'The email to the trainer failed. Let them know another way.',
}

const fmtDate = (s) => (s ? new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')
const fullName = (u) => [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' ')

export function DashboardTrainersPage() {
  const { token } = useAuth()
  const [tab, setTab] = useState('pending')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], total: 0, counts: { pending: 0, approved: 0, rejected: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null) // { kind, text }
  const [busyId, setBusyId] = useState(null)
  const [confirmReject, setConfirmReject] = useState(null) // trainer
  const [reloadKey, setReloadKey] = useState(0)
  const [adding, setAdding] = useState(false)

  const invite = async (trainer) => {
    setBusyId(trainer.id); setError(''); setNotice(null)
    try {
      const res = await resendTrainerInvite(token, trainer.id)
      setNotice({ kind: res.email === 'sent' ? 'ok' : 'warn', text: `New invitation for ${fullName(trainer)}. ${INVITE_NOTES[res.email] || ''}` })
    } catch (err) {
      setError(err.message || 'Could not send the invitation')
    } finally { setBusyId(null) }
  }

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchTrainers(token, { status: tab, q: search.trim(), page, pageSize: PAGE_SIZE })
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load trainers') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, tab, search, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const decide = async (trainer, decision) => {
    setBusyId(trainer.id); setError(''); setNotice(null)
    try {
      const res = decision === 'approve' ? await approveTrainer(token, trainer.id) : await rejectTrainer(token, trainer.id)
      setNotice({
        kind: res.email === 'sent' ? 'ok' : 'warn',
        text: `${fullName(trainer)} was ${decision === 'approve' ? 'approved' : 'rejected'}. ${EMAIL_NOTES[res.email] || ''}`,
      })
      reload()
    } catch (err) {
      setError(err.message || 'Could not save the decision')
    } finally {
      setBusyId(null); setConfirmReject(null)
    }
  }

  const counts = data.counts || {}

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="Trainers"
        subtitle="Approve trainer accounts before they can submit results, or add a trainer yourself. Rejected trainers cannot use the trainer area."
        onRefresh={reload}
        action={
          <button type="button" onClick={() => setAdding(true)}
            className="flex h-11 items-center gap-2 rounded-2xl bg-navy px-5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
            <UserPlus size={16} /> Add trainer
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
      {notice && (
        <div role="status" className={`flex items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-[13px] font-semibold ${notice.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
          <span className="flex items-center gap-2">{notice.kind === 'ok' ? <Mail size={16} /> : <AlertTriangle size={16} />}{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-[11px] font-bold underline">Dismiss</button>
        </div>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Trainer status">
          {TABS.map((t) => {
            const active = tab === t.key
            const count = t.key ? counts[t.key] : (counts.pending || 0) + (counts.approved || 0) + (counts.rejected || 0)
            return (
              <button key={t.label} type="button" role="tab" aria-selected={active}
                onClick={() => { setTab(t.key); setPage(1); setLoading(true) }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] font-black uppercase tracking-wider transition ${active ? 'bg-navy text-white' : 'border-2 border-line bg-white text-navy/60 hover:border-navy hover:text-navy'}`}>
                {t.label}
                <span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-white/15' : t.key === 'pending' && count ? 'bg-amber-100 text-amber-700' : 'bg-navy/5'}`}>{count || 0}</span>
              </button>
            )
          })}
        </div>
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); setLoading(true) }} placeholder="Name or email…"
            aria-label="Search trainers"
            className="h-12 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40" />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? (
          <Loading label="Loading trainers…" />
        ) : data.items.length === 0 ? (
          <EmptyState icon={UserCheck} title={tab === 'pending' ? 'No trainers waiting' : 'No trainers found'}
            hint={tab === 'pending' ? 'New trainer registrations will appear here.' : 'Try a different tab or search.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                  <tr>
                    <th className="px-6 py-5">Name</th>
                    <th className="px-6 py-5">Email</th>
                    <th className="px-6 py-5">Registered</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Reviewed</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/30">
                  {data.items.map((t) => {
                    const busy = busyId === t.id
                    return (
                      <tr key={t.id} className="transition-colors hover:bg-surface/50">
                        <td className="px-6 py-4 font-bold text-navy">
                          {fullName(t)}
                          {!t.isActive && <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">Deactivated</span>}
                          {t.trainerStatus === 'approved' && !t.lastLoginAt && t.isActive && <span className="mt-0.5 block text-[11px] font-semibold text-navy/45">Hasn&apos;t signed in yet</span>}
                        </td>
                        <td className="px-6 py-4 text-navy/70">{t.email}</td>
                        <td className="px-6 py-4 text-[12px] font-semibold text-navy/60">{fmtDate(t.createdAt)}</td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[t.trainerStatus] || 'bg-slate-100 text-slate-600'}`}>
                            {STATUS_LABELS[t.trainerStatus] || '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[12px] font-semibold text-navy/60">
                          {t.trainerReviewedAt ? (
                            <>{fmtDate(t.trainerReviewedAt)}{t.trainerReviewedBy && <span className="block text-navy/45">by {t.trainerReviewedBy.firstName} {t.trainerReviewedBy.lastName}</span>}</>
                          ) : '—'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {t.trainerStatus === 'approved' && !t.lastLoginAt && t.isActive && (
                              <button type="button" disabled={busy} onClick={() => invite(t)} title="Hasn't signed in yet: send a new set-password link"
                                className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy disabled:opacity-40">
                                <Send size={12} /> Resend invitation
                              </button>
                            )}
                            {t.trainerStatus !== 'approved' && (
                              <button type="button" disabled={busy} onClick={() => decide(t, 'approve')}
                                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-40">
                                {busy ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Approve
                              </button>
                            )}
                            {t.trainerStatus !== 'rejected' && (
                              <button type="button" disabled={busy} onClick={() => setConfirmReject(t)}
                                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-40">
                                <XCircle size={12} /> Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t-2 border-line/50">
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={(p) => { setPage(p); setLoading(true) }} />
            </div>
          </>
        )}
      </div>

      {adding && (
        <AddTrainerForm token={token} onClose={() => setAdding(false)} onCreated={(res) => {
          setAdding(false)
          setNotice({ kind: res.email === 'sent' ? 'ok' : 'warn', text: `${fullName(res.trainer)} was added and approved. ${INVITE_NOTES[res.email] || ''}` })
          setTab('approved'); setPage(1); reload()
        }} />
      )}

      {confirmReject && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setConfirmReject(null)} aria-hidden />
          <div role="alertdialog" aria-modal="true" aria-labelledby="reject-title"
            className="relative z-10 w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h3 id="reject-title" className="font-display text-lg font-bold text-navy">Reject {fullName(confirmReject)}?</h3>
            <p className="mt-2 text-sm leading-relaxed text-navy/60">
              {confirmReject.trainerStatus === 'approved'
                ? 'This trainer will immediately lose access to the trainer area. '
                : ''}
              They will be emailed that their trainer application was not approved. You can approve them later if you change your mind.
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setConfirmReject(null)} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Cancel</button>
              <button type="button" onClick={() => decide(confirmReject, 'reject')} disabled={busyId === confirmReject.id}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 py-3 text-[13px] font-bold text-white transition hover:bg-red-700 disabled:opacity-50">
                {busyId === confirmReject.id ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />} Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
