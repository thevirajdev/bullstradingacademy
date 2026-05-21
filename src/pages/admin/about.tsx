import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Save, 
  User, 
  Target, 
  Shield, 
  Zap, 
  Quote, 
  Image as ImageIcon,
  Plus,
  Trash2,
  BookOpen,
  Info
} from 'lucide-react'

// Initial data matching the about.tsx structure
const INITIAL_ABOUT_DATA = {
  story: {
    title: "Our Story",
    paragraphs: [
      "Bulls Trading Academy was born out of frustration with the traditional trading education industry. Too many courses focus on lagging indicators and unrealistic promises, leaving retail traders confused and unprofitable.",
      "We set out to change that by teaching pure price action, institutional concepts, and most importantly, the psychological framework required to survive and thrive in the financial markets.",
      "Today, we are proud to have helped thousands of students transition from gambling to professional trading."
    ]
  },
  mission: {
    title: "Our Mission",
    description: "To democratize institutional trading knowledge and build a community of independent, consistently profitable traders who rely on logic, not luck."
  },
  values: {
    title: "Our Core Values",
    items: [
      "Transparency in everything we do",
      "Focus on risk management first",
      "Continuous support and mentorship"
    ]
  },
  methodology: {
    title: "The Methodology",
    description: "We believe in simplicity. Our teaching is built on the pillars of Institutional Order Flow and Naked Price Action. We don't use lagging indicators; we read the tape and follow the footprints of the 'Big Money'.",
    pillars: [
      { id: "01", title: "SMC", desc: "Smart Money Concepts and Liquidity hunts." },
      { id: "02", title: "Psychology", desc: "Mastering the mental game of trading." }
    ]
  },
  mentor: {
    name: "Mr. Rajat",
    role: "Lead Mentor & Founder",
    image: "/assets/mentor.png"
  },
  quote: {
    text: "Trading is not about being right, it's about being profitable. At Bulls Academy, we focus on the psychology and risk management that 99% of traders ignore."
  }
}

export function AdminAbout() {
  const [data, setData] = useState(INITIAL_ABOUT_DATA)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/about')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => {
        if (savedData && savedData.story) {
          setData(savedData)
        }
      })
      .catch(console.error)
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await fetch('http://localhost:3000/api/settings/about', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      alert("About section updated successfully!")
    } catch (err) {
      alert("Failed to save about section")
    } finally {
      setIsSaving(false)
    }
  }

  const updateParagraph = (index: number, value: string) => {
    const newParagraphs = [...data.story.paragraphs]
    newParagraphs[index] = value
    setData({ ...data, story: { ...data.story, paragraphs: newParagraphs } })
  }

  const addParagraph = () => {
    setData({ 
      ...data, 
      story: { ...data.story, paragraphs: [...data.story.paragraphs, ""] } 
    })
  }

  const removeParagraph = (index: number) => {
    const newParagraphs = data.story.paragraphs.filter((_, i) => i !== index)
    setData({ ...data, story: { ...data.story, paragraphs: newParagraphs } })
  }

  const updateValue = (index: number, value: string) => {
    const newValues = [...data.values.items]
    newValues[index] = value
    setData({ ...data, values: { ...data.values, items: newValues } })
  }

  const addValue = () => {
    setData({ 
      ...data, 
      values: { ...data.values, items: [...data.values.items, ""] } 
    })
  }

  const removeValue = (index: number) => {
    const newValues = data.values.items.filter((_, i) => i !== index)
    setData({ ...data, values: { ...data.values, items: newValues } })
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-800 pb-8">
          <div>
            <h1 className="text-5xl font-bold font-bebas tracking-tight text-white uppercase">About Me Editor</h1>
            <p className="text-neutral-500 font-geist mt-2 text-lg">Manage your story, mission, and professional profile content.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-3 px-10 py-5 bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 text-white rounded-2xl font-bold font-disket text-xs tracking-[0.2em] transition-all shadow-2xl shadow-red-600/20 active:scale-95"
          >
            {isSaving ? (
              <div className="size-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {isSaving ? "SAVING..." : "PUBLISH CHANGES"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Story & Mission */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Story Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">The Story Section</h2>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Section Title</label>
                <input 
                  type="text" 
                  value={data.story.title}
                  onChange={(e) => setData({...data, story: {...data.story, title: e.target.value}})}
                  className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist text-lg"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Paragraphs</label>
                  <button onClick={addParagraph} className="text-[10px] font-bold text-red-500 hover:text-red-400 flex items-center gap-1 uppercase tracking-widest">
                    <Plus size={12} /> Add Paragraph
                  </button>
                </div>
                <div className="space-y-4">
                  {data.story.paragraphs.map((p, idx) => (
                    <div key={idx} className="relative group">
                      <textarea 
                        rows={3}
                        value={p}
                        onChange={(e) => updateParagraph(idx, e.target.value)}
                        className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist leading-relaxed resize-none"
                      />
                      <button 
                        onClick={() => removeParagraph(idx)}
                        className="absolute top-4 right-4 p-2 bg-red-600/10 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Mission Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <Target size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Our Mission</h2>
              </div>
              
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Mission Title</label>
                  <input 
                    type="text" 
                    value={data.mission.title}
                    onChange={(e) => setData({...data, mission: {...data.mission, title: e.target.value}})}
                    className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Mission Description</label>
                  <textarea 
                    rows={3}
                    value={data.mission.description}
                    onChange={(e) => setData({...data, mission: {...data.mission, description: e.target.value}})}
                    className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist resize-none"
                  />
                </div>
              </div>
            </section>

            {/* Methodology Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <Zap size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">The Methodology</h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Section Title</label>
                  <input 
                    type="text" 
                    value={data.methodology.title}
                    onChange={(e) => setData({...data, methodology: {...data.methodology, title: e.target.value}})}
                    className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Methodology Description</label>
                  <textarea 
                    rows={3}
                    value={data.methodology.description}
                    onChange={(e) => setData({...data, methodology: {...data.methodology, description: e.target.value}})}
                    className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist resize-none"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.methodology.pillars.map((pillar, idx) => (
                    <div key={idx} className="p-6 bg-black/40 border border-neutral-800 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] font-bold text-red-500 font-disket uppercase tracking-widest">Pillar {pillar.id}</span>
                      </div>
                      <input 
                        type="text"
                        value={pillar.title}
                        onChange={(e) => {
                          const newPillars = [...data.methodology.pillars]
                          newPillars[idx].title = e.target.value
                          setData({...data, methodology: {...data.methodology, pillars: newPillars}})
                        }}
                        className="w-full bg-transparent border-none outline-none text-white font-bold font-disket uppercase text-sm"
                      />
                      <textarea 
                        rows={2}
                        value={pillar.desc}
                        onChange={(e) => {
                          const newPillars = [...data.methodology.pillars]
                          newPillars[idx].desc = e.target.value
                          setData({...data, methodology: {...data.methodology, pillars: newPillars}})
                        }}
                        className="w-full bg-transparent border-none outline-none text-neutral-500 text-xs font-geist resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Mentor, Values, Quote */}
          <div className="space-y-8">
            
            {/* Mentor Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Mentor Info</h2>
              </div>

              <div className="space-y-6">
                <div className="relative aspect-square bg-black/40 rounded-3xl border border-neutral-800 overflow-hidden group">
                  <img src={data.mentor.image} alt="Mentor" className="w-full h-full object-cover grayscale transition-all group-hover:grayscale-0" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="px-4 py-2 bg-white text-black rounded-lg text-xs font-bold font-disket tracking-widest flex items-center gap-2">
                      <ImageIcon size={14} /> CHANGE IMAGE
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Mentor Name</label>
                    <input 
                      type="text" 
                      value={data.mentor.name}
                      onChange={(e) => setData({...data, mentor: {...data.mentor, name: e.target.value}})}
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Role / Designation</label>
                    <input 
                      type="text" 
                      value={data.mentor.role}
                      onChange={(e) => setData({...data, mentor: {...data.mentor, role: e.target.value}})}
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Core Values Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <Shield size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Core Values</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Value Items</label>
                  <button onClick={addValue} className="text-[10px] font-bold text-red-500 hover:text-red-400 flex items-center gap-1 uppercase tracking-widest">
                    <Plus size={12} /> Add
                  </button>
                </div>
                <div className="space-y-3">
                  {data.values.items.map((val, idx) => (
                    <div key={idx} className="flex gap-2 items-center group">
                      <input 
                        type="text" 
                        value={val}
                        onChange={(e) => updateValue(idx, e.target.value)}
                        className="flex-1 px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white text-sm font-geist"
                      />
                      <button 
                        onClick={() => removeValue(idx)}
                        className="p-2 text-neutral-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Quote Section */}
            <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
              <div className="flex items-center gap-4 text-red-500">
                <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <Quote size={20} />
                </div>
                <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Inspiring Quote</h2>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Quote Text</label>
                <textarea 
                  rows={4}
                  value={data.quote.text}
                  onChange={(e) => setData({...data, quote: {text: e.target.value}})}
                  className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist italic resize-none"
                />
              </div>
              <div className="flex items-center gap-2 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl text-blue-400">
                <Info size={16} className="shrink-0" />
                <p className="text-[10px] font-geist leading-tight">This quote appears in a large, cinematic font at the bottom of the About page.</p>
              </div>
            </section>

          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
