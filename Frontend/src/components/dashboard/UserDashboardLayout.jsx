import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { UserDashboardHeader } from './UserDashboardHeader.jsx'
import { UserDashboardSidebar } from './UserDashboardSidebar.jsx'
import { PageTransition } from '../PageTransition.jsx'

export function UserDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  const sidebarWidth = isCollapsed ? 'lg:pl-20' : 'lg:pl-72'

  return (
    <div className="flex min-h-screen bg-surface">
      <UserDashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((c) => !c)}
      />

      <div className={`flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-300 ${sidebarWidth}`}>
        <UserDashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>

      {sidebarOpen && (
        <button type="button" aria-label="Close menu"
          className="fixed inset-0 z-30 bg-navy/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  )
}
