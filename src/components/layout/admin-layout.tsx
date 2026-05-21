import { ReactNode, useEffect, useState } from 'react'
import { AdminSidebar } from "@/components/ui/sidebar-component"
import { motion } from "framer-motion"
import { useLocation, Navigate, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'

interface AdminLayoutProps {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      setIsAuthenticated(false)
      return
    }
    
    // Quick token verify (could just rely on interceptor)
    setIsAuthenticated(true)

    // Intercept fetch to add auth headers and handle 401
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      let [resource, config] = args
      if (typeof resource === 'string' && resource.includes('/api/')) {
        config = config || {}
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      }
      const response = await originalFetch(resource, config)
      if (response.status === 401) {
        localStorage.removeItem('adminToken')
        window.location.href = '/admin/login'
      }
      return response
    }

    return () => {
      window.fetch = originalFetch
    }
  }, [])

  if (isAuthenticated === false) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (isAuthenticated === null) {
    return <div className="min-h-screen bg-black flex items-center justify-center"><div className="text-white font-disket animate-pulse">VERIFYING ADMIN...</div></div>
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/admin/login')
  }

  // Determine page title based on path
  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/admin') return 'Dashboard Overview'
    if (path === '/admin/homepage') return 'Homepage Management'
    if (path === '/admin/events') return 'Events Management'
    if (path === '/admin/about') return 'About Me Management'
    if (path === '/admin/blog') return 'Blog Management'
    if (path === '/admin/contact') return 'Contact Inquiries'
    if (path === '/admin/navbar') return 'Navbar Configuration'
    if (path === '/admin/footer') return 'Footer Configuration'
    return 'Admin Panel'
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-white font-geist overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-8 bg-black/50 backdrop-blur-md shrink-0">
          <h2 className="font-bebas text-2xl tracking-tight uppercase">{getPageTitle()}</h2>
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 bg-red-600/10 border border-red-600/20 rounded-full">
                <span className="text-red-500 text-xs font-medium uppercase tracking-wider">Live System</span>
             </div>
             <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-white transition-colors border border-neutral-800 rounded-full hover:bg-neutral-900">
               <LogOut size={14} /> Logout
             </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </main>
    </div>
  )
}
