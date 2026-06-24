import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Reset scroll position whenever the route pathname changes. */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0

    // Admin / learner layouts scroll inside overflow-y-auto <main> panels.
    document.querySelectorAll('main.overflow-y-auto').forEach((el) => {
      el.scrollTop = 0
    })
  }, [pathname])

  return null
}
