import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Mail, CheckCircle2 } from 'lucide-react'
import { forgotPassword } from '../lib/accountApi.js'
import { AuthShell, AuthField } from '../components/auth/AuthShell.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await forgotPassword(email)
    } catch {
      // Intentionally ignore — response is generic to avoid email enumeration.
    } finally {
      setSubmitting(false)
      setSent(true)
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
            Reset your password
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-navy/65">
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

        {sent ? (
          <div className="mt-8 space-y-5 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <p className="text-sm leading-relaxed text-navy/70">
              If that email is registered, a reset link is on its way. Check your inbox and follow
              the link to choose a new password.
            </p>
            <Link to="/login" className="inline-block font-semibold text-navy underline-offset-2 hover:text-accent hover:underline">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mt-8">
              <AuthField id="email" label="Email" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} icon={Mail} placeholder="you@example.com" required />
            </div>
            <button
              type="submit"
              disabled={submitting || !email}
              className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-accent text-[15px] font-semibold text-navy shadow-[0_8px_24px_rgba(250,115,4,0.35)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Sending…' : 'Send reset link'}
              {!submitting && <ArrowRight size={20} strokeWidth={2.5} />}
            </button>
            <p className="mt-8 text-center text-sm text-navy/60">
              <Link to="/login" className="font-semibold text-navy underline-offset-2 hover:text-accent hover:underline">
                Back to sign in
              </Link>
            </p>
          </form>
        )}
      </div>
      </Reveal>
    </AuthShell>
  )
}
