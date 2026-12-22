// Sign-in areas ("portals"). Each keeps its own login, so a learner, a
// trainer and an admin can be signed in in the same browser without one
// replacing another, and nobody lands in the wrong area.
export const PORTALS = ['learner', 'trainer', 'admin']

export const PORTAL_INFO = {
  learner: { label: 'Learner', home: '/my-learning', login: '/login', register: '/register' },
  trainer: { label: 'Trainer', home: '/trainer', login: '/trainer/login', register: '/register/trainer' },
  admin: { label: 'Admin', home: '/dashboard', login: '/dashboard/login', register: null },
}

const starts = (path, prefix) => path === prefix || path.startsWith(`${prefix}/`)

/** Which area a page belongs to. Everything else (the public site, learner
 *  pages, account pages) belongs to the learner area. */
export function portalForPath(path = '') {
  if (starts(path, '/dashboard')) return 'admin'
  if (starts(path, '/trainer') || starts(path, '/register/trainer')) return 'trainer'
  return 'learner'
}

/** Pages that must use their own area's login only. On the public pages
 *  (home, contact…) the most recent login is shown instead. */
const STRICT_PREFIXES = ['/dashboard', '/trainer', '/my-learning', '/account', '/login', '/register', '/forgot-password', '/reset-password']
export const isStrictPath = (path = '') => STRICT_PREFIXES.some((p) => starts(path, p))

/** Whether an account belongs in an area (matches the server's check). */
export function roleFitsPortal(role, portal) {
  if (portal === 'admin') return role === 'admin'
  if (portal === 'trainer') return role === 'trainer'
  return role === 'user' || role === 'staff'
}

export const portalForRole = (role) => (role === 'admin' ? 'admin' : role === 'trainer' ? 'trainer' : 'learner')

/** Default home for an account. */
export function getUserHomePath(user) {
  return PORTAL_INFO[portalForRole(user?.role)].home
}

/** Whether this account can open `path` (matches AdminRoute and TrainerRoute). */
export function canOpenPath(user, path) {
  if (!path) return false
  if (starts(path, '/dashboard')) return user?.role === 'admin'
  if (starts(path, '/trainer')) return user?.role === 'trainer'
  return true
}

/** Where to go after signing in: back to the page that asked for a login if
 *  this account may open it, otherwise the account's own home. */
export function getPostLoginPath(user, from) {
  return canOpenPath(user, from) ? from : getUserHomePath(user)
}

/** Public marketing home — shown after a learner signs out. */
export const PUBLIC_HOME_PATH = '/'
