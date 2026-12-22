/** Default post-login / post-auth home for each role. */
export function getUserHomePath(user) {
  if (user?.role === 'admin' || user?.role === 'staff') return '/dashboard'
  if (user?.role === 'trainer') return '/trainer'
  return '/my-learning'
}

/** Whether this account can open `path` (matches AdminRoute and TrainerRoute). */
export function canOpenPath(user, path) {
  if (!path) return false
  if (path === '/dashboard' || path.startsWith('/dashboard/')) return user?.role === 'admin'
  if (path === '/trainer' || path.startsWith('/trainer/')) return user?.role === 'trainer'
  return true
}

/** Where to go after signing in: back to the page that asked for a login if
 *  this account may open it, otherwise the account's own home. */
export function getPostLoginPath(user, from) {
  return canOpenPath(user, from) ? from : getUserHomePath(user)
}

/** Public marketing home — shown after sign-out. */
export const PUBLIC_HOME_PATH = '/'
