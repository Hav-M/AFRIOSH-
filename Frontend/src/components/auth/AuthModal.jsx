import { useEffect, useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, LogIn, Mail, User, UserPlus, X } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { AuthField } from './AuthShell.jsx'

const LOGIN_INIT = { email: '', password: '' }
const SIGNUP_INIT = { firstName: '', middleName: '', lastName: '', email: '', password: '', confirmPassword: '' }

export function AuthModal({ open, onClose, onSuccess, title, subtitle }) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [loginForm, setLoginForm] = useState(LOGIN_INIT)
  const [signupForm, setSignupForm] = useState(SIGNUP_INIT)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setMode('login')
    setLoginForm(LOGIN_INIT)
    setSignupForm(SIGNUP_INIT)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!loginForm.email || !loginForm.password) {
      setError('Email and password are required.')
      return
    }
    setLoading(true)
    try {
      const user = await login(loginForm.email, loginForm.password)
      onSuccess?.(user)
      onClose?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign in.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (!signupForm.firstName || !signupForm.middleName || !signupForm.lastName || !signupForm.email || !signupForm.password) {
      setError('All fields are required.')
      return
    }
    if (signupForm.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const user = await register(
        signupForm.firstName,
        signupForm.middleName,
        signupForm.lastName,
        signupForm.email,
        signupForm.password,
      )
      onSuccess?.(user)
      onClose?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-navy/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[24px] border border-[rgba(232,242,255,0.12)] bg-mist/95 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <button type="button" onClick={onClose}
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-lg text-navy/50 transition hover:bg-navy/5 hover:text-navy">
          <X size={16} />
        </button>

        <div className="border-b border-navy/8 px-6 pb-4 pt-6 text-center">
          <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-accent/15 text-accent">
            {mode === 'login' ? <LogIn size={20} /> : <UserPlus size={20} />}
          </div>
          <h2 className="font-display text-lg font-bold text-navy">{title || (mode === 'login' ? 'Sign in to continue' : 'Create your account')}</h2>
          <p className="mt-1 text-[13px] text-navy/55">
            {subtitle || 'E-learning and webinar enrollments require an account.'}
          </p>
        </div>

        <div className="flex border-b border-navy/8">
          {['login', 'signup'].map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError('') }}
              className={`flex-1 py-3 text-[12px] font-bold uppercase tracking-wider transition ${mode === m ? 'border-b-2 border-accent text-navy' : 'text-navy/45 hover:text-navy'}`}>
              {m === 'login' ? 'Sign in' : 'Register'}
            </button>
          ))}
        </div>

        <div className="p-6">
          {error && (
            <p role="alert" className="mb-4 rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-center text-sm text-[#9b1420]">
              {error}
            </p>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <AuthField id="email" label="Email" type="email" value={loginForm.email}
                onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))} icon={Mail} required />
              <AuthField id="password" label="Password" type={showPassword ? 'text' : 'password'} value={loginForm.password}
                onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))} icon={Lock} required
                right={
                  <button type="button" onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-navy/70 hover:text-navy">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                } />
              <button type="submit" disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy py-3 text-sm font-bold text-white transition hover:bg-navy/90 disabled:opacity-50">
                {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <AuthField id="firstName" label="First name" value={signupForm.firstName}
                  onChange={(e) => setSignupForm((f) => ({ ...f, firstName: e.target.value }))} icon={User} required />
                <AuthField id="middleName" label="Middle name" value={signupForm.middleName}
                  onChange={(e) => setSignupForm((f) => ({ ...f, middleName: e.target.value }))} icon={User} required />
                <AuthField id="lastName" label="Last name" value={signupForm.lastName}
                  onChange={(e) => setSignupForm((f) => ({ ...f, lastName: e.target.value }))} icon={User} required />
              </div>
              <AuthField id="signupEmail" label="Email" type="email" value={signupForm.email}
                onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))} icon={Mail} required />
              <AuthField id="signupPassword" label="Password" type={showPassword ? 'text' : 'password'} value={signupForm.password}
                onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))} icon={Lock} required />
              <AuthField id="confirmPassword" label="Confirm password" type={showPassword ? 'text' : 'password'} value={signupForm.confirmPassword}
                onChange={(e) => setSignupForm((f) => ({ ...f, confirmPassword: e.target.value }))} icon={Lock} required />
              <button type="submit" disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy py-3 text-sm font-bold text-white transition hover:bg-navy/90 disabled:opacity-50">
                {loading ? 'Creating account…' : 'Create account'} <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
