import { GraduationCap, Monitor, Video } from 'lucide-react'

export const DELIVERY_META = {
  classroom: {
    label: 'Manual / Classroom',
    short: 'Classroom',
    icon: GraduationCap,
    badgeClass: 'bg-[#1a56db]/10 text-[#1a56db]',
    accent: '#1a56db',
  },
  elearning: {
    label: 'E-Learning',
    short: 'E-Learning',
    icon: Monitor,
    badgeClass: 'bg-emerald-500/10 text-emerald-700',
    accent: '#059669',
  },
  webinar: {
    label: 'Webinar',
    short: 'Webinar',
    icon: Video,
    badgeClass: 'bg-violet-500/10 text-violet-700',
    accent: '#7c3aed',
  },
}

export const STATUS_META = {
  pending: { label: 'Awaiting payment review', className: 'bg-amber-100 text-amber-800' },
  payment_verified: { label: 'Access unlocked', className: 'bg-emerald-100 text-emerald-800' },
  approved: { label: 'Approved', className: 'bg-emerald-100 text-emerald-800' },
  rejected: { label: 'Rejected', className: 'bg-rose-100 text-rose-800' },
  cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-600' },
}
