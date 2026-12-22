import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Clock, Loader2, Search, ShieldCheck, XCircle } from 'lucide-react'
import { ApiError, apiRequest } from '../lib/api.js'

const STATUS = {
  valid: { label: 'Valid certificate', text: 'This certificate is genuine and currently valid.', icon: CheckCircle2, box: 'border-emerald-300 bg-emerald-50', tone: 'text-emerald-700', badge: 'bg-emerald-600' },
  expired: { label: 'Expired certificate', text: 'This certificate is genuine, but it has expired.', icon: Clock, box: 'border-amber-300 bg-amber-50', tone: 'text-amber-800', badge: 'bg-amber-500' },
  revoked: { label: 'Revoked certificate', text: 'This certificate has been revoked by Afriosh and is no longer valid.', icon: XCircle, box: 'border-red-300 bg-red-50', tone: 'text-red-700', badge: 'bg-red-600' },
}

// Keep trainees' names out of search engines while this page is open.
function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const title = document.title
    document.title = 'Verify a certificate · Afriosh'
    return () => { meta.remove(); document.title = title }
  }, [])
}

// What someone types → XXXX-XXXX-XXXX (letters easily confused are mapped).
const tidyCode = (s) => s.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0').slice(0, 12)
const dashed = (s) => s.replace(/(.{4})(?=.)/g, '$1-')

function CodeForm({ initial = '' }) {
  const navigate = useNavigate()
  const [code, setCode] = useState(dashed(tidyCode(initial)))
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const clean = tidyCode(code)
    if (clean.length !== 12) { setError('The code has 12 characters, like K7QM-4XPA-9TRD. You find it under the QR code on the certificate.'); return }
    navigate(`/verify/${dashed(clean)}`)
  }
  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="verify-code" className="block text-sm font-bold text-navy">Verification code</label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input id="verify-code" value={code} autoComplete="off" spellCheck="false" inputMode="text" placeholder="XXXX-XXXX-XXXX"
          onChange={(e) => { setCode(dashed(tidyCode(e.target.value))); setError('') }}
          aria-describedby="verify-help"
          className="h-14 flex-1 rounded-xl border-2 border-line bg-white px-4 text-center font-mono text-lg font-bold tracking-[0.2em] text-navy outline-none transition focus:border-accent sm:text-left" />
        <button type="submit" className="flex h-14 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-[15px] font-bold text-navy transition hover:bg-accent-hover">
          <Search size={18} /> Check
        </button>
      </div>
      <p id="verify-help" className="mt-2 text-[13px] text-navy/55">The code is printed under the QR code on the certificate.</p>
      {error && <p role="alert" className="mt-2 text-[13px] font-semibold text-red-700">{error}</p>}
    </form>
  )
}

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-3 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-[12px] font-bold uppercase tracking-wider text-navy/50">{label}</dt>
      <dd className="text-[15px] font-semibold text-navy sm:text-right">{children}</dd>
    </div>
  )
}

// Starts fresh for every code (no old result shown while the next one loads).
export function VerifyCertificatePage() {
  useNoIndex()
  const { code } = useParams()
  return <VerifyResult key={code || 'form'} code={code} />
}

function VerifyResult({ code }) {
  const [state, setState] = useState({ loading: Boolean(code) })

  useEffect(() => {
    if (!code) return undefined
    let cancelled = false
    apiRequest(`/certificates/verify/${encodeURIComponent(code)}`)
      .then((d) => { if (!cancelled) setState({ certificate: d.certificate }) })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 404) setState({ notFound: true })
        else if (err instanceof ApiError && err.status === 429) setState({ error: err.message })
        else setState({ error: 'We could not check this certificate right now. Please try again in a moment.' })
      })
    return () => { cancelled = true }
  }, [code])

  const c = state.certificate
  const s = c && STATUS[c.status]

  return (
    <section className="bg-surface px-4 pb-20 pt-32 sm:pt-36">
      <div className="mx-auto max-w-xl">
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-navy text-white" aria-hidden><ShieldCheck size={28} /></span>
          <h1 className="mt-4 font-display text-2xl font-bold text-navy sm:text-3xl">Verify a certificate</h1>
          <p className="mt-2 text-sm text-navy/60">Check that an Afriosh training certificate is genuine.</p>
        </div>

        <div className="mt-8 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
          {!code && <CodeForm />}

          {state.loading && (
            <p className="flex items-center justify-center gap-2 py-10 text-sm font-semibold text-navy/60" role="status">
              <Loader2 size={18} className="animate-spin" /> Checking certificate…
            </p>
          )}

          {c && s && (
            <div>
              <div className={`flex items-start gap-3 rounded-2xl border-2 p-4 ${s.box}`} role="status">
                <s.icon size={28} className={`shrink-0 ${s.tone}`} aria-hidden />
                <div>
                  <p className={`font-display text-lg font-bold ${s.tone}`}>{s.label}</p>
                  <p className={`text-sm ${s.tone}`}>{s.text}</p>
                </div>
              </div>
              <dl className="mt-5">
                <Detail label="Status"><span className={`rounded-full px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-white ${s.badge}`}>{c.status}</span></Detail>
                <Detail label="Trainee">{c.traineeName}</Detail>
                <Detail label="Training">{c.trainingName}</Detail>
                <Detail label="Issue date">{c.issueDate}</Detail>
                <Detail label="Expiry date">{c.expiryDate || 'No expiry'}</Detail>
                <Detail label="Certificate number">{c.certificateNumber}</Detail>
              </dl>
              <p className="mt-5 text-[12px] text-navy/50">Code checked: <span className="font-mono font-semibold">{c.code}</span>. Make sure the details match the certificate you were shown.</p>
            </div>
          )}

          {state.notFound && (
            <div>
              <div className="flex items-start gap-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4" role="alert">
                <AlertTriangle size={28} className="shrink-0 text-red-700" aria-hidden />
                <div>
                  <p className="font-display text-lg font-bold text-red-700">Certificate not found</p>
                  <p className="text-sm text-red-700">No Afriosh certificate matches the code <span className="font-mono font-semibold">{code}</span>. Check the code and try again. If it is correct, the certificate may not be genuine.</p>
                </div>
              </div>
              <CodeForm initial={code} />
            </div>
          )}

          {state.error && (
            <div>
              <p role="alert" className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-800">{state.error}</p>
              <CodeForm initial={code} />
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-[13px] text-navy/55">
          Questions about a certificate? <Link to="/contact" className="font-semibold text-navy underline">Contact Afriosh</Link>
        </p>
      </div>
    </section>
  )
}
