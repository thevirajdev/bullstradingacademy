import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Plus, 
  Trash2, 
  Save, 
  X,
  Link as LinkIcon,
  Type,
  Layout,
  Info,
  Layers,
  ChevronRight,
  Globe,
  Settings2
} from 'lucide-react'

export function AdminFooter() {
  const [description, setDescription] = useState(
    "Empowering traders with world-class education, live mentorship, and an elite community to master the financial markets."
  )

  const [footerColumns, setFooterColumns] = useState([
    {
      id: '1',
      title: "Academy",
      links: [
        { id: 1, title: "About Us", url: "/about" },
        { id: 2, title: "Our Mentors", url: "/about#mentors" },
        { id: 3, title: "Student Success", url: "/#testimonials" },
        { id: 4, title: "Trading Blog", url: "/blog" },
      ],
    },
    {
      id: '2',
      title: "Learning",
      links: [
        { id: 5, title: "Basic Trading Course", url: "/#pricing" },
        { id: 6, title: "BTC Pro Course", url: "/#pricing" },
        { id: 7, title: "Advanced Mentorship", url: "/#pricing" },
        { id: 8, title: "Free Trading Resources", url: "/blog" },
      ],
    },
    {
      id: '3',
      title: "Legal",
      links: [
        { id: 9, title: "Terms of Service", url: "/terms" },
        { id: 10, title: "Privacy Policy", url: "/privacy" },
        { id: 11, title: "Refund Policy", url: "/refund" },
        { id: 12, title: "Disclaimer", url: "/disclaimer" },
      ],
    },
  ])

  const [gridText, setGridText] = useState("BULLS TRADING ACADEMY")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/footer')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.description) {
          setDescription(data.description)
          setFooterColumns(data.footerColumns || [])
          setGridText(data.gridText || "BULLS TRADING ACADEMY")
        }
      })
      .catch(console.error)
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await fetch('http://localhost:3000/api/settings/footer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, footerColumns, gridText })
      })
      alert("Footer settings saved!")
    } catch (error) {
      alert("Failed to save footer settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddColumn = () => {
    setFooterColumns([...footerColumns, { id: Date.now().toString(), title: "New Column", links: [] }])
  }

  const handleRemoveColumn = (id: string) => {
    setFooterColumns(footerColumns.filter(col => col.id !== id))
  }

  const handleAddLink = (colId: string) => {
    setFooterColumns(footerColumns.map(col => {
      if (col.id === colId) {
        return {
          ...col,
          links: [...col.links, { id: Date.now(), title: "New Link", url: "/" }]
        }
      }
      return col
    }))
  }

  const handleRemoveLink = (colId: string, linkId: number) => {
    setFooterColumns(footerColumns.map(col => {
      if (col.id === colId) {
        return {
          ...col,
          links: col.links.filter(l => l.id !== linkId)
        }
      }
      return col
    }))
  }

  const handleUpdateLink = (colId: string, linkId: number, field: 'title' | 'url', value: string) => {
    setFooterColumns(footerColumns.map(col => {
      if (col.id === colId) {
        return {
          ...col,
          links: col.links.map(l => l.id === linkId ? { ...l, [field]: value } : l)
        }
      }
      return col
    }))
  }

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Footer Manager</h1>
            <p className="text-neutral-500 font-geist">Configure global footer links, company description, and legal information.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 text-white rounded-2xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2 shadow-2xl shadow-red-600/30"
          >
            {isSaving ? <span className="animate-pulse">SAVING...</span> : <><Save size={16} /> SAVE FOOTER CONFIG</>}
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
           {/* General Settings */}
           <div className="xl:col-span-4 space-y-8">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-6">
                 <div className="flex items-center gap-4 text-blue-500">
                    <div className="size-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                      <Info size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">General Info</h2>
                      <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Brand & Vision</p>
                    </div>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Footer Description</label>
                       <textarea 
                         value={description}
                         onChange={(e) => setDescription(e.target.value)}
                         rows={4}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs resize-none focus:border-blue-500/50 outline-none transition-colors"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Flicker Grid Text</label>
                       <input 
                         type="text" 
                         value={gridText}
                         onChange={(e) => setGridText(e.target.value)}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs focus:border-blue-500/50 outline-none"
                       />
                    </div>
                 </div>
              </section>

              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-6">
                 <div className="flex items-center gap-4 text-orange-500">
                    <div className="size-12 bg-orange-500/10 rounded-2xl flex items-center justify-center">
                      <Settings2 size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Appearance</h2>
                      <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Global Styles</p>
                    </div>
                 </div>
                 <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-2xl">
                    <p className="text-[11px] text-yellow-500/70 font-geist leading-relaxed">
                      Color schemes and grid animations are currently managed via the design system. Changes here affect content only.
                    </p>
                 </div>
              </section>
           </div>

           {/* Link Columns Management */}
           <div className="xl:col-span-8">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-8 h-full">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-blue-500">
                       <div className="size-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                          <Layers size={24} />
                       </div>
                       <div>
                          <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Link Columns</h2>
                          <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Manage footer navigation</p>
                       </div>
                    </div>
                    <button 
                      onClick={handleAddColumn}
                      className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2"
                    >
                       <Plus size={14} /> Add Column
                    </button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {footerColumns.map((column) => (
                      <div key={column.id} className="p-6 bg-black/40 border border-neutral-800 rounded-3xl space-y-6 flex flex-col group hover:border-blue-500/20 transition-all">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                              <Layout size={18} className="text-blue-500" />
                              <input 
                                value={column.title}
                                onChange={(e) => setFooterColumns(footerColumns.map(c => c.id === column.id ? {...c, title: e.target.value} : c))}
                                className="bg-transparent border-b border-transparent hover:border-neutral-800 focus:border-blue-500/50 outline-none text-white font-bebas text-xl tracking-tight uppercase"
                              />
                           </div>
                           <button 
                             onClick={() => handleRemoveColumn(column.id)}
                             className="p-2 text-neutral-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                           >
                              <Trash2 size={16} />
                           </button>
                        </div>

                        <div className="space-y-3 flex-1">
                           {column.links.map((link) => (
                             <div key={link.id} className="flex flex-col gap-2 p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl">
                                <div className="flex items-center gap-2">
                                   <Type size={12} className="text-neutral-600" />
                                   <input 
                                     value={link.title}
                                     onChange={(e) => handleUpdateLink(column.id, link.id, 'title', e.target.value)}
                                     className="bg-transparent outline-none text-white text-[11px] font-geist flex-1"
                                     placeholder="Link Title"
                                   />
                                </div>
                                <div className="flex items-center gap-2">
                                   <LinkIcon size={12} className="text-neutral-600" />
                                   <input 
                                     value={link.url}
                                     onChange={(e) => handleUpdateLink(column.id, link.id, 'url', e.target.value)}
                                     className="bg-transparent outline-none text-neutral-400 text-[10px] font-geist flex-1"
                                     placeholder="/url"
                                   />
                                   <button 
                                     onClick={() => handleRemoveLink(column.id, link.id)}
                                     className="p-1 text-neutral-700 hover:text-red-500 transition-colors"
                                   >
                                      <X size={12} />
                                   </button>
                                </div>
                             </div>
                           ))}
                        </div>

                        <button 
                          onClick={() => handleAddLink(column.id)}
                          className="w-full py-2 border border-dashed border-neutral-800 hover:border-blue-500/30 hover:bg-blue-500/5 rounded-xl text-neutral-500 hover:text-blue-500 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                        >
                           <Plus size={12} /> Add Link
                        </button>
                      </div>
                    ))}
                 </div>
              </section>
           </div>
        </div>
      </div>
    </AdminLayout>
  )
}
