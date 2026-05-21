import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Mail, Phone, MessageSquare, Search, Filter, CheckCircle, 
  Clock, MoreVertical, Eye, Send, Trash2, X, Settings, MapPin, 
  Globe, Star, RefreshCcw, Save, Plus, Loader2
} from 'lucide-react'

// Dummy Inquiries
const INITIAL_INQUIRIES = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul@example.com",
    subject: "Inquiry about SMC Course",
    message: "I am interested in joining the advanced institutional price action course. Could you please share the details regarding the next offline batch in Sitamarhi?",
    date: "2024-05-12",
    time: "10:30 AM",
    status: "New", // New, Read, Replied
    isStarred: true
  },
  {
    id: 2,
    name: "Sneha Kapur",
    email: "sneha.k@gmail.com",
    subject: "Refund Policy Query",
    message: "Hi, I wanted to know about the refund policy if I cannot attend the webinar after paying the fee. Is there a recorded version available?",
    date: "2024-05-11",
    time: "02:15 PM",
    status: "Replied",
    isStarred: false
  },
  {
    id: 3,
    name: "Amit Patel",
    email: "amit.trader@yahoo.com",
    subject: "Partnership Opportunity",
    message: "We are interested in collaborating with Bulls Academy for a regional trading expo. Who should I speak with for business alliances?",
    date: "2024-05-10",
    time: "11:45 AM",
    status: "Read",
    isStarred: false
  }
]

export function AdminContact() {
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("inquiries") // inquiries, settings
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null)
  const [replyText, setReplyText] = useState("")
  const [isSending, setIsSending] = useState(false)

  // Section Editor State (Managing Home Page "Get in Touch")
  const [sectionData, setSectionData] = useState({
    title: "Love to hear from you, Get in touch",
    subtitle: "Tell us about your trading goals...",
    fields: [
      { id: 'f1', label: "Your name", type: "text", placeholder: "Mr. Rajat", required: true },
      { id: 'f2', label: "Your email", type: "email", placeholder: "itsexample@gmail.com", required: true },
      { id: 'f3', label: "What you are interested", type: "select", options: ["BTC Pro Community", "Advanced Mentorship", "Live Trading Signals", "Partnership Inquiry"], required: true },
      { id: 'f4', label: "Trading Experience", type: "select", options: ["Beginner (0-1 Years)", "Intermediate (1-3 Years)", "Advanced (3+ Years)", "Pro Full-Time Trader"], required: true },
      { id: 'f5', label: "Message", type: "textarea", placeholder: "Tell us about your trading goals...", required: true }
    ]
  })

  // Support Info (Internal)
  const [supportInfo, setSupportInfo] = useState({
    email: "support@bullstrading.academy",
    phone: "+91 98765 43210"
  })

  const fetchInquiries = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/inquiries')
      if (res.ok) {
        const data = await res.json()
        setInquiries(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSectionData = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/settings/contact')
      if (res.ok) {
        const data = await res.json()
        if (data && data.title) {
          setSectionData(data)
        }
      }
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchInquiries()
    fetchSectionData()
  }, [])

  const handleToggleStar = async (id: string, isStarred: boolean) => {
    try {
      await fetch(`http://localhost:3000/api/inquiries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isStarred: !isStarred })
      })
      fetchInquiries()
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, isStarred: !isStarred })
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleMarkAsRead = async (id: string) => {
    try {
      await fetch(`http://localhost:3000/api/inquiries/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Read' })
      })
      fetchInquiries()
      setSelectedInquiry({ ...selectedInquiry, status: 'Read' })
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      try {
        await fetch(`http://localhost:3000/api/inquiries/${id}`, { method: 'DELETE' })
        fetchInquiries()
        setSelectedInquiry(null)
      } catch (error) {
        console.error(error)
      }
    }
  }

  const handleSendReply = async () => {
    if (!replyText || !selectedInquiry) return
    setIsSending(true)
    try {
      // Here you would also call an email API in production
      await fetch(`http://localhost:3000/api/inquiries/${selectedInquiry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Replied' })
      })
      fetchInquiries()
      setReplyText("")
      setSelectedInquiry(null)
      alert(`Reply marked as sent.`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsSending(false)
    }
  }

  const handleSaveSection = async () => {
    try {
      await fetch('http://localhost:3000/api/settings/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionData)
      })
      alert("Contact section updated successfully!")
    } catch (err) {
      alert("Failed to save contact section")
    }
  }

  const filteredInquiries = inquiries.filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.subject.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Contact & Support</h1>
            <p className="text-neutral-500 font-geist">Manage student inquiries and home page contact section.</p>
          </div>
          <div className="flex gap-2 p-1 bg-neutral-900 border border-neutral-800 rounded-2xl">
            <button 
              onClick={() => setActiveTab("inquiries")}
              className={`px-6 py-3 rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all ${
                activeTab === "inquiries" ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-neutral-500 hover:text-white'
              }`}
            >
              Inquiries ({inquiries.filter(i => i.status === 'New').length})
            </button>
            <button 
              onClick={() => setActiveTab("settings")}
              className={`px-6 py-3 rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all ${
                activeTab === "settings" ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-neutral-500 hover:text-white'
              }`}
            >
              Section Editor
            </button>
          </div>
        </div>

        {activeTab === "inquiries" ? (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              <div className="relative group w-full lg:max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-red-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name, email or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 bg-neutral-900 border border-neutral-800 rounded-2xl text-white font-geist focus:border-red-600/50 outline-none transition-all"
                />
              </div>
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 px-4 py-2 text-neutral-400 hover:text-white font-geist text-sm transition-colors">
                  <Filter size={16} /> Filters
                </button>
                <button 
                  onClick={fetchInquiries}
                  className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                  title="Refresh List"
                >
                  <RefreshCcw size={18} />
                </button>
              </div>
            </div>

            {/* Inquiries List */}
            {loading ? (
              <div className="flex justify-center p-20">
                <Loader2 className="animate-spin text-red-500" size={40} />
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredInquiries.map(inquiry => (
                <motion.div 
                  layout
                  key={inquiry.id}
                  onClick={() => setSelectedInquiry(inquiry)}
                  className={`p-6 rounded-[32px] border transition-all cursor-pointer group flex items-start gap-6 ${
                    selectedInquiry?.id === inquiry.id 
                    ? 'bg-neutral-800/50 border-red-600/30 ring-1 ring-red-600/20 shadow-2xl shadow-black/40' 
                    : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/30'
                  }`}
                >
                  {/* Avatar & Status */}
                  <div className="shrink-0 relative">
                    <div className="size-14 rounded-2xl bg-black border border-neutral-800 flex items-center justify-center text-xl font-bold font-disket text-neutral-500 group-hover:text-red-500 transition-colors uppercase">
                      {inquiry.name[0]}
                    </div>
                    {inquiry.status === 'New' && (
                      <div className="absolute -top-1 -right-1 size-4 bg-red-600 rounded-full border-2 border-neutral-900" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                       <h3 className="font-bold text-white font-geist text-lg">{inquiry.name}</h3>
                       <div className="flex items-center gap-3">
                         <button 
                          onClick={(e) => { e.stopPropagation(); handleToggleStar(inquiry.id, inquiry.isStarred); }}
                          className={`p-1.5 rounded-lg transition-colors ${inquiry.isStarred ? 'text-yellow-500 bg-yellow-500/10' : 'text-neutral-600 hover:text-white'}`}
                         >
                            <Star size={16} fill={inquiry.isStarred ? 'currentColor' : 'none'} />
                         </button>
                         <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest font-disket">{inquiry.date}</span>
                       </div>
                    </div>
                    <p className="text-sm font-bold text-red-500 font-disket uppercase tracking-tight line-clamp-1">{inquiry.subject}</p>
                    <p className="text-sm text-neutral-500 font-geist line-clamp-1 leading-relaxed">{inquiry.message}</p>
                    
                    <div className="flex items-center gap-4 pt-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.1em] ${
                        inquiry.status === 'Replied' ? 'bg-green-500/10 text-green-500' : 
                        inquiry.status === 'Read' ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-600'
                      }`}>
                        {inquiry.status === 'Replied' ? <CheckCircle size={10} /> : <Clock size={10} />}
                        {inquiry.status}
                      </span>
                      <span className="text-[9px] text-neutral-600 uppercase tracking-widest font-disket">{inquiry.email}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            )}
          </div>
        ) : (
          /* Form Builder Section */
          <div className="space-y-8">
            {/* Header Content Editor */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-6">
               <div className="flex items-center gap-4 text-red-500">
                  <div className="size-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                    <Globe size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Section Headlines</h2>
                    <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Main copy for "Get in Touch" section</p>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Main Heading</label>
                    <input 
                      type="text"
                      value={sectionData.title}
                      onChange={(e) => setSectionData({...sectionData, title: e.target.value})}
                      className="w-full px-6 py-4 bg-black border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist text-lg font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 ml-1">Sub-Heading / Description</label>
                    <input 
                      type="text" 
                      value={sectionData.subtitle}
                      onChange={(e) => setSectionData({...sectionData, subtitle: e.target.value})}
                      className="w-full px-6 py-4 bg-black border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>
               </div>
            </section>

            {/* Field Builder */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[40px] p-8 space-y-8">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-blue-500">
                    <div className="size-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                      <Settings size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas uppercase tracking-tight text-white">Form Field Builder</h2>
                      <p className="text-xs text-neutral-500 font-geist uppercase tracking-widest">Manage input fields, types, and options</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSectionData({
                      ...sectionData, 
                      fields: [...sectionData.fields, { id: Date.now().toString(), label: "New Field", type: "text", placeholder: "Enter value...", required: false }]
                    })}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all flex items-center gap-2"
                  >
                    <Plus size={14} /> Add New Field
                  </button>
               </div>

               <div className="space-y-4">
                  {sectionData.fields.map((field, fIdx) => (
                    <motion.div 
                      key={field.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-black/40 border border-neutral-800 rounded-3xl space-y-6 group relative"
                    >
                       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="space-y-2">
                             <label className="text-[9px] font-bold uppercase tracking-widest text-neutral-600 ml-1">Field Label</label>
                             <input 
                               value={field.label}
                               onChange={(e) => {
                                 const next = [...sectionData.fields];
                                 next[fIdx].label = e.target.value;
                                 setSectionData({...sectionData, fields: next});
                               }}
                               className="w-full px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl focus:border-blue-500/50 outline-none text-white text-xs font-geist"
                             />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-bold uppercase tracking-widest text-neutral-600 ml-1">Input Type</label>
                             <select 
                               value={field.type}
                               onChange={(e) => {
                                 const next = [...sectionData.fields];
                                 next[fIdx].type = e.target.value;
                                 setSectionData({...sectionData, fields: next});
                               }}
                               className="w-full px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl focus:border-blue-500/50 outline-none text-white text-xs font-geist appearance-none"
                             >
                                <option value="text">Text Input</option>
                                <option value="email">Email Input</option>
                                <option value="select">Dropdown Select</option>
                                <option value="textarea">Multi-line Text</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-bold uppercase tracking-widest text-neutral-600 ml-1">Placeholder</label>
                             <input 
                               value={field.placeholder || ""}
                               onChange={(e) => {
                                 const next = [...sectionData.fields];
                                 next[fIdx].placeholder = e.target.value;
                                 setSectionData({...sectionData, fields: next});
                               }}
                               className="w-full px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-xl focus:border-blue-500/50 outline-none text-white text-xs font-geist"
                               disabled={field.type === 'select'}
                             />
                          </div>
                          <div className="flex items-end gap-2">
                             <button 
                               onClick={() => {
                                 const next = [...sectionData.fields];
                                 next[fIdx].required = !next[fIdx].required;
                                 setSectionData({...sectionData, fields: next});
                               }}
                               className={`flex-1 h-9 rounded-xl border font-bold font-disket text-[8px] tracking-widest uppercase transition-all ${
                                 field.required ? 'bg-red-600/10 border-red-600/20 text-red-500' : 'border-neutral-800 text-neutral-600 hover:border-neutral-700'
                               }`}
                             >
                               {field.required ? 'Required' : 'Optional'}
                             </button>
                             <button 
                               onClick={() => setSectionData({...sectionData, fields: sectionData.fields.filter(f => f.id !== field.id)})}
                               className="size-9 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-center text-neutral-600 hover:text-red-500 hover:border-red-500/30 transition-all"
                             >
                                <Trash2 size={14} />
                             </button>
                          </div>
                       </div>

                       {/* Options for Select Type */}
                       {field.type === 'select' && (
                         <div className="pt-4 border-t border-neutral-800/50 space-y-3">
                            <div className="flex items-center justify-between">
                               <label className="text-[9px] font-bold uppercase tracking-widest text-neutral-600">Select Options</label>
                               <button 
                                onClick={() => {
                                  const next = [...sectionData.fields];
                                  next[fIdx].options = [...(next[fIdx].options || []), "New Option"];
                                  setSectionData({...sectionData, fields: next});
                                }}
                                className="text-[9px] font-bold text-blue-500 hover:underline uppercase tracking-widest"
                               >
                                  + Add Option
                               </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                               {field.options?.map((opt, oIdx) => (
                                 <div key={oIdx} className="flex items-center gap-1 bg-black border border-neutral-800 rounded-lg pl-3 pr-1 py-1">
                                    <input 
                                      value={opt}
                                      onChange={(e) => {
                                        const next = [...sectionData.fields];
                                        next[fIdx].options![oIdx] = e.target.value;
                                        setSectionData({...sectionData, fields: next});
                                      }}
                                      className="bg-transparent outline-none text-white text-[10px] font-geist w-32"
                                    />
                                    <button 
                                      onClick={() => {
                                        const next = [...sectionData.fields];
                                        next[fIdx].options = next[fIdx].options!.filter((_, i) => i !== oIdx);
                                        setSectionData({...sectionData, fields: next});
                                      }}
                                      className="p-1 text-neutral-600 hover:text-red-500"
                                    >
                                       <X size={10} />
                                    </button>
                                 </div>
                               ))}
                            </div>
                         </div>
                       )}
                    </motion.div>
                  ))}
               </div>

               <button onClick={handleSaveSection} className="w-full py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold font-disket text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-2xl shadow-red-600/20 mt-8">
                   <Save size={18} /> SAVE ALL FORM CHANGES
                </button>
            </section>
          </div>
        )}

        {/* View/Reply Modal */}
        <AnimatePresence>
          {selectedInquiry && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedInquiry(null)}
                className="absolute inset-0 bg-black/90 backdrop-blur-md" 
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-[40px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
              >
                {/* Modal Header */}
                <div className="px-10 py-6 border-b border-neutral-800 flex items-center justify-between bg-black/20 shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-red-600/10 text-red-600 rounded-xl flex items-center justify-center">
                      <Eye size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-bebas text-white tracking-tight uppercase">Viewing Message</h2>
                      <p className="text-[10px] font-bold text-neutral-500 font-disket uppercase tracking-widest">{selectedInquiry.date} at {selectedInquiry.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <button 
                      onClick={() => handleToggleStar(selectedInquiry.id, selectedInquiry.isStarred)}
                      className={`p-3 rounded-xl transition-colors ${selectedInquiry.isStarred ? 'text-yellow-500 bg-yellow-500/10' : 'text-neutral-500 hover:text-white hover:bg-neutral-800'}`}
                     >
                        <Star size={20} fill={selectedInquiry.isStarred ? 'currentColor' : 'none'} />
                     </button>
                     <button 
                      onClick={() => handleDelete(selectedInquiry.id)}
                      className="p-3 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                     >
                        <Trash2 size={20} />
                     </button>
                     <button onClick={() => setSelectedInquiry(null)} className="p-3 hover:bg-neutral-800 rounded-xl text-neutral-500 hover:text-white transition-colors">
                      <X size={24} />
                    </button>
                  </div>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar font-geist space-y-10">
                  
                  {/* Sender Info */}
                  <div className="p-8 bg-black border border-neutral-800 rounded-[32px] flex items-center justify-between">
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest font-disket">From</p>
                        <h3 className="text-xl font-bold text-white uppercase">{selectedInquiry.name}</h3>
                        <p className="text-sm text-red-500 font-medium">{selectedInquiry.email}</p>
                     </div>
                     <div className="text-right space-y-2">
                        <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest font-disket">Current Status</p>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                          selectedInquiry.status === 'Replied' ? 'bg-green-500/10 text-green-500' : 
                          selectedInquiry.status === 'Read' ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-600'
                        }`}>
                          {selectedInquiry.status}
                        </span>
                     </div>
                  </div>

                  {/* Message Body */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <MessageSquare size={18} className="text-red-500" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Subject: {selectedInquiry.subject}</h4>
                     </div>
                     <div className="p-10 bg-neutral-800/30 border border-neutral-800 rounded-[32px] text-lg text-neutral-300 leading-relaxed italic">
                        "{selectedInquiry.message}"
                     </div>
                     {selectedInquiry.status === 'New' && (
                        <button 
                          onClick={() => handleMarkAsRead(selectedInquiry.id)}
                          className="text-xs font-bold text-blue-500 hover:underline uppercase tracking-widest"
                        >
                          Mark as read
                        </button>
                     )}
                  </div>

                  {/* Reply Form */}
                  <div className="pt-10 border-t border-neutral-800 space-y-6">
                     <div className="flex items-center gap-3">
                        <Send size={18} className="text-red-500" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Send Response</h4>
                     </div>
                     <div className="space-y-4">
                        <textarea 
                          rows={6}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full p-8 bg-black border border-neutral-800 rounded-[32px] focus:border-red-600/50 outline-none text-white font-geist resize-none" 
                          placeholder="Type your reply to student here..."
                        />
                        <div className="flex items-center justify-between">
                           <p className="text-[10px] text-neutral-600 font-geist max-w-sm">
                             Replying will mark this inquiry as 'Replied'.
                           </p>
                           <button 
                            onClick={handleSendReply}
                            disabled={isSending || !replyText}
                            className="flex items-center gap-3 px-10 py-5 bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 text-white rounded-2xl font-bold font-disket text-xs tracking-widest transition-all shadow-xl shadow-red-600/20"
                           >
                              {isSending ? (
                                <div className="size-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                              ) : (
                                <Send size={16} />
                              )}
                              {isSending ? 'SENDING...' : 'SEND REPLY'}
                           </button>
                        </div>
                     </div>
                  </div>

                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  )
}
