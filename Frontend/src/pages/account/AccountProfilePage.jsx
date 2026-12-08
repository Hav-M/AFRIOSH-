import { useState } from 'react'
import { Loader2, Save, CheckCircle2, KeyRound } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { updateProfile, changePassword } from '../../lib/accountApi.js'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'
import { PhoneField } from '../../components/ui/PhoneField.jsx'

const inputCls =
  'h-11 w-full rounded-xl border-2 border-line bg-white px-4 text-[14px] font-medium text-navy outline-none transition focus:border-accent/50'
const labelCls = 'block text-[11px] font-bold uppercase tracking-wider text-navy/55'

function Banner({ kind, children }) {
  if (!children) return null
  const styles = kind === 'error'
    ? 'border-danger/30 bg-danger/8 text-[#9b1420]'
    : 'border-emerald-300 bg-emerald-50 text-emerald-700'
  return <p role="alert" className={`rounded-xl border px-4 py-2.5 text-[13px] font-medium ${styles}`}>{children}</p>
}

export function AccountProfilePage() {
  const { user, token, setUser, replaceToken } = useAuth()

  const [profile, setProfile] = useState({
    firstName: user?.firstName ?? '',
    middleName: user?.middleName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  })
  const [pSaving, setPSaving] = useState(false)
  const [pError, setPError] = useState('')
  const [pOk, setPOk] = useState('')

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwOk, setPwOk] = useState('')

  const setP = (k) => (e) => { setProfile((f) => ({ ...f, [k]: e.target.value })); setPOk(''); setPError('') }
  const setPwField = (k) => (e) => { setPw((f) => ({ ...f, [k]: e.target.value })); setPwOk(''); setPwError('') }

  const saveProfile = async (e) => {
    e.preventDefault()
    setPError(''); setPOk(''); setPSaving(true)
    try {
      const updated = await updateProfile(token, profile)
      setUser(updated)
      setPOk('Profile updated.')
    } catch (err) {
      setPError(err instanceof ApiError ? err.message : 'Could not update your profile.')
    } finally {
      setPSaving(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPwError(''); setPwOk('')
    if (pw.newPassword.length < 8) { setPwError('New password must be at least 8 characters.'); return }
    if (pw.newPassword !== pw.confirm) { setPwError('New passwords do not match.'); return }
    setPwSaving(true)
    try {
      const result = await changePassword(token, pw.currentPassword, pw.newPassword)
      // Other devices are signed out; keep this one signed in with the new pass.
      replaceToken(result?.token)
      setPw({ currentPassword: '', newPassword: '', confirm: '' })
      setPwOk('Password changed successfully.')
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : 'Could not change your password.')
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader description="Update your personal details and change your password." />

      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardCard className="p-7">
          <form onSubmit={saveProfile}>
            <h2 className="font-display text-lg font-bold text-navy">Profile details</h2>
            <p className="mt-1 text-[13px] text-navy/55">Your name and contact information.</p>
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>First name</label>
                  <input className={`mt-1.5 ${inputCls}`} value={profile.firstName} onChange={setP('firstName')} required />
                </div>
                <div>
                  <label className={labelCls}>Middle name</label>
                  <input className={`mt-1.5 ${inputCls}`} value={profile.middleName} onChange={setP('middleName')} required />
                </div>
                <div>
                  <label className={labelCls}>Last name</label>
                  <input className={`mt-1.5 ${inputCls}`} value={profile.lastName} onChange={setP('lastName')} required />
                </div>
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input type="email" className={`mt-1.5 ${inputCls}`} value={profile.email} onChange={setP('email')} required />
              </div>
              <div>
                <label className={labelCls}>Phone</label>
                <div className="mt-1.5">
                  <PhoneField value={profile.phone} onChange={(v) => { setProfile((f) => ({ ...f, phone: v })); setPOk(''); setPError('') }} placeholder="Optional" />
                </div>
              </div>
              <Banner kind="error">{pError}</Banner>
              <Banner kind="ok">{pOk && <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} /> {pOk}</span>}</Banner>
              <button type="submit" disabled={pSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-deep disabled:opacity-40">
                {pSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save changes
              </button>
            </div>
          </form>
        </DashboardCard>

        <DashboardCard className="p-7">
          <form onSubmit={savePassword}>
            <h2 className="font-display text-lg font-bold text-navy">Change password</h2>
            <p className="mt-1 text-[13px] text-navy/55">Use at least 8 characters.</p>
            <div className="mt-6 space-y-4">
              <div>
                <label className={labelCls}>Current password</label>
                <input type="password" className={`mt-1.5 ${inputCls}`} value={pw.currentPassword} onChange={setPwField('currentPassword')} required />
              </div>
              <div>
                <label className={labelCls}>New password</label>
                <input type="password" className={`mt-1.5 ${inputCls}`} value={pw.newPassword} onChange={setPwField('newPassword')} required />
              </div>
              <div>
                <label className={labelCls}>Confirm new password</label>
                <input type="password" className={`mt-1.5 ${inputCls}`} value={pw.confirm} onChange={setPwField('confirm')} required />
              </div>
              <Banner kind="error">{pwError}</Banner>
              <Banner kind="ok">{pwOk && <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} /> {pwOk}</span>}</Banner>
              <button type="submit" disabled={pwSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-deep disabled:opacity-40">
                {pwSaving ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />} Update password
              </button>
            </div>
          </form>
        </DashboardCard>
      </div>
    </div>
  )
}
