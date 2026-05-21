import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Plus, 
  Trash2, 
  Save, 
  X,
  Settings,
  Link as LinkIcon,
  Eye,
  Type,
  Layout,
  MousePointer2,
  Image as ImageIcon
} from 'lucide-react'

export function AdminNavbar() {
  const [navItems, setNavItems] = useState([
    { id: '1', name: "Home", path: "/#" },
    { id: '2', name: "Courses", path: "/#pricing" },
    { id: '3', name: "Events", path: "/events" },
    { id: '4', name: "About", path: "/about" },
    { id: '5', name: "Blog", path: "/blog" }
  ])

  const [ctaSettings, setCtaSettings] = useState({
    text: "JOIN NOW",
    path: "/#pricing",
    isVisible: true
  })

  const [logoSettings, setLogoSettings] = useState({
    src: "/assets/logo.webp",
    alt: "Bulls Trading Academy",
    height: 40
  })

  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/navbar')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data) {
          if (data.navItems) setNavItems(data.navItems)
          if (data.ctaSettings) setCtaSettings(data.ctaSettings)
          if (data.logoSettings) setLogoSettings(data.logoSettings)
        }
      })
      .catch(console.error)
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await fetch('http://localhost:3000/api/settings/navbar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ navItems, ctaSettings, logoSettings })
      })
      alert("Navbar settings saved!")
    } catch (error) {
      alert("Failed to save navbar settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddItem = () => {
    setNavItems([...navItems, { id: Date.now().toString(), name: "New Page", path: "/" }])
  }

  const handleRemoveItem = (id: string) => {
    setNavItems(navItems.filter(item => item.id !== id))
  }

  const handleUpdateItem = (id: string, field: string, value: string) => {
    setNavItems(navItems.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Navigation Manager</h1>
            <p className="text-neutral-500 font-geist">Configure your site's header menu, logo, and call-to-action buttons.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 text-white rounded-2xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2 shadow-2xl shadow-red-600/30"
          >
            {isSaving ? <span className="animate-pulse">SAVING...</span> : <><Save size={16} /> SAVE NAVBAR CONFIG</>}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Logo & CTA Settings */}
           <div className="lg:col-span-1 space-y-8">
              {/* Logo Settings */}
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-6">
                 <div className="flex items-center gap-4 text-blue-500">
                    <div className="size-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                      <ImageIcon size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Logo Settings</h2>
                      <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Brand identity</p>
                    </div>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Logo Image Path</label>
                       <input 
                         type="text" 
                         value={logoSettings.src}
                         onChange={(e) => setLogoSettings({...logoSettings, src: e.target.value})}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Logo Height (px)</label>
                       <input 
                         type="number" 
                         value={logoSettings.height}
                         onChange={(e) => setLogoSettings({...logoSettings, height: parseInt(e.target.value)})}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs"
                       />
                    </div>
                 </div>

                 <div className="p-4 bg-black rounded-2xl border border-neutral-800 flex items-center justify-center">
                    <img src={logoSettings.src} alt="Preview" style={{ height: logoSettings.height }} />
                 </div>
              </section>

              {/* CTA Settings */}
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-6">
                 <div className="flex items-center gap-4 text-red-500">
                    <div className="size-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                      <MousePointer2 size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Primary CTA</h2>
                      <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">"Join Now" button</p>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Button Text</label>
                       <input 
                         type="text" 
                         value={ctaSettings.text}
                         onChange={(e) => setCtaSettings({...ctaSettings, text: e.target.value})}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Target Link</label>
                       <input 
                         type="text" 
                         value={ctaSettings.path}
                         onChange={(e) => setCtaSettings({...ctaSettings, path: e.target.value})}
                         className="w-full px-4 py-3 bg-black border border-neutral-800 rounded-xl text-white font-geist text-xs"
                       />
                    </div>
                 </div>
              </section>
           </div>

           {/* Nav Items List */}
           <div className="lg:col-span-2">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-8">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-blue-500">
                       <div className="size-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                          <Layout size={24} />
                       </div>
                       <div>
                          <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Menu Links</h2>
                          <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Manage header navigation</p>
                       </div>
                    </div>
                    <button 
                      onClick={handleAddItem}
                      className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2"
                    >
                       <Plus size={14} /> Add Link
                    </button>
                 </div>

                 <div className="space-y-3">
                    {navItems.map((item, idx) => (
                      <motion.div 
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center gap-4 p-4 bg-black/40 border border-neutral-800 rounded-2xl group hover:border-blue-500/30 transition-all"
                      >
                         <div className="size-10 bg-neutral-900 border border-neutral-800 rounded-lg flex items-center justify-center text-neutral-500 font-bold text-xs font-disket">
                            {idx + 1}
                         </div>
                         
                         <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 px-3 py-2 bg-neutral-900/50 rounded-xl border border-neutral-800">
                               <Type size={14} className="text-neutral-600" />
                               <input 
                                 value={item.name}
                                 onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                                 className="bg-transparent outline-none text-white text-xs font-geist flex-1"
                                 placeholder="Link Name"
                               />
                            </div>
                            <div className="flex items-center gap-2 px-3 py-2 bg-neutral-900/50 rounded-xl border border-neutral-800">
                               <LinkIcon size={14} className="text-neutral-600" />
                               <input 
                                 value={item.path}
                                 onChange={(e) => handleUpdateItem(item.id, 'path', e.target.value)}
                                 className="bg-transparent outline-none text-white text-xs font-geist flex-1"
                                 placeholder="/path"
                               />
                            </div>
                         </div>

                         <button 
                           onClick={() => handleRemoveItem(item.id)}
                           className="p-3 text-neutral-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                            <Trash2 size={16} />
                         </button>
                      </motion.div>
                    ))}
                 </div>

                 <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-3xl mt-8">
                    <div className="flex gap-4">
                       <div className="size-10 bg-blue-500/10 rounded-full flex items-center justify-center shrink-0 text-blue-500">
                          <Eye size={20} />
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white font-disket uppercase">Navbar Preview</h4>
                          <p className="text-xs text-neutral-500 font-geist leading-relaxed">
                            These links appear in both Desktop and Mobile navigation. Always use absolute paths (e.g. /events) or hash links (e.g. /#pricing) for smooth scrolling.
                          </p>
                       </div>
                    </div>
                 </div>
              </section>
           </div>
        </div>
      </div>
    </AdminLayout>
  )
}
