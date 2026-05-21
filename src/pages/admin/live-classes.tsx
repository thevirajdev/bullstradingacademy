import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Video, Calendar, Clock, Bell, Plus, ExternalLink, PlayCircle, Users, Loader2, X, Trash2 } from 'lucide-react'

export function AdminLiveClasses() {
  const [classes, setClasses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newClass, setNewClass] = useState({ title: '', date: '', time: '', duration: '1 Hour', batchId: 'cm02abcd1234', link: '', platform: 'Google Meet' })

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/classes', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setClasses(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...newClass
        })
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewClass({ title: '', date: '', time: '', duration: '1 Hour', batchId: 'cm02abcd1234', link: '', platform: 'Google Meet' })
        fetchClasses()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this class?')) return
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch(`http://localhost:3000/api/classes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchClasses()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <AdminLayout>
      <div className="p-8 h-full flex flex-col space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Live Classes</h1>
            <p className="text-neutral-500 font-geist">Schedule, manage, and launch live sessions.</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20 flex items-center gap-2">
             <Plus size={14} /> Schedule New Class
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {isLoading ? (
             <div className="col-span-1 lg:col-span-2 flex justify-center p-12"><Loader2 className="animate-spin text-red-500" /></div>
           ) : classes.map((cls) => (
             <motion.div 
               key={cls.id}
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl flex flex-col lg:flex-row items-center gap-6 group hover:border-blue-500/30 transition-colors"
             >
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                   <div className="flex items-center gap-3">
                      <div className="size-12 bg-neutral-800 rounded-2xl flex items-center justify-center text-red-500">
                         <Video size={20} />
                      </div>
                      <div>
                         <h3 className="font-bold text-white font-geist text-lg leading-none">{cls.title}</h3>
                         <p className="text-xs text-neutral-500 mt-1 font-disket uppercase tracking-widest">{cls.batch?.name || cls.batchId}</p>
                      </div>
                   </div>
                   
                   <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-400 font-geist">
                      <div className="flex items-center gap-1.5"><Calendar size={14} className="text-neutral-500" /> {cls.date}</div>
                      <div className="flex items-center gap-1.5"><Clock size={14} className="text-neutral-500" /> {cls.time} ({cls.duration})</div>
                      <div className="flex items-center gap-1.5"><Video size={14} className="text-blue-500" /> {cls.platform}</div>
                   </div>
                </div>

                <div className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-neutral-800 w-full lg:w-auto">
                   <div className="flex-1 lg:flex-none pr-4 border-r border-neutral-800">
                      <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket mb-1">Auto Reminders</div>
                      <div className="flex items-center gap-2">
                         <Bell size={12} className="text-yellow-500" />
                         <span className="text-xs text-white font-geist">24h, 1h, 15m</span>
                      </div>
                   </div>
                   <div className="flex flex-col gap-2">
                      <a href={`https://${cls.link}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 border border-blue-500/20 rounded-lg text-xs font-bold font-disket uppercase tracking-widest transition-colors flex items-center gap-2 justify-center">
                         <ExternalLink size={12} /> Join Meet
                      </a>
                      <button onClick={() => handleDelete(cls.id)} className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-500/20 rounded-lg text-xs font-bold font-disket uppercase tracking-widest transition-colors flex items-center gap-2 justify-center">
                         <Trash2 size={12} /> Delete
                      </button>
                   </div>
                </div>
             </motion.div>
           ))}
        </div>
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
            >
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white bg-black rounded-lg">
                <X size={16} />
              </button>
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Schedule Class</h2>
              
              <form onSubmit={handleAddClass} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Class Title</label>
                  <input required type="text" value={newClass.title} onChange={e => setNewClass({...newClass, title: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Market Structure" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Batch ID</label>
                  <input required type="text" value={newClass.batchId} onChange={e => setNewClass({...newClass, batchId: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Date</label>
                    <input required type="date" value={newClass.date} onChange={e => setNewClass({...newClass, date: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Time</label>
                    <input required type="time" value={newClass.time} onChange={e => setNewClass({...newClass, time: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Meeting Link</label>
                  <input type="text" value={newClass.link} onChange={e => setNewClass({...newClass, link: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="meet.google.com/..." />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Schedule Class
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
