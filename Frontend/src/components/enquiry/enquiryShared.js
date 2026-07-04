import { GraduationCap, Monitor, Video } from 'lucide-react'

// Shared constants/helpers for the multi-step enquiry/enrollment drawers
// (TrainingEnrollmentDrawer + ConsultingEnquiryDrawer), which previously
// duplicated all of this verbatim. (StepBar lives in StepBar.jsx.)
//
// Auth/session is no longer handled here — both drawers use the global
// AuthContext (single storage namespace) so a drawer sign-in is the same
// session as the rest of the site.

/* ─── constants ─── */
export const AUTH_STEP = { id: 0, label: 'Account' }

export const INITIAL_AUTH_FORM = {
  firstName: '', middleName: '', lastName: '', email: '', password: '', confirmPassword: '',
}

export const MODE_SELECTOR_CONFIG = {
  classroom: {
    Icon: GraduationCap,
    activeClass: 'ring-2 ring-accent shadow-[0_8px_28px_rgba(250,115,4,0.28)]',
    inactiveClass: 'ring-1 ring-white/10 hover:ring-white/30',
  },
  elearning: {
    Icon: Monitor,
    activeClass: 'ring-2 ring-emerald-400 shadow-[0_8px_28px_rgba(16,185,129,0.35)]',
    inactiveClass: 'ring-1 ring-white/10 hover:ring-white/30',
    disabledClass: 'ring-1 ring-white/5 opacity-55 grayscale cursor-not-allowed',
  },
  webinar: {
    Icon: Video,
    activeClass: 'ring-2 ring-violet-400 shadow-[0_8px_28px_rgba(139,92,246,0.35)]',
    inactiveClass: 'ring-1 ring-white/10 hover:ring-white/30',
    disabledClass: 'ring-1 ring-white/5 opacity-55 grayscale cursor-not-allowed',
  },
}

/** All training courses offer these three delivery options in the enrollment drawer. */
export const TRAINING_DELIVERY_MODES = [
  { mode: 'classroom', label: 'Classroom', duration: 'In person' },
  { mode: 'webinar', label: 'Webinar', duration: 'Live online' },
  { mode: 'elearning', label: 'E-Learning', duration: 'Self-paced' },
]

/** Public-folder assets for delivery mode cards (encodeURI for special characters). */
const publicAsset = (path) => encodeURI(path)

/** Delivery modes not yet available on the public site. */
export const COMING_SOON_DELIVERY_MODES = new Set(['elearning', 'webinar'])

export const COMING_SOON_DELIVERY_MESSAGE =
  'Coming soon — we cannot offer this delivery method yet. Please choose classroom training for now.'

export function isComingSoonDeliveryMode(mode) {
  return COMING_SOON_DELIVERY_MODES.has(mode)
}

export const DELIVERY_MODE_META = {
  classroom: {
    tagline: 'Train on-site with expert instructors',
    image: publicAsset('/Tutoring.jpg'),
  },
  webinar: {
    tagline: 'Join live sessions via Zoom',
    image: publicAsset('/Lights, Camera, Action_ How to Record a Webinar Worth Replaying.jpg'),
  },
  elearning: {
    tagline: 'Learn from anywhere, at your pace',
    image: publicAsset('/🔥 Ready to level up your career_ 🔥_Adjuster Training Institute offers fully online classes in ALL 50 states! Become a licensed claims adjuster and start a career with BIG opportunities — all from home and at your.jpg'),
  },
}

/* ─── classnames helper ─── */
export function cx(...args) { return args.filter(Boolean).join(' ') }
