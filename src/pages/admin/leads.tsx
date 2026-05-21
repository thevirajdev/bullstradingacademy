import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Phone, MessageSquare, Mail, Tag, Star, ChevronDown, CheckCircle, AlertCircle, Loader2, X } from 'lucide-react'

export function AdminLeads() {
  const [leads, setLeads] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', source: 'Direct' })

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/leads', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setLeads(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...newLead,
          score: Math.floor(Math.random() * 100), // Auto-scoring simulation
          tags: JSON.stringify(["New", newLead.source])
        })
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewLead({ name: '', email: '', phone: '', source: 'Direct' })
        fetchLeads()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch(`http://localhost:3000/api/leads/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        fetchLeads()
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
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Lead Management</h1>
            <p className="text-neutral-500 font-geist">CRM dashboard with auto-scoring and tagging.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2">
                <Filter size={14} /> Filters
             </button>
             <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                + Add Lead Manually
             </button>
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex-1 flex flex-col">
           {/* Toolbar */}
           <div className="p-4 border-b border-neutral-800 flex items-center gap-4 bg-black/20">
              <div className="flex items-center gap-2 px-4 py-2 bg-black border border-neutral-800 rounded-xl flex-1 max-w-md">
                 <Search size={16} className="text-neutral-500" />
                 <input 
                   type="text" 
                   placeholder="Search by name, email, or phone..." 
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className="bg-transparent border-none outline-none text-white font-geist text-sm w-full"
                 />
              </div>
           </div>

           {/* Table */}
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black/40 border-b border-neutral-800 text-[10px] uppercase font-bold font-disket text-neutral-500 tracking-widest">
                       <th className="p-4">Lead Info</th>
                       <th className="p-4 text-center">Score</th>
                       <th className="p-4">Status & Source</th>
                       <th className="p-4">Auto Tags</th>
                       <th className="p-4 text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-neutral-800/50">
                     {isLoading ? (
                       <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin text-red-500 mx-auto" /></td></tr>
                     ) : leads.map((lead) => {
                       let tagsArr = [];
                       try { tagsArr = JSON.parse(lead.tags || "[]") } catch(e){}
                       return (
                      <tr key={lead.id} className="hover:bg-neutral-800/20 transition-colors group">
                         <td className="p-4">
                            <div className="flex items-center gap-3">
                               <div className="size-10 bg-neutral-800 rounded-full flex items-center justify-center text-white font-bebas text-lg">
                                 {lead.name.charAt(0)}
                               </div>
                               <div>
                                  <div className="font-bold text-white font-geist">{lead.name}</div>
                                  <div className="text-xs text-neutral-500 font-geist">{lead.email} • {lead.phone}</div>
                               </div>
                            </div>
                         </td>
                         <td className="p-4 text-center">
                            <div className="inline-flex items-center justify-center size-10 rounded-full bg-black border border-neutral-800 shadow-inner">
                               <span className={`font-bold font-disket text-sm ${lead.score > 80 ? 'text-green-500' : lead.score > 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                                 {lead.score}
                               </span>
                            </div>
                         </td>
                         <td className="p-4">
                            <div className="flex items-center gap-2 mb-1">
                               <div className={`size-2 rounded-full ${lead.status.includes('Hot') || lead.status.includes('Ready') ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'}`} />
                               <span className="text-xs font-bold text-white font-disket uppercase tracking-wider">{lead.status}</span>
                            </div>
                            <div className="text-[10px] text-neutral-500 font-geist uppercase tracking-widest">{lead.source}</div>
                         </td>
                         <td className="p-4">
                             <div className="flex flex-wrap gap-2">
                               {tagsArr.map((tag: string) => (
                                 <span key={tag} className="px-2 py-1 bg-black border border-neutral-800 rounded text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-disket flex items-center gap-1">
                                    <Tag size={10} /> {tag}
                                 </span>
                               ))}
                            </div>
                         </td>
                         <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-green-500 transition-colors" title="Call">
                                  <Phone size={16} />
                               </button>
                               <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-green-500 transition-colors" title="WhatsApp">
                                  <MessageSquare size={16} />
                               </button>
                               <button onClick={() => handleDelete(lead.id)} className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-red-500 transition-colors" title="Delete">
                                  <AlertCircle size={16} />
                               </button>
                            </div>
                         </td>
                      </tr>
                    )})}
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
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Add New Lead</h2>
              
              <form onSubmit={handleAddLead} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Full Name</label>
                  <input required type="text" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none transition-colors" placeholder="e.g. John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Email</label>
                  <input required type="email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none transition-colors" placeholder="e.g. john@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Phone</label>
                  <input required type="text" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none transition-colors" placeholder="e.g. +91 9876543210" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Source</label>
                  <select value={newLead.source} onChange={e => setNewLead({...newLead, source: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none transition-colors appearance-none">
                    <option>Direct</option>
                    <option>Instagram Ads</option>
                    <option>Organic Search</option>
                    <option>Referral</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Save Lead
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
