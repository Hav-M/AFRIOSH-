import { Outlet } from 'react-router-dom'
import { PageTransition } from '../components/PageTransition.jsx'

export function AppLayout({ children }) {
  return (
    <main className="min-h-screen">
      <PageTransition>{children ?? <Outlet />}</PageTransition>
    </main>
  )
}
