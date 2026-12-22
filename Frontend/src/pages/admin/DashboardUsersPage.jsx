import { useEffect, useRef, useState } from 'react'
import { Search, Filter, RefreshCw, UserPlus, X, Loader2, CheckCircle2, KeyRound, Copy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'
import { Pagination } from '../../components/admin/training/Pagination.jsx'
import { Loading, EmptyState } from '../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from './training/DashboardCoursesPage.jsx'
import { fetchUsers, createUser, updateUser, resetUserPassword } from '../../lib/usersAdminApi.js'

const PAGE_SIZE = 25
const ROLES = ['admin', 'staff', 'user']
// Trainers can be listed and filtered here, but their role is managed on the
// Certificates → Trainers page (they register themselves and need approval).
const FILTER_ROLES = [...ROLES, 'trainer']
const ROLE_STYLES = {
  admin: 'bg-accent/15 text-accent',
  staff: 'bg-violet-100 text-violet-700',
  user: 'bg-slate-100 text-slate-600',
  trainer: 'bg-sky-100 text-sky-700',
}

const fmtDate = (s) => (s ? new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—')

// ── Create-user modal ──────────────────────────────────────────────────────────
function CreateUserModal({ token, onClose, onCreated }) {
  const [f, setF] = useState({ firstName: '', middleName: '', lastName: '', email: '', password: '', role: 'user' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const panelRef = useRef(null)
  useFocusTrap(panelRef, true)
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const save = async () => {
    setError('')
    if (!f.firstName.trim() || !f.middleName.trim() || !f.lastName.trim() || !f.email.trim() || !f.password) {
      setError('All fields are required.'); return
    }
    if (f.password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setSaving(true)
    try {
      const user = await createUser(token, f)
      onCreated(user)
    } catch (err) {
      setError(err.message || 'Could not create user')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'h-11 w-full rounded-xl border-2 border-line bg-surface px-4 text-[13px] font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white'
  const labelCls = 'block text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/55'

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-label="New user"
        className="relative z-10 flex h-full w-full max-w-[480px] flex-col bg-[#f2f4fb] shadow-[-20px_0_60px_rgba(6,14,103,0.15)]">
        <div className="flex items-center justify-between bg-navy px-8 py-6 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-accent">Users</p>
            <h3 className="mt-1 font-display text-lg font-bold">New User</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-xl bg-white/5 text-white/65 transition hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-8 py-7">
          <div className="grid gap-5 sm:grid-cols-3">
            <div><label className={labelCls}>First name *</label><input className={`mt-1.5 ${inputCls}`} value={f.firstName} onChange={set('firstName')} /></div>
            <div><label className={labelCls}>Middle name *</label><input className={`mt-1.5 ${inputCls}`} value={f.middleName} onChange={set('middleName')} /></div>
            <div><label className={labelCls}>Last name *</label><input className={`mt-1.5 ${inputCls}`} value={f.lastName} onChange={set('lastName')} /></div>
          </div>
          <div><label className={labelCls}>Email *</label><input type="email" className={`mt-1.5 ${inputCls}`} value={f.email} onChange={set('email')} /></div>
          <div><label className={labelCls}>Temporary password *</label><input className={`mt-1.5 ${inputCls}`} value={f.password} onChange={set('password')} placeholder="At least 8 characters" /></div>
          <div>
            <label className={labelCls}>Role</label>
            <select className={`mt-1.5 ${inputCls}`} value={f.role} onChange={set('role')}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {error && <p className="rounded-xl border border-red-400/30 bg-red-50 p-3 text-[12px] font-medium text-red-600">{error}</p>}
        </div>
        <div className="border-t border-line bg-white p-5">
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-2xl border-2 border-line py-3 text-[13px] font-bold text-navy transition hover:bg-surface">Cancel</button>
            <button type="button" onClick={save} disabled={saving} className="flex flex-[2] items-center justify-center gap-2 rounded-2xl bg-navy py-3 text-[13px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-30">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} strokeWidth={3} />} Create user
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}

// ── Page ────────────────────────────────────────────────────────────────────────
export function DashboardUsersPage() {
  const { token, user: me } = useAuth()
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [role, setRole] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [tempPassword, setTempPassword] = useState(null) // { email, password }
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchUsers(token, { page, pageSize: PAGE_SIZE, ...(role ? { role } : {}), ...(search.trim() ? { q: search.trim() } : {}) })
      .then((data) => { if (cancelled) return; setItems(data.items || []); setTotal(data.total || 0); setError('') })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load users') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, role, search, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const patch = async (id, body) => {
    setBusyId(id); setError('')
    try {
      const updated = await updateUser(token, id, body)
      setItems((list) => list.map((u) => (u.id === id ? updated : u)))
    } catch (err) {
      setError(err.message || 'Update failed')
    } finally {
      setBusyId(null)
    }
  }

  const doReset = async (u) => {
    setBusyId(u.id); setError('')
    try {
      const res = await resetUserPassword(token, u.id) // generate temp
      setTempPassword({ email: u.email, password: res.temporaryPassword })
    } catch (err) {
      setError(err.message || 'Reset failed')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="Users"
        subtitle="Manage accounts, roles and access for the whole platform."
        onRefresh={reload}
        action={
          <button type="button" onClick={() => setShowCreate(true)}
            className="flex h-11 items-center gap-2 rounded-2xl bg-navy px-5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
            <UserPlus size={16} /> New user
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {tempPassword && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-5 py-4">
          <div className="flex items-center gap-3 text-emerald-800">
            <KeyRound size={18} />
            <p className="text-[13px] font-semibold">
              Temporary password for <strong>{tempPassword.email}</strong>:{' '}
              <code className="rounded bg-white px-2 py-0.5 font-mono text-[13px] text-navy">{tempPassword.password}</code>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => navigator.clipboard?.writeText(tempPassword.password)}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100">
              <Copy size={13} /> Copy
            </button>
            <button type="button" onClick={() => setTempPassword(null)} className="rounded-lg p-1.5 text-emerald-700/70 hover:text-emerald-900"><X size={16} /></button>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="relative flex-1">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/55">Search</label>
          <div className="group relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30 transition-colors group-focus-within:text-accent" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Name or email…"
              className="h-14 w-full rounded-2xl border-2 border-line bg-white px-12 text-sm font-semibold text-navy outline-none transition-all placeholder:text-navy/40 focus:border-accent/40" />
          </div>
        </div>
        <div className="w-full md:w-60">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/55">Role</label>
          <div className="relative">
            <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
            <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}
              className="h-14 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition-all focus:border-accent/40">
              <option value="">All roles</option>
              {FILTER_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <button type="button" onClick={reload}
          className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-6 text-[11px] font-black uppercase tracking-widest text-navy/60 transition hover:border-accent hover:text-accent">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? (
          <Loading label="Loading users…" />
        ) : items.length === 0 ? (
          <EmptyState icon={UserPlus} title="No users found" hint="Try a different search or role filter." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                  <tr>
                    <th className="px-6 py-5">Name</th>
                    <th className="px-6 py-5">Email</th>
                    <th className="px-6 py-5">Role</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Last login</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/30">
                  {items.map((u) => {
                    const isSelf = me?.id === u.id
                    const busy = busyId === u.id
                    return (
                      <tr key={u.id} className="transition-colors hover:bg-surface/50">
                        <td className="px-6 py-4 font-bold text-navy">
                          {[u.firstName, u.middleName, u.lastName].filter(Boolean).join(' ')}{isSelf && <span className="ml-2 rounded bg-navy/5 px-1.5 py-0.5 text-[10px] font-bold text-navy/50">You</span>}
                        </td>
                        <td className="px-6 py-4 text-navy/70">{u.email}</td>
                        <td className="px-6 py-4">
                          {u.role === 'trainer' ? (
                            <span title="Managed on Certificates → Trainers"
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${ROLE_STYLES.trainer}`}>
                              trainer
                            </span>
                          ) : (
                          <select
                            value={u.role}
                            disabled={isSelf || busy}
                            onChange={(e) => patch(u.id, { role: e.target.value })}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide outline-none disabled:opacity-60 ${ROLE_STYLES[u.role] || ''}`}
                          >
                            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                          </select>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[12px] font-semibold text-navy/60">{fmtDate(u.lastLoginAt)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button type="button" disabled={isSelf || busy} onClick={() => patch(u.id, { isActive: !u.isActive })}
                              className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy disabled:opacity-40">
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button type="button" disabled={busy} onClick={() => doReset(u)}
                              className="flex items-center gap-1.5 rounded-lg border border-accent/20 bg-white px-3 py-1.5 text-[11px] font-bold text-accent transition hover:bg-accent hover:text-white disabled:opacity-40">
                              <KeyRound size={12} /> Reset
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t-2 border-line/50">
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {showCreate && (
        <CreateUserModal
          token={token}
          onClose={() => setShowCreate(false)}
          onCreated={(u) => { setShowCreate(false); setItems((list) => [u, ...list]); setTotal((t) => t + 1) }}
        />
      )}
    </div>
  )
}
