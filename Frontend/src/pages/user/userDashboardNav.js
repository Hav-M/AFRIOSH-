import {
  BookOpen, ClipboardList, LayoutDashboard, Plus, UserCog,
} from 'lucide-react'

export const USER_DASHBOARD_NAV = [
  {
    group: 'Learning',
    items: [
      { to: '/my-learning', label: 'My trainings', icon: BookOpen, end: true },
      { to: '/my-learning/enroll', label: 'Enroll in training', icon: Plus },
    ],
  },
  {
    group: 'Account',
    items: [
      { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/account/profile', label: 'Profile & security', icon: UserCog },
      { to: '/account/submissions', label: 'My submissions', icon: ClipboardList },
    ],
  },
]

export const USER_PAGE_TITLES = {
  '/my-learning': 'My trainings',
  '/my-learning/enroll': 'Enroll in training',
  '/account': 'Account overview',
  '/account/profile': 'Profile & security',
  '/account/submissions': 'My submissions',
}

export function getUserPageTitle(pathname) {
  if (USER_PAGE_TITLES[pathname]) return USER_PAGE_TITLES[pathname]
  if (pathname.startsWith('/my-learning/training/')) return 'Training details'
  return 'My dashboard'
}

export const ACCOUNT_HOME_LINKS = [
  { to: '/account/profile', label: 'Edit profile', description: 'Name, email, phone & password', icon: UserCog },
  { to: '/account/submissions', label: 'My submissions', description: 'Enrollments, enquiries & messages', icon: ClipboardList },
  { to: '/my-learning', label: 'My trainings', description: 'Continue learning & enroll', icon: BookOpen },
]
