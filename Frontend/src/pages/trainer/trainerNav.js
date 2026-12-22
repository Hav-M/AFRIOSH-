import { LayoutDashboard, UserCog } from 'lucide-react'

// Menu for the trainer area. More items are added as stages are built.
export const TRAINER_NAV = [
  {
    group: 'Trainer',
    items: [
      { to: '/trainer', label: 'Overview', icon: LayoutDashboard, end: true },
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
  '/trainer/profile': 'Profile & security',
}

export function getTrainerPageTitle(pathname) {
  return TITLES[pathname] || 'Trainer area'
}
