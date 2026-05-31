import { Navbar } from '../components/Navbar.jsx'

export function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#060E67] text-white">
      <main>{children}</main>
    </div>
  )
}