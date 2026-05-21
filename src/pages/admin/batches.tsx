import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Users, BookOpen, Calendar, Clock, Edit3, Trash2, PauseCircle, Archive, Plus, Loader2, X } from 'lucide-react'

export function AdminBatches() {
  const [batches, setBatches] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newBatch, setNewBatch] = useState({ name: '', program: '', mentor: '', startDate: '', endDate: '' })

  useEffect(() => {
    fetchBatches()
  }, [])

  const fetchBatches = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/batches', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setBatches(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...newBatch,
          maxCapacity: 50,
          status: "Upcoming",
          days: "Mon, Wed, Fri"
        })
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewBatch({ name: '', program: '', mentor: '', startDate: '', endDate: '' })
        fetchBatches()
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
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Batch Management</h1>
            <p className="text-neutral-500 font-geist">Organize students, assign mentors, and track batch progress.</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20 flex items-center gap-2">
             <Plus size={14} /> Create New Batch
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {isLoading ? (
             <div className="col-span-1 lg:col-span-2 flex justify-center p-12"><Loader2 className="animate-spin text-red-500" /></div>
           ) : batches.map((batch) => (
             <motion.div 
               key={batch.id}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl shadow-black/50"
             >
                <div className="flex justify-between items-start mb-6">
                   <div>
                      <div className="flex items-center gap-2 mb-2">
                         <span className={`px-2 py-1 rounded text-[10px] font-bold font-disket uppercase tracking-widest ${batch.status === 'Active' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>
                            {batch.status}
                         </span>
                         <span className="text-[10px] text-neutral-500 font-disket uppercase tracking-widest bg-black px-2 py-1 rounded border border-neutral-800">{batch.program}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-white font-bebas tracking-wide uppercase">{batch.name}</h3>
                   </div>
                   <div className="flex items-center gap-2">
                      <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"><Edit3 size={16} /></button>
                      <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"><PauseCircle size={16} /></button>
                      <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="flex items-center gap-3 p-3 bg-black border border-neutral-800 rounded-xl">
                      <div className="p-2 bg-neutral-900 rounded-lg"><Users size={16} className="text-blue-500" /></div>
                      <div>
                         <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket">Capacity</div>
                         <div className="text-sm font-bold text-white font-geist">{batch.capacity.current} / {batch.capacity.max} Students</div>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 p-3 bg-black border border-neutral-800 rounded-xl">
                      <div className="p-2 bg-neutral-900 rounded-lg"><BookOpen size={16} className="text-purple-500" /></div>
                      <div>
                         <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket">Mentor</div>
                         <div className="text-sm font-bold text-white font-geist">{batch.mentor}</div>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 p-3 bg-black border border-neutral-800 rounded-xl">
                      <div className="p-2 bg-neutral-900 rounded-lg"><Calendar size={16} className="text-green-500" /></div>
                      <div>
                         <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket">Timeline</div>
                         <div className="text-xs font-bold text-white font-geist">{batch.startDate} to {batch.endDate}</div>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 p-3 bg-black border border-neutral-800 rounded-xl">
                      <div className="p-2 bg-neutral-900 rounded-lg"><Clock size={16} className="text-yellow-500" /></div>
                      <div>
                         <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket">Schedule</div>
                         <div className="text-xs font-bold text-white font-geist">{batch.days}</div>
                      </div>
                   </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-neutral-800">
                   <button className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-bold font-geist text-sm transition-colors text-center">
                      Manage Students
                   </button>
                   <button className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-bold font-geist text-sm transition-colors text-center">
                      View Analytics
                   </button>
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
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Create New Batch</h2>
              
              <form onSubmit={handleAddBatch} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Batch Name</label>
                  <input required type="text" value={newBatch.name} onChange={e => setNewBatch({...newBatch, name: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Alpha Trading Q4" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Program</label>
                  <input required type="text" value={newBatch.program} onChange={e => setNewBatch({...newBatch, program: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Masterclass Pro" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Mentor Name</label>
                  <input required type="text" value={newBatch.mentor} onChange={e => setNewBatch({...newBatch, mentor: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Rahul S." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Start Date</label>
                    <input required type="date" value={newBatch.startDate} onChange={e => setNewBatch({...newBatch, startDate: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">End Date</label>
                    <input required type="date" value={newBatch.endDate} onChange={e => setNewBatch({...newBatch, endDate: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" />
                  </div>
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Save Batch
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
