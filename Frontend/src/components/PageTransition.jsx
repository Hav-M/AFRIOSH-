import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Fade/slide page content in when the route changes. */
export function PageTransition({ children }) {
  const { pathname } = useLocation()
  const [phase, setPhase] = useState('enter')

  useEffect(() => {
    setPhase('enter')
    const id = requestAnimationFrame(() => setPhase('active'))
    return () => cancelAnimationFrame(id)
  }, [pathname])

  return (
    <div
      key={pathname}
      className={`page-transition ${phase === 'active' ? 'page-transition-active' : ''}`}
    >
      {children}
    </div>
  )
}
