import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { assets } from '../../constants/figmaAssets.js'
import { loginFields } from '../../constants/loginForm.js'

const initialState = Object.fromEntries(loginFields.map((f) => [f.name, '']))

const fieldIcons = {
  email: Mail,
  password: Lock,
}

export function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/dashboard'

  const [formData, setFormData] = useState(initialState)
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await login(formData.email, formData.password, rememberMe)
      navigate(from, { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Please check your credentials and try again.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -inset-px rounded-[24px] bg-gradient-to-b from-[#fa7304]/40 via-[#4851b9]/20 to-transparent opacity-80 blur-sm"
        aria-hidden
      />

      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-[24px] border border-[rgba(232,242,255,0.12)] bg-[#e8f2ff]/95 p-8 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#fa7304]/10 blur-2xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-[#4851b9]/15 blur-2xl"
          aria-hidden
        />

        <div className="relative text-center">
          <Link to="/" className="inline-block">
            <img
              src={assets.logo}
              alt="Afriosh"
              className="mx-auto h-9 w-auto object-contain"
            />
          </Link>
          <h1 className="mt-6 font-['Unbounded'] text-[1.65rem] font-semibold leading-tight tracking-tight text-[#060e67]">
            Welcome back
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#060e67]/65">
            Sign in to your account to continue
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="relative mt-6 rounded-xl border border-[#fa1823]/30 bg-[#fa1823]/8 px-4 py-3 text-center text-sm text-[#9b1420]"
          >
            {error}
          </p>
        )}

        <div className="relative mt-8 space-y-5">
          {loginFields.map((field) => {
            const Icon = fieldIcons[field.name]
            const isPassword = field.type === 'password'

            return (
              <div key={field.name} className="space-y-2">
                <label
                  htmlFor={field.name}
                  className="block text-xs font-semibold uppercase tracking-wider text-[#060e67]/70"
                >
                  {field.label}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/40">
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  <input
                    id={field.name}
                    name={field.name}
                    type={isPassword && showPassword ? 'text' : field.type}
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className="h-12 w-full rounded-xl border border-[rgba(6,14,103,0.12)] bg-white pl-11 pr-11 text-sm text-[#060e67] shadow-sm outline-none transition placeholder:text-[#060e67]/35 focus:border-[#fa7304]/50 focus:ring-2 focus:ring-[#fa7304]/15"
                  />
                  {isPassword && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#060e67]/40 transition hover:text-[#060e67]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer select-none items-center gap-2.5 text-[#060e67]/75">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="size-4 rounded border-[rgba(6,14,103,0.25)] text-[#fa7304] focus:ring-[#fa7304]/30"
            />
            Remember me
          </label>
          <a
            href="#"
            className="font-medium text-[#060e67]/75 transition hover:text-[#fa7304]"
          >
            Forgot password?
          </a>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="relative mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#fa7304] text-[15px] font-semibold text-[#060e67] shadow-[0_8px_24px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600] hover:shadow-[0_10px_28px_rgba(250,115,4,0.4)] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
          {!isSubmitting && <ArrowRight size={20} strokeWidth={2.5} />}
        </button>

        <p className="relative mt-8 text-center text-sm text-[#060e67]/60">
          Don&apos;t have an account?{' '}
          <Link
            to="/contact"
            className="font-semibold text-[#060e67] underline-offset-2 hover:text-[#fa7304] hover:underline"
          >
            Get in touch
          </Link>
        </p>
      </form>

      <p className="mt-6 text-center">
        <Link
          to="/"
          className="text-xs font-medium text-[#c7dbf4]/60 transition hover:text-[#fa7304]"
        >
          ← Back to website
        </Link>
      </p>
    </div>
  )
}
