import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { DashboardHeader } from './DashboardHeader.jsx'
import { DashboardSidebar } from './DashboardSidebar.jsx'

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-[#f4f7fc]">
      {/* Background decoration for that high-end feel */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[#fa7304]/5 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-[#060e67]/5 rounded-full blur-[120px]" />
      </div>

      <DashboardSidebar 
        open={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />

      <div 
        className={[
          'flex min-h-screen min-w-0 flex-1 flex-col transition-all duration-500 ease-in-out',
          isCollapsed ? 'lg:pl-28' : 'lg:pl-[304px]',
        ].join(' ')}
      >
        <div className="flex-1 flex flex-col py-4 lg:pr-4">
          <div className="flex-1 flex flex-col bg-white/40 backdrop-blur-md rounded-[2.5rem] border border-white/60 shadow-xl shadow-[#060e67]/5 overflow-hidden ring-1 ring-[#060e67]/5">
            <DashboardHeader onMenuClick={() => setSidebarOpen(true)} isCollapsed={isCollapsed} />
            <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 lg:p-10">
              <div className="max-w-7xl mx-auto">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-[#060e67]/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
