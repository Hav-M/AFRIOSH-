import { useLocation } from 'react-router-dom'

/**
 * Remounts the page subtree on every route change (via the `key`), so the
 * per-section scroll-reveal animations replay each time you navigate — e.g.
 * through the sticky navbar.
 *
 * Intentionally applies NO opacity/transform of its own: a whole-page fade
 * would mask the staggered section reveals, and a transform would make this
 * wrapper the containing block for `position: fixed` children (breaking the
 * sticky navbar). The reveals ARE the page-entrance animation.
 */
export function PageTransition({ children }) {
  const { pathname } = useLocation()
  return <div key={pathname}>{children}</div>
}
