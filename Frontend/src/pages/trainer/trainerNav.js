import { ClipboardList, LayoutDashboard, Plus, UserCog } from 'lucide-react'

// Menu for the trainer area. "New training" and "My trainings" only work for
// approved trainers (others are sent back to the overview).
export const TRAINER_NAV = [
  {
    group: 'Trainer',
    items: [
      { to: '/trainer', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/trainer/new', label: 'New training', icon: Plus },
      { to: '/trainer/trainings', label: 'My trainings', icon: ClipboardList },
    ],
  },
  {
    group: 'Account',
    items: [
      { to: '/trainer/profile', label: 'Profile & security', icon: UserCog },
    ],
  },
]

const TITLES = {
  '/trainer': 'Trainer overview',
  '/trainer/new': 'New training',
  '/trainer/trainings': 'My trainings',
  '/trainer/profile': 'Profile & security',
}

export function getTrainerPageTitle(pathname) {
  if (TITLES[pathname]) return TITLES[pathname]
  if (pathname.startsWith('/trainer/trainings/')) return 'Training details'
  return 'Trainer area'
}
