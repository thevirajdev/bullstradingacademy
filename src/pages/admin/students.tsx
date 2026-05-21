import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Search, Plus, Filter, Mail, Phone, MoreVertical, X, Loader2, Trash2 } from 'lucide-react'

export function AdminStudents() {
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: '', email: '', phone: '', program: '', batchId: 'cm02abcd1234' })

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/students', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setStudents(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newStudent)
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewStudent({ name: '', email: '', phone: '', program: '', batchId: 'cm02abcd1234' })
        fetchStudents()
      }
    } catch (error) {
      console.error(error)
    }
  }
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch(`http://localhost:3000/api/students/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchStudents()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <AdminLayout>
      <div className="p-8 h-full flex flex-col space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Student Management</h1>
            <p className="text-neutral-500 font-geist">Manage enrollments, track progress, and communicate.</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20 flex items-center gap-2">
             <Plus size={14} /> Add Student
          </button>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex-1 flex flex-col">
           <div className="p-4 border-b border-neutral-800 flex items-center justify-between gap-4 bg-black/20">
              <div className="flex items-center gap-4 flex-1">
                 <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search students..." 
                      className="w-full bg-black border border-neutral-800 rounded-xl pl-12 pr-4 py-3 text-white text-sm font-geist focus:outline-none focus:border-red-500 transition-colors"
                    />
                 </div>
              </div>
           </div>

           <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="w-full text-left">
                 <thead className="bg-black/50 sticky top-0 z-10 backdrop-blur-md">
                    <tr>
                       <th className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket">Student</th>
                       <th className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket">Program</th>
                       <th className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket">Batch</th>
                       <th className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-neutral-800/50">
                    {isLoading ? (
                      <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="animate-spin text-red-500 mx-auto" /></td></tr>
                    ) : students.map((student) => (
                      <tr key={student.id} className="hover:bg-neutral-800/20 transition-colors group">
                         <td className="p-4">
                            <div className="flex items-center gap-3">
                               <div className="size-10 bg-neutral-800 rounded-full flex items-center justify-center text-white font-bebas text-lg">
                                 {student.name.charAt(0)}
                               </div>
                               <div>
                                  <div className="font-bold text-white font-geist">{student.name}</div>
                                  <div className="text-xs text-neutral-500 font-geist">{student.email} • {student.phone}</div>
                               </div>
                            </div>
                         </td>
                         <td className="p-4">
                            <div className="font-bold text-white font-geist">{student.program}</div>
                         </td>
                         <td className="p-4">
                            <div className="text-[10px] text-neutral-500 font-disket uppercase tracking-widest">{student.batch?.name || student.batchId}</div>
                         </td>
                         <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-green-500 transition-colors" title="WhatsApp">
                                  <Phone size={16} />
                               </button>
                               <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-blue-500 transition-colors" title="Email">
                                  <Mail size={16} />
                               </button>
                               <button onClick={() => handleDelete(student.id)} className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-red-500 transition-colors" title="Delete">
                                  <Trash2 size={16} />
                               </button>
                            </div>
                         </td>
                      </tr>
                    ))}
                 </tbody>
              </table>
           </div>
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
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Enroll Student</h2>
              
              <form onSubmit={handleAddStudent} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Full Name</label>
                  <input required type="text" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Email</label>
                  <input required type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. john@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Phone</label>
                  <input required type="text" value={newStudent.phone} onChange={e => setNewStudent({...newStudent, phone: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. 9876543210" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Program</label>
                  <input required type="text" value={newStudent.program} onChange={e => setNewStudent({...newStudent, program: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Masterclass Pro" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Batch ID</label>
                  <input required type="text" value={newStudent.batchId} onChange={e => setNewStudent({...newStudent, batchId: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="Batch ID" />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Enroll Student
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
