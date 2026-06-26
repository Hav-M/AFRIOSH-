import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Jump to the top whenever the route pathname changes.
 *
 * The reset must be an INSTANT jump, not a smooth scroll. The app sets
 * `html { scroll-behavior: smooth }` globally (nice for in-page anchor links),
 * which would otherwise make this reset glide from the scrolled-down position
 * up to the top — sweeping through every section and triggering all their
 * scroll-reveal animations mid-scroll, so they're already "spent" on arrival.
 * We temporarily force `scroll-behavior: auto` for the jump, then restore it.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    const html = document.documentElement
    const previous = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'

    window.scrollTo(0, 0)
    html.scrollTop = 0
    document.body.scrollTop = 0

    // Admin / learner layouts scroll inside overflow-y-auto <main> panels.
    document.querySelectorAll('main.overflow-y-auto').forEach((el) => {
      el.scrollTop = 0
    })

    // Restore smooth behavior (used by anchor links) once the jump has landed.
    requestAnimationFrame(() => {
      html.style.scrollBehavior = previous
    })
  }, [pathname])

  return null
}
