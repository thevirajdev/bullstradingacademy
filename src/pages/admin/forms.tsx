import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit3, Trash2, Share2, FileText, BarChart2, Loader2, X, Save, GripVertical, Download } from 'lucide-react'

export function AdminForms() {
  const [forms, setForms] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newForm, setNewForm] = useState({ name: '' })

  const [editingForm, setEditingForm] = useState<any>(null)
  const [formFields, setFormFields] = useState<any[]>([])

  const [viewingResponses, setViewingResponses] = useState<any>(null)
  const [responses, setResponses] = useState<any[]>([])

  useEffect(() => {
    fetchForms()
  }, [])

  const fetchForms = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/forms', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setForms(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddForm = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...newForm,
          active: true,
          fields: "[]",
          views: 0,
          submissions: 0,
          conversion: 0
        })
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewForm({ name: '' })
        fetchForms()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleDeleteForm = async (id: string) => {
    if (!confirm('Are you sure you want to delete this form and all its responses?')) return
    try {
      const token = localStorage.getItem('adminToken')
      await fetch(`http://localhost:3000/api/forms/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      fetchForms()
    } catch (error) {
      console.error(error)
    }
  }

  const handleEditClick = (form: any) => {
    setEditingForm(form)
    try {
      setFormFields(JSON.parse(form.fields))
    } catch (e) {
      setFormFields([])
    }
  }

  const saveFormFields = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      await fetch(`http://localhost:3000/api/forms/${editingForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          name: editingForm.name,
          active: editingForm.active,
          fields: JSON.stringify(formFields)
        })
      })
      alert("Form saved successfully!")
      setEditingForm(null)
      fetchForms()
    } catch (error) {
      alert("Failed to save form")
    }
  }

  const handleViewResponses = async (form: any) => {
    setViewingResponses(form)
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch(`http://localhost:3000/api/forms/${form.id}/responses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setResponses(data)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const exportCSV = () => {
    if (!viewingResponses) return
    const fields = JSON.parse(viewingResponses.fields || "[]")
    const headers = fields.map((f: any) => f.label).join(',')
    const rows = responses.map(r => {
      try {
        const data = JSON.parse(r.data)
        return fields.map((f: any) => `"${data[f.label] || ''}"`).join(',')
      } catch (e) {
        return ""
      }
    })
    
    const csv = [headers, ...rows].join('\\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${viewingResponses.name}-responses.csv`
    a.click()
  }

  return (
    <AdminLayout>
      <div className="p-8 h-full flex flex-col space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Forms System</h1>
            <p className="text-neutral-500 font-geist">Dynamic Form Builder with conditional logic & analytics.</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20 flex items-center gap-2">
             <Plus size={14} /> Create New Form
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {isLoading ? (
             <div className="col-span-1 md:col-span-3 flex justify-center p-12"><Loader2 className="animate-spin text-red-500" /></div>
           ) : forms.map((form) => {
             const parsedFields = JSON.parse(form.fields || "[]")
             return (
             <motion.div 
               key={form.id}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className={`bg-neutral-900 border ${form.active ? 'border-neutral-800 hover:border-red-500/50' : 'border-neutral-800/50 opacity-60'} rounded-3xl p-6 shadow-xl shadow-black/50 transition-colors group relative overflow-hidden`}
             >
                <div className="absolute top-0 right-0 p-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => {
                     navigator.clipboard.writeText(`http://localhost:5173/form/${form.id}`)
                     alert("Form Link Copied!")
                   }} className="p-2 bg-black rounded-lg text-neutral-400 hover:text-white transition-colors" title="Copy Link"><Share2 size={14} /></button>
                </div>
                
                <div className="flex items-center gap-3 mb-4">
                   <div className="p-3 bg-black border border-neutral-800 rounded-xl">
                      <FileText size={20} className={form.active ? "text-red-500" : "text-neutral-600"} />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold text-white font-bebas tracking-wide uppercase">{form.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                         <div className={`size-2 rounded-full ${form.active ? 'bg-green-500' : 'bg-neutral-600'}`} />
                         <span className="text-[10px] text-neutral-500 font-disket uppercase tracking-widest">{form.active ? 'Active' : 'Disabled'}</span>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-6">
                   <div className="p-3 bg-black border border-neutral-800 rounded-xl text-center">
                      <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket mb-1">Views</div>
                      <div className="text-lg text-white font-bold font-geist">{form.views.toLocaleString()}</div>
                   </div>
                   <div className="p-3 bg-black border border-neutral-800 rounded-xl text-center">
                      <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket mb-1">Subs</div>
                      <div className="text-lg text-white font-bold font-geist">{form.submissions.toLocaleString()}</div>
                   </div>
                   <div className="p-3 bg-black border border-neutral-800 rounded-xl text-center">
                      <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest font-disket mb-1">Conv</div>
                      <div className="text-lg text-green-500 font-bold font-geist">{form.conversion}%</div>
                   </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                   <div className="text-xs text-neutral-500 font-geist">{parsedFields.length} fields configured</div>
                   <div className="flex items-center gap-2">
                      <button onClick={() => handleEditClick(form)} className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-white transition-colors" title="Edit Form Fields">
                         <Edit3 size={14} />
                      </button>
                      <button onClick={() => handleViewResponses(form)} className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-white transition-colors" title="View Responses">
                         <BarChart2 size={14} />
                      </button>
                      <button onClick={() => handleDeleteForm(form.id)} className="p-2 bg-neutral-800 hover:bg-red-500/20 rounded-lg text-neutral-400 hover:text-red-500 transition-colors" title="Delete">
                         <Trash2 size={14} />
                      </button>
                   </div>
                </div>
             </motion.div>
           )})}
        </div>
      </div>

      {/* Form Builder Modal */}
      <AnimatePresence>
        {editingForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 w-full max-w-4xl shadow-2xl relative my-8"
            >
              <button onClick={() => setEditingForm(null)} className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white bg-black rounded-lg">
                <X size={16} />
              </button>
              
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-800">
                <div>
                  <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase">Edit Form: {editingForm.name}</h2>
                  <p className="text-neutral-500 text-sm font-geist">Add, remove, and configure form fields.</p>
                </div>
                <button onClick={saveFormFields} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center gap-2 font-disket text-[10px] tracking-widest uppercase">
                  <Save size={14} /> Save Form
                </button>
              </div>

              <div className="space-y-4 mb-8">
                {formFields.map((field, idx) => (
                  <div key={idx} className="bg-black border border-neutral-800 rounded-xl p-4 flex gap-4 items-start">
                    <div className="mt-2 text-neutral-600 cursor-move">
                      <GripVertical size={20} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket mb-1">Field Label</label>
                        <input type="text" value={field.label} onChange={e => {
                          const newFields = [...formFields]
                          newFields[idx].label = e.target.value
                          setFormFields(newFields)
                        }} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-red-500 focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket mb-1">Field Type</label>
                        <select value={field.type} onChange={e => {
                          const newFields = [...formFields]
                          newFields[idx].type = e.target.value
                          setFormFields(newFields)
                        }} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-red-500 focus:outline-none">
                          <option value="text">Text (Short)</option>
                          <option value="email">Email</option>
                          <option value="tel">Phone Number</option>
                          <option value="textarea">Textarea (Long)</option>
                          <option value="select">Dropdown Select</option>
                          <option value="radio">Radio Buttons</option>
                        </select>
                      </div>
                      {(field.type === 'select' || field.type === 'radio') && (
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket mb-1">Options (Comma separated)</label>
                          <input type="text" value={field.options || ''} onChange={e => {
                            const newFields = [...formFields]
                            newFields[idx].options = e.target.value
                            setFormFields(newFields)
                          }} className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-red-500 focus:outline-none" placeholder="Opt1, Opt2, Opt3" />
                        </div>
                      )}
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 cursor-pointer mt-6">
                          <input type="checkbox" checked={field.required} onChange={e => {
                            const newFields = [...formFields]
                            newFields[idx].required = e.target.checked
                            setFormFields(newFields)
                          }} className="w-4 h-4 rounded bg-neutral-900 border-neutral-800 text-red-500 focus:ring-red-500" />
                          <span className="text-sm text-white font-geist">Required</span>
                        </label>
                        
                        <button onClick={() => {
                          const newFields = formFields.filter((_, i) => i !== idx)
                          setFormFields(newFields)
                        }} className="mt-6 p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => setFormFields([...formFields, { label: 'New Field', type: 'text', required: false }])} className="w-full py-4 border-2 border-dashed border-neutral-800 rounded-xl text-neutral-400 hover:border-red-500/50 hover:text-white transition-colors flex items-center justify-center gap-2 font-bold font-disket text-xs tracking-widest uppercase">
                <Plus size={16} /> Add Field
              </button>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Responses Modal */}
      <AnimatePresence>
        {viewingResponses && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 w-full max-w-5xl shadow-2xl relative my-8"
            >
              <button onClick={() => setViewingResponses(null)} className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white bg-black rounded-lg">
                <X size={16} />
              </button>
              
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-800">
                <div>
                  <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase">Responses: {viewingResponses.name}</h2>
                  <p className="text-neutral-500 text-sm font-geist">{responses.length} total submissions.</p>
                </div>
                <button onClick={exportCSV} className="px-6 py-2 bg-[#bf9c5c] hover:bg-[#a6864d] text-[#032110] rounded-xl font-bold flex items-center gap-2 font-disket text-[10px] tracking-widest uppercase shadow-xl shadow-[#bf9c5c]/20">
                  <Download size={14} /> Export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800">
                      <th className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket">Date</th>
                      {JSON.parse(viewingResponses.fields || "[]").map((field: any, i: number) => (
                        <th key={i} className="p-4 text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket">{field.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {responses.length === 0 ? (
                      <tr>
                        <td colSpan={100} className="p-8 text-center text-neutral-500 font-geist">No responses yet.</td>
                      </tr>
                    ) : responses.map((res: any, idx: number) => {
                      const data = JSON.parse(res.data)
                      return (
                        <tr key={idx} className="border-b border-neutral-800/50 hover:bg-neutral-800/20 transition-colors">
                          <td className="p-4 text-sm text-neutral-400 font-geist whitespace-nowrap">
                            {new Date(res.createdAt).toLocaleDateString()}
                          </td>
                          {JSON.parse(viewingResponses.fields || "[]").map((field: any, i: number) => (
                            <td key={i} className="p-4 text-sm text-white font-geist">
                              {data[field.label] || '-'}
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Create New Form</h2>
              
              <form onSubmit={handleAddForm} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Form Name</label>
                  <input required type="text" value={newForm.name} onChange={e => setNewForm({...newForm, name: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. Masterclass Registration" />
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Create Form
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
