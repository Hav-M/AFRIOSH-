import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { ApiError } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { getUserHomePath } from '../lib/authRoutes.js'
import { AuthShell, AuthField } from '../components/auth/AuthShell.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

const INITIAL = { firstName: '', middleName: '', lastName: '', email: '', password: '', confirmPassword: '' }

// variant="trainer" is the "Register as a trainer" page: same form, but the
// account is created as a trainer waiting for admin approval.
export function RegisterPage({ variant = 'learner' }) {
  const isTrainer = variant === 'trainer'
  const { register: registerLearner, registerTrainer } = useAuth()
  const register = isTrainer ? registerTrainer : registerLearner
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); if (error) setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.firstName || !form.middleName || !form.lastName || !form.email || !form.password) {
      setError('All fields are required.'); return
    }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return }
    setSubmitting(true)
    try {
      const user = await register(form.firstName, form.middleName, form.lastName, form.email, form.password)
      navigate(getUserHomePath(user), { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <Reveal onMount direction="up">
      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-[24px] border border-[rgba(232,242,255,0.12)] bg-mist/95 p-8 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10"
      >
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img src="/afriosh.png" alt="Afriosh" className="mx-auto h-9 w-auto object-contain" />
          </Link>
          <h1 className="mt-6 font-display text-[1.65rem] font-semibold leading-tight tracking-tight text-navy">
            {isTrainer ? 'Register as a trainer' : 'Create your account'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-navy/65">
            {isTrainer
              ? 'An admin reviews every trainer account before it can submit results'
              : 'Register to track your enrollments and enquiries'}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-center text-sm text-[#9b1420]">
            {error}
          </p>
        )}

        <div className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <AuthField id="firstName" label="First name" value={form.firstName} onChange={set('firstName')} icon={User} required />
            <AuthField id="middleName" label="Middle name" value={form.middleName} onChange={set('middleName')} icon={User} required />
            <AuthField id="lastName" label="Last name" value={form.lastName} onChange={set('lastName')} icon={User} required />
          </div>
          <AuthField id="email" label="Email" type="email" value={form.email} onChange={set('email')} icon={Mail} required />
          <AuthField
            id="password" label="Password" type={showPassword ? 'text' : 'password'} value={form.password}
            onChange={set('password')} icon={Lock} required
            right={
              <button type="button" onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-navy/70 transition hover:text-navy"
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          <AuthField id="confirmPassword" label="Confirm password" type={showPassword ? 'text' : 'password'}
            value={form.confirmPassword} onChange={set('confirmPassword')} icon={Lock} required />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-navy shadow-[0_8px_24px_rgba(250,115,4,0.35)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? 'Creating account…' : isTrainer ? 'Register as a trainer' : 'Create account'}
          {!submitting && <ArrowRight size={20} strokeWidth={2.5} />}
        </button>

        <p className="mt-8 text-center text-sm text-navy/60">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-navy underline-offset-2 hover:text-accent hover:underline">
            Sign in
          </Link>
        </p>
        <p className="mt-2 text-center text-sm text-navy/60">
          {isTrainer ? (
            <>Not a trainer?{' '}
              <Link to="/register" className="font-semibold text-navy underline-offset-2 hover:text-accent hover:underline">
                Create a learner account
              </Link>
            </>
          ) : (
            <>Are you a trainer?{' '}
              <Link to="/register/trainer" className="font-semibold text-navy underline-offset-2 hover:text-accent hover:underline">
                Register as a trainer
              </Link>
            </>
          )}
        </p>
      </form>
      </Reveal>
    </AuthShell>
  )
}
