import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { ApiError } from '../lib/api.js'
import { resetPassword } from '../lib/accountApi.js'
import { AuthShell, AuthField } from '../components/auth/AuthShell.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'
import { PORTAL_INFO } from '../lib/authRoutes.js'

// Also used for trainer invitations (?invite=1): the same single-use link,
// worded as choosing a first password.
export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const isInvite = params.get('invite') === '1'
  const [signInPath, setSignInPath] = useState(PORTAL_INFO.learner.login)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setSubmitting(true)
    try {
      const res = await resetPassword(token, password)
      if (res && PORTAL_INFO[res.portal]) setSignInPath(PORTAL_INFO[res.portal].login)
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset your password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <Reveal onMount direction="up">
      <div className="relative overflow-hidden rounded-[24px] border border-[rgba(232,242,255,0.12)] bg-mist/95 p-8 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img src="/afriosh.png" alt="Afriosh" className="mx-auto h-9 w-auto object-contain" />
          </Link>
          <h1 className="mt-6 font-display text-[1.65rem] font-semibold leading-tight tracking-tight text-navy">
            {isInvite ? 'Choose your password' : 'Choose a new password'}
          </h1>
          {isInvite && <p className="mt-2 text-sm leading-relaxed text-navy/65">Welcome! Choose a password for your trainer account.</p>}
        </div>

        {done ? (
          <div className="mt-8 space-y-5 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <p className="text-sm leading-relaxed text-navy/70">{isInvite ? 'Your password is set. You can now sign in.' : 'Your password has been reset. You can now sign in.'}</p>
            <Link to={signInPath} className="inline-flex h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 text-[15px] font-semibold text-navy transition hover:bg-accent-hover">
              Go to sign in <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
          </div>
        ) : !token ? (
          <p className="mt-8 text-center text-sm text-navy/70">
            This reset link is missing its token. Please request a new one from the{' '}
            <Link to="/forgot-password" className="font-semibold text-navy hover:text-accent hover:underline">forgot password</Link> page.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <p role="alert" className="mt-6 rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-center text-sm text-[#9b1420]">
                {error}
              </p>
            )}
            <div className="mt-8 space-y-5">
              <AuthField
                id="password" label="New password" type={showPassword ? 'text' : 'password'} value={password}
                onChange={(e) => setPassword(e.target.value)} icon={Lock} required
                right={
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-navy/70 transition hover:text-navy"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
              <AuthField id="confirm" label="Confirm new password" type={showPassword ? 'text' : 'password'}
                value={confirm} onChange={(e) => setConfirm(e.target.value)} icon={Lock} required />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-navy shadow-[0_8px_24px_rgba(250,115,4,0.35)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Saving…' : isInvite ? 'Set password' : 'Reset password'}
              {!submitting && <ArrowRight size={20} strokeWidth={2.5} />}
            </button>
          </form>
        )}
      </div>
      </Reveal>
    </AuthShell>
  )
}
