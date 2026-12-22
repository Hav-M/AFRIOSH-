import { LoginForm } from '../components/auth/LoginForm.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'

// portal: 'learner' (/login), 'trainer' (/trainer/login) or 'admin' (/dashboard/login)
export function LoginPage({ portal = 'learner' }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-4 py-10">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(250,115,4,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_100%,rgba(72,81,185,0.35),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_0%_80%,rgba(72,81,185,0.25),transparent_45%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(232,242,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(232,242,255,0.8) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#4851b9]/20" />
        <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/10" />
      </div>

      <Reveal onMount direction="up" className="relative z-10 w-full max-w-[420px]">
        <LoginForm portal={portal} />
      </Reveal>
    </div>
  )
}
