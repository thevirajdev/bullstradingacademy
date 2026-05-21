import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Plus, Search, Edit2, Trash2, Calendar, Clock, MapPin, 
  X, Save, PlusCircle, MinusCircle, Users, CreditCard, 
  MessageCircle, Info, Loader2
} from 'lucide-react'
const INITIAL_EVENTS = [
  {
    id: 1,
    title: "Sitamarhi Offline Trading Workshop",
    description: "A comprehensive 1-day deep dive into Institutional Price Action.",
    details: "This workshop is designed for traders who want to transition from retail to institutional concepts.",
    date: "2024-06-15",
    time: "10:00 AM - 4:00 PM",
    location: "Academy Headquarters, Sitamarhi",
    type: "Offline",
    status: "Open",
    fee: "₹4,999",
    seatsTotal: 50,
    seatsBooked: 12,
    timeline: [
      { time: "10:00 AM", title: "Introduction", desc: "Understanding market psychology." },
      { time: "02:00 PM", title: "Order Flow", desc: "Following big money." }
    ],
    guidelines: [
      "Bring your own laptop.",
      "Basic candlestick knowledge needed."
    ],
    support: {
      phone: "+91 98765 43210",
      email: "support@bullstrading.academy",
      whatsapp: "+91 98765 43210"
    },
    organizedBy: {
      name: "Bulls Academy",
      location: "Sitamarhi, Bihar"
    }
  }
]

export function AdminEvents() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const fetchEvents = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/events')
      const data = await res.json()
      // Parse JSON strings back to objects
      const parsedData = data.map((e: any) => ({
        ...e,
        timeline: e.timeline ? JSON.parse(e.timeline) : [],
        guidelines: e.guidelines ? JSON.parse(e.guidelines) : [],
        support: e.support ? JSON.parse(e.support) : {},
        organizedBy: e.organizedBy ? JSON.parse(e.organizedBy) : {}
      }))
      setEvents(parsedData)
    } catch (error) {
      console.error("Failed to fetch events", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  const [formData, setFormData] = useState<any>({
    title: "",
    description: "",
    details: "",
    date: "",
    time: "",
    location: "",
    type: "Offline",
    status: "Open",
    fee: "",
    seatsTotal: 0,
    seatsBooked: 0,
    timeline: [{ time: "", title: "", desc: "" }],
    guidelines: [""],
    support: {
      phone: "",
      email: "",
      whatsapp: ""
    },
    organizedBy: {
      name: "Bulls Academy",
      location: "Sitamarhi, Bihar"
    }
  })

  const handleOpenAdd = () => {
    setEditingEvent(null)
    setFormData({
      title: "",
      description: "",
      details: "",
      date: "",
      time: "",
      location: "",
      type: "Offline",
      status: "Open",
      fee: "",
      seatsTotal: 0,
      seatsBooked: 0,
      timeline: [{ time: "", title: "", desc: "" }],
      guidelines: [""],
      support: {
        phone: "",
        email: "",
        whatsapp: ""
      },
      organizedBy: {
        name: "Bulls Academy",
        location: "Sitamarhi, Bihar"
      }
    })
    setIsModalOpen(true)
  }

  const handleOpenEdit = (event: any) => {
    setEditingEvent(event)
    setFormData({ ...event })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await fetch(`http://localhost:3000/api/events/${id}`, { method: 'DELETE' })
        fetchEvents()
      } catch (error) {
        console.error("Failed to delete", error)
      }
    }
  }

  const handleSave = async () => {
    try {
      const url = editingEvent 
        ? `http://localhost:3000/api/events/${editingEvent.id}` 
        : `http://localhost:3000/api/events`
      
      await fetch(url, {
        method: editingEvent ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      fetchEvents()
      setIsModalOpen(false)
    } catch (error) {
      console.error("Failed to save", error)
      alert("Failed to save event")
    }
  }

  // Dynamic list handlers
  const addTimelineItem = () => {
    setFormData({
      ...formData,
      timeline: [...formData.timeline, { time: "", title: "", desc: "" }]
    })
  }

  const removeTimelineItem = (index: number) => {
    const newTimeline = [...formData.timeline]
    newTimeline.splice(index, 1)
    setFormData({ ...formData, timeline: newTimeline })
  }

  const addGuideline = () => {
    setFormData({
      ...formData,
      guidelines: [...formData.guidelines, ""]
    })
  }

  const removeGuideline = (index: number) => {
    const newGuidelines = [...formData.guidelines]
    newGuidelines.splice(index, 1)
    setFormData({ ...formData, guidelines: newGuidelines })
  }

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.location.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Events Management</h1>
            <p className="text-neutral-500 font-geist">Create, edit and manage your workshops and webinars.</p>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest transition-all"
          >
            <Plus size={16} /> ADD NEW EVENT
          </button>
        </div>

      {/* Search & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-red-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search events by title or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-6 py-4 bg-neutral-900 border border-neutral-800 rounded-2xl text-white font-geist focus:border-red-600/50 outline-none transition-all"
          />
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Total Events</p>
            <p className="text-2xl font-bold font-bebas text-white tracking-tight">{events.length}</p>
          </div>
          <div className="size-10 bg-red-600/10 rounded-lg flex items-center justify-center text-red-500">
            <Calendar size={20} />
          </div>
        </div>
      </div>

      {/* Events Table/List */}
      {loading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="animate-spin text-red-500" size={40} />
        </div>
      ) : (
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-800 bg-black/20">
              <th className="px-6 py-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Event Details</th>
              <th className="px-6 py-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Date & Location</th>
              <th className="px-6 py-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Type/Status</th>
              <th className="px-6 py-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Fee/Seats</th>
              <th className="px-6 py-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/50 font-geist">
            {filteredEvents.map(event => (
              <tr key={event.id} className="hover:bg-neutral-800/30 transition-colors group">
                <td className="px-6 py-6 max-w-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-white group-hover:text-red-500 transition-colors">{event.title}</p>
                    <p className="text-xs text-neutral-500 line-clamp-1">{event.description}</p>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-neutral-300">
                      <Calendar size={14} className="text-red-500" /> {event.date}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      <MapPin size={14} /> {event.location}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <div className="flex flex-col gap-2">
                    <span className="inline-flex px-2 py-1 bg-neutral-800 text-neutral-300 rounded-md text-[9px] font-bold uppercase w-fit">
                      {event.type}
                    </span>
                    <span className={`inline-flex px-2 py-1 rounded-md text-[9px] font-bold uppercase w-fit ${
                      event.status === 'Open' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <div className="space-y-1">
                    <p className="font-bold text-red-500">{event.fee}</p>
                    <p className="text-[10px] text-neutral-500 uppercase font-disket">{event.seatsBooked} / {event.seatsTotal} Seats</p>
                  </div>
                </td>
                <td className="px-6 py-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleOpenEdit(event)}
                      className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(event.id)}
                      className="p-2 hover:bg-red-600/10 rounded-lg text-neutral-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredEvents.length === 0 && (
          <div className="p-20 text-center space-y-4">
             <div className="size-16 bg-neutral-800 rounded-full flex items-center justify-center mx-auto text-neutral-500">
                <Search size={32} />
             </div>
             <p className="text-neutral-500 font-geist">No events found matching your criteria.</p>
          </div>
        )}
      </div>
      )}

      {/* Editor Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-neutral-900 border border-neutral-800 rounded-[40px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-10 py-6 border-b border-neutral-800 flex items-center justify-between bg-black/20 shrink-0">
                <h2 className="text-3xl font-bold font-bebas text-white tracking-tight uppercase">
                  {editingEvent ? 'Edit Event' : 'Create New Event'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-neutral-800 rounded-full text-neutral-500 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content - Scrollable Form */}
              <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar font-geist">
                
                {/* Basic Information */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-neutral-800 pb-2">
                    <Info size={18} className="text-red-500" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Basic Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Event Title</label>
                      <input 
                        type="text" 
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                        placeholder="e.g. Trading Workshop"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Type</label>
                        <select 
                          value={formData.type}
                          onChange={(e) => setFormData({...formData, type: e.target.value})}
                          className="w-full px-4 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white appearance-none"
                        >
                          <option>Offline</option>
                          <option>Online Webinar</option>
                          <option>Meetup</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Status</label>
                        <select 
                          value={formData.status}
                          onChange={(e) => setFormData({...formData, status: e.target.value})}
                          className="w-full px-4 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white appearance-none"
                        >
                          <option>Open</option>
                          <option>Limited Seats</option>
                          <option>Registering</option>
                          <option>Closed</option>
                        </select>
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Short Description</label>
                      <textarea 
                        rows={2}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white resize-none"
                        placeholder="A catchy one-liner for the event card."
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Long Details (About)</label>
                      <textarea 
                        rows={4}
                        value={formData.details}
                        onChange={(e) => setFormData({...formData, details: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white resize-none"
                        placeholder="Full details that appear in the 'About' tab."
                      />
                    </div>
                  </div>
                </div>

                {/* Logistics & Pricing */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-neutral-800 pb-2">
                    <MapPin size={18} className="text-red-500" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Logistics & Pricing</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Date</label>
                      <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Time Range</label>
                      <input 
                        type="text" 
                        value={formData.time}
                        onChange={(e) => setFormData({...formData, time: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                        placeholder="e.g. 10:00 AM - 4:00 PM"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Fee</label>
                      <input 
                        type="text" 
                        value={formData.fee}
                        onChange={(e) => setFormData({...formData, fee: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white font-bold text-red-500" 
                        placeholder="₹4,999"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Full Address / Location</label>
                      <input 
                        type="text" 
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                        placeholder="Full venue address or Zoom link"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Total Seats</label>
                        <input 
                          type="number" 
                          value={formData.seatsTotal}
                          onChange={(e) => setFormData({...formData, seatsTotal: parseInt(e.target.value)})}
                          className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Booked</label>
                        <input 
                          type="number" 
                          value={formData.seatsBooked}
                          onChange={(e) => setFormData({...formData, seatsBooked: parseInt(e.target.value)})}
                          className="w-full px-6 py-4 bg-neutral-800 border border-neutral-700 rounded-2xl focus:border-red-600/50 outline-none text-white" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <div className="flex items-center gap-3">
                      <Clock size={18} className="text-red-500" />
                      <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Event Timeline</h3>
                    </div>
                    <button onClick={addTimelineItem} className="text-xs text-red-500 font-bold flex items-center gap-1 hover:underline">
                      <PlusCircle size={14} /> Add Step
                    </button>
                  </div>
                  <div className="space-y-4">
                    {formData.timeline.map((item: any, idx: number) => (
                      <div key={idx} className="flex gap-4 items-start bg-black/20 p-6 rounded-2xl border border-neutral-800 relative group">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
                          <input 
                            placeholder="Time (e.g. 10:00 AM)" 
                            value={item.time}
                            onChange={(e) => {
                              const newTimeline = [...formData.timeline]
                              newTimeline[idx].time = e.target.value
                              setFormData({...formData, timeline: newTimeline})
                            }}
                            className="bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-2 text-sm outline-none focus:border-red-500/50" 
                          />
                          <input 
                            placeholder="Title" 
                            value={item.title}
                            onChange={(e) => {
                              const newTimeline = [...formData.timeline]
                              newTimeline[idx].title = e.target.value
                              setFormData({...formData, timeline: newTimeline})
                            }}
                            className="md:col-span-1 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-2 text-sm outline-none focus:border-red-500/50" 
                          />
                          <input 
                            placeholder="Brief Description" 
                            value={item.desc}
                            onChange={(e) => {
                              const newTimeline = [...formData.timeline]
                              newTimeline[idx].desc = e.target.value
                              setFormData({...formData, timeline: newTimeline})
                            }}
                            className="md:col-span-2 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-2 text-sm outline-none focus:border-red-500/50" 
                          />
                        </div>
                        <button onClick={() => removeTimelineItem(idx)} className="text-neutral-600 hover:text-red-500 transition-colors p-2">
                          <MinusCircle size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guidelines */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <div className="flex items-center gap-3">
                      <MessageCircle size={18} className="text-red-500" />
                      <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Important Guidelines</h3>
                    </div>
                    <button onClick={addGuideline} className="text-xs text-red-500 font-bold flex items-center gap-1 hover:underline">
                      <PlusCircle size={14} /> Add Guideline
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formData.guidelines.map((text: string, idx: number) => (
                      <div key={idx} className="flex gap-2 items-center bg-neutral-800/50 border border-neutral-800 p-2 pl-4 rounded-xl">
                        <input 
                          value={text}
                          onChange={(e) => {
                            const newGuidelines = [...formData.guidelines]
                            newGuidelines[idx] = e.target.value
                            setFormData({...formData, guidelines: newGuidelines})
                          }}
                          className="bg-transparent border-none outline-none text-sm text-neutral-300 flex-1" 
                          placeholder="e.g. Participants must bring laptops"
                        />
                        <button onClick={() => removeGuideline(idx)} className="text-neutral-600 hover:text-red-500 transition-colors p-2">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Support & Organizer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-6">
                      <div className="flex items-center gap-3 border-b border-neutral-800 pb-2">
                        <Users size={18} className="text-red-500" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Support Details</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1">
                           <label className="text-[9px] font-bold text-neutral-600 uppercase">Phone Number</label>
                           <input 
                            type="text" 
                            value={formData.support.phone}
                            onChange={(e) => setFormData({...formData, support: {...formData.support, phone: e.target.value}})}
                            className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-sm" 
                           />
                        </div>
                        <div className="space-y-1">
                           <label className="text-[9px] font-bold text-neutral-600 uppercase">Support Email</label>
                           <input 
                            type="email" 
                            value={formData.support.email}
                            onChange={(e) => setFormData({...formData, support: {...formData.support, email: e.target.value}})}
                            className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-sm" 
                           />
                        </div>
                        <div className="space-y-1">
                           <label className="text-[9px] font-bold text-neutral-600 uppercase">WhatsApp Number</label>
                           <input 
                            type="text" 
                            value={formData.support.whatsapp}
                            onChange={(e) => setFormData({...formData, support: {...formData.support, whatsapp: e.target.value}})}
                            className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-sm" 
                           />
                        </div>
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="flex items-center gap-3 border-b border-neutral-800 pb-2">
                        <CreditCard size={18} className="text-red-500" />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Organizer Info</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1">
                           <label className="text-[9px] font-bold text-neutral-600 uppercase">Organization Name</label>
                           <input 
                            type="text" 
                            value={formData.organizedBy.name}
                            onChange={(e) => setFormData({...formData, organizedBy: {...formData.organizedBy, name: e.target.value}})}
                            className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-sm" 
                           />
                        </div>
                        <div className="space-y-1">
                           <label className="text-[9px] font-bold text-neutral-600 uppercase">Org. Location</label>
                           <input 
                            type="text" 
                            value={formData.organizedBy.location}
                            onChange={(e) => setFormData({...formData, organizedBy: {...formData.organizedBy, location: e.target.value}})}
                            className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-sm" 
                           />
                        </div>
                      </div>
                   </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="px-10 py-8 border-t border-neutral-800 flex items-center justify-end gap-4 bg-black/20 shrink-0">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 rounded-2xl font-bold font-disket text-xs tracking-widest transition-all"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleSave}
                  className="px-12 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold font-disket text-xs tracking-widest transition-all flex items-center gap-2 shadow-xl shadow-red-600/20"
                >
                  <Save size={16} /> SAVE EVENT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </AdminLayout>
  )
}
