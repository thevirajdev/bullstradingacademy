import { AdminLayout } from '@/components/layout/admin-layout'
import { motion } from 'framer-motion'

export function AdminNotifications() {
  return (
    <AdminLayout>
      <div className="p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase mb-4">notifications Management</h1>
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 flex items-center justify-center min-h-[400px]">
             <p className="text-neutral-500 font-disket uppercase tracking-widest">Module under construction (Phase 2)</p>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  )
}
