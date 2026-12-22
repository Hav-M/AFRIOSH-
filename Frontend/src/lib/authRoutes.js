/** Default post-login / post-auth home for each role. */
export function getUserHomePath(user) {
  if (user?.role === 'admin' || user?.role === 'staff') return '/dashboard'
  if (user?.role === 'trainer') return '/trainer'
  return '/my-learning'
}

/** Public marketing home — shown after sign-out. */
export const PUBLIC_HOME_PATH = '/'
