import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { 
  Users, UserPlus, GraduationCap, DollarSign, 
  CreditCard, Calendar, Activity, TrendingUp,
  Clock, CheckCircle, AlertCircle, MessageSquare
} from "lucide-react"

export function AdminDashboard() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  
  const [dashboardStats, setDashboardStats] = useState({
    totalLeads: 0,
    todayLeads: 0,
    activeStudents: 0,
    upcomingClasses: 0,
    revenue: 0,
    formsCount: 0
  })
  const [recentActivities, setRecentActivities] = useState<any[]>([])

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setDashboardStats(data)
        if (data.recentActivities) {
          setRecentActivities(data.recentActivities)
        }
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats', error)
    }
  }

  const stats = [
    { label: "Total Leads", value: dashboardStats.totalLeads.toString(), change: "+14%", icon: <Users size={20} /> },
    { label: "Today Leads", value: dashboardStats.todayLeads.toString(), change: "+5%", icon: <UserPlus size={20} /> },
    { label: "Active Students", value: dashboardStats.activeStudents.toString(), change: "+2%", icon: <GraduationCap size={20} /> },
    { label: "Revenue", value: `₹${dashboardStats.revenue.toLocaleString()}`, change: "+8%", icon: <DollarSign size={20} /> },
    { label: "Pending Payments", value: "₹0", change: "-2%", icon: <Clock size={20} /> },
    { label: "Active Forms", value: dashboardStats.formsCount.toString(), change: "+1%", icon: <CreditCard size={20} /> },
    { label: "Upcoming Classes", value: dashboardStats.upcomingClasses.toString(), change: "0%", icon: <Calendar size={20} /> },
    { label: "Attendance Avg", value: "88%", change: "+4%", icon: <Activity size={20} /> },
    { label: "Conversion Rate", value: "12.4%", change: "+1.2%", icon: <TrendingUp size={20} /> },
  ]

  const getIcon = (type: string) => {
    switch (type) {
      case 'UserPlus': return <UserPlus size={16} className="text-blue-500" />
      case 'GraduationCap': return <GraduationCap size={16} className="text-purple-500" />
      case 'Calendar': return <Calendar size={16} className="text-red-500" />
      default: return <Activity size={16} className="text-green-500" />
    }
  }

  const formatTimeAgo = (dateStr: string) => {
    const ms = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(ms / 60000)
    if (mins < 60) return `${mins} mins ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} hours ago`
    return `${Math.floor(hours / 24)} days ago`
  }
  
  return (
    <AdminLayout>
      <div className="p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto space-y-8"
        >
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Overview</h1>
            <p className="text-neutral-500 font-geist">Bulls Trading Academy CRM & LMS Command Center</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl shadow-xl shadow-black/50 hover:border-red-500/30 transition-colors group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-neutral-800 rounded-lg text-neutral-400 group-hover:text-red-500 group-hover:bg-red-500/10 transition-colors">
                    {stat.icon}
                  </div>
                  <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-green-500' : stat.change.startsWith('-') ? 'text-red-500' : 'text-neutral-500'}`}>
                    {stat.change}
                  </span>
                </div>
                <div>
                  <h3 className="text-3xl font-bold font-bebas tracking-tight text-white mb-1">{stat.value}</h3>
                  <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest font-disket">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Real Time Activity Panel */}
            <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bebas tracking-tight uppercase text-white flex items-center gap-2">
                    <div className="size-2 bg-red-500 rounded-full animate-pulse" />
                    Real-Time Activity
                  </h3>
                  <p className="text-xs text-neutral-500 font-geist">Live stream of platform events</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {recentActivities.length === 0 && <p className="text-neutral-500 text-sm">No recent activity.</p>}
                {recentActivities.map((activity, idx) => (
                  <motion.div 
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-black/40 border border-neutral-800/50 hover:bg-neutral-800/50 transition-colors"
                  >
                    <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 shrink-0">
                      {getIcon(activity.iconType)}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm text-white font-geist">{activity.message}</p>
                      <p className="text-xs text-neutral-500 mt-1">{formatTimeAgo(activity.time)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Quick Actions & Readiness */}
            <div className="space-y-6">
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-bebas tracking-tight uppercase text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                   <button className="w-full flex items-center justify-between p-4 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all group">
                      <div className="flex items-center gap-3">
                         <UserPlus size={16} className="text-neutral-400 group-hover:text-white transition-colors" />
                         <span className="text-sm font-bold font-disket uppercase tracking-widest text-neutral-300 group-hover:text-white">Add New Lead</span>
                      </div>
                      <Plus size={16} className="text-neutral-500" />
                   </button>
                   <button className="w-full flex items-center justify-between p-4 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all group">
                      <div className="flex items-center gap-3">
                         <Calendar size={16} className="text-neutral-400 group-hover:text-white transition-colors" />
                         <span className="text-sm font-bold font-disket uppercase tracking-widest text-neutral-300 group-hover:text-white">Schedule Class</span>
                      </div>
                      <Plus size={16} className="text-neutral-500" />
                   </button>
                   <button className="w-full flex items-center justify-between p-4 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all group">
                      <div className="flex items-center gap-3">
                         <MessageSquare size={16} className="text-neutral-400 group-hover:text-white transition-colors" />
                         <span className="text-sm font-bold font-disket uppercase tracking-widest text-neutral-300 group-hover:text-white">Send Broadcast</span>
                      </div>
                      <Plus size={16} className="text-neutral-500" />
                   </button>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-600/20 to-neutral-900 border border-red-500/20 rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Activity size={100} />
                </div>
                <h3 className="text-lg font-bebas tracking-tight uppercase text-white mb-2 relative z-10">System Status</h3>
                <p className="text-xs text-neutral-400 mb-4 relative z-10">All CRM and LMS modules are operational and syncing.</p>
                <div className="flex items-center gap-2 relative z-10">
                   <div className="size-2 bg-green-500 rounded-full animate-pulse" />
                   <span className="text-xs font-bold font-disket text-green-500 tracking-widest uppercase">100% Operational</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  )
}

function Plus({ size, className }: { size: number, className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 5v14M5 12h14"/>
    </svg>
  )
}
