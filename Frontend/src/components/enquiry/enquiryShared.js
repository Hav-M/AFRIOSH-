import { GraduationCap, Monitor, Video } from 'lucide-react'

// Shared constants/helpers for the multi-step enquiry/enrollment drawers
// (TrainingEnrollmentDrawer + ConsultingEnquiryDrawer), which previously
// duplicated all of this verbatim. (StepBar lives in StepBar.jsx.)

/* ─── localStorage auth helpers (shared key across both drawers) ─── */
export const AUTH_STORAGE_KEY = 'afriosh_auth'
export function saveAuth(user, token) {
  try { localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, token })) } catch { /* ignore */ }
}
export function loadAuth() {
  try { return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null') } catch { return null }
}
export function clearAuth() {
  try { localStorage.removeItem(AUTH_STORAGE_KEY) } catch { /* ignore */ }
}

/* ─── constants ─── */
export const AUTH_STEP = { id: 0, label: 'Account' }

export const INITIAL_AUTH_FORM = {
  firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
}

export const MODE_SELECTOR_CONFIG = {
  classroom: {
    Icon: GraduationCap,
    activeClass: 'border-royal bg-royal/10 text-royal shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-navy/55 hover:border-royal/30 hover:text-navy',
  },
  elearning: {
    Icon: Monitor,
    activeClass: 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-navy/55 hover:border-emerald-300 hover:text-navy',
  },
  webinar: {
    Icon: Video,
    activeClass: 'border-violet-500 bg-violet-50 text-violet-700 shadow-sm',
    inactiveClass: 'border-[#e4eaf5] bg-white text-navy/55 hover:border-violet-300 hover:text-navy',
  },
}

/* ─── classnames helper ─── */
export function cx(...args) { return args.filter(Boolean).join(' ') }
