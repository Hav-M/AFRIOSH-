import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Thin top progress bar while routes change or lazy chunks load. */
export function NavigationProgress() {
  const { pathname } = useLocation()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    setProgress(12)

    const t1 = window.setTimeout(() => setProgress(55), 80)
    const t2 = window.setTimeout(() => setProgress(88), 220)
    const t3 = window.setTimeout(() => {
      setProgress(100)
      window.setTimeout(() => setVisible(false), 280)
    }, 420)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [pathname])

  if (!visible) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px] bg-transparent"
      aria-hidden
    >
      <div
        className="nav-progress-bar h-full origin-left rounded-r-full bg-gradient-to-r from-accent via-amber-300 to-accent shadow-[0_0_12px_rgba(250,115,4,0.55)]"
        style={{
          width: `${progress}%`,
          transition: progress === 100
            ? 'width 280ms ease-out, opacity 280ms ease-out'
            : 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  )
}
