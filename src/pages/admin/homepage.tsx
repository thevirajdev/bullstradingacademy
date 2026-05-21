import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Save, 
  LayoutTemplate, 
  Image as ImageIcon,
  Plus,
  Trash2,
  DollarSign,
  Type,
  BarChart,
  Users
} from 'lucide-react'

const INITIAL_HOMEPAGE_DATA = {
  hero: {
    title: "WELCOME TO THE BULLS\nTRADING ACADEMY!",
    description: "Explore our comprehensive trading courses designed for all levels. Join our expert-led programs and gain deep insights into the future of digital assets.",
    joinButtonUrl: "#contact"
  },
  pricing: {
    title: "Master the Market with Bulls Trading Academy",
    description: "Choose the level that fits your trading goals.\nJoin the most elite trading community in India today.",
    basePrice: "100000",
    emiMonths: "3",
    formId: "",
    plans: [
      {
        name: "BTC Pro Community",
        price: "33333", // Auto calculated (basePrice / emiMonths)
        yearlyPrice: "70000", // Auto calculated (basePrice * 0.7)
        period: "month",
        features: [
          "Advanced Price Action",
          "Premium Discord Access",
          "Daily Market Scans",
          "Live Q&A Sessions",
          "Proprietary Indicators"
        ],
        description: "Join the elite movement of full-time traders. Access to all premium features and direct mentorship.",
        buttonText: "Enroll Now",
        href: "#",
        isPopular: true
      }
    ]
  },
  features: {
    title: "Why Choose Bulls Academy?",
    items: [
      {
        title: "Comprehensive Curriculum",
        image: "/assets/course.png",
      },
      {
        title: "Live Market Sessions",
        image: "/assets/live.png",
      },
      {
        title: "Advanced Analytics",
        image: "/assets/advance.png",
      },
      {
        title: "Risk Management",
        image: "/assets/risk.png",
      }
    ]
  },
  cta: {
    primaryButtonText: "Become a Trader",
    primaryButtonUrl: "#contact",
    secondaryButtonText: "Discover More",
    secondaryButtonUrl: "#"
  }
}

const INITIAL_STATS_DATA = {
  stat1_value: "+1200", stat1_label: "Active Traders",
  stat2_value: "22M+", stat2_label: "Trading Volume",
  stat3_value: "50+", stat3_label: "Pro Strategies",
  quote: '"Building a trading career is like unlocking a new level of financial freedom. Our proven strategies provide the perfect fusion of simplicity and high probability setups."',
  author: "Mr. Rajat, Founder",
  author_role: "Bulls Trading Academy"
}

const INITIAL_BENTO_DATA = {
  feedback: [
    { id: 0, name: "Rahul Verma", designation: "Full-Time Day Trader", content: 'Bulls Trading Academy has completely transformed my trading psychology. The advanced strategies are beautifully taught and incredibly easy to apply in live markets.' },
    { id: 1, name: "Sneha Patil", designation: "Options Trader", content: 'The risk management system taught here is both elegant and consistent. From entries to exits, every detail is thoughtfully built with capital protection in mind.' },
    { id: 2, name: "David Kim", designation: "Swing Trader", content: 'After joining Bulls Trading Academy, my portfolio grew 40% faster. The rich community support and live market analysis have made it an essential tool in my journey.' },
  ],
  brokers: [
    { name: "TradingView", desc: "Analyze charts collaboratively", logoUrl: "📈", href: "#" },
    { name: "Zerodha Kite", desc: "Execute your trades seamlessly", logoUrl: "🚀", href: "#" },
    { name: "Upstox", desc: "Fast and reliable execution", logoUrl: "⚡", href: "#" }
  ]
}

export function AdminHomepage() {
  const [data, setData] = useState(INITIAL_HOMEPAGE_DATA)
  const [statsData, setStatsData] = useState(INITIAL_STATS_DATA)
  const [bentoData, setBentoData] = useState(INITIAL_BENTO_DATA)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'hero' | 'pricing' | 'features' | 'stats' | 'bento' | 'cta'>('hero')
  const [forms, setForms] = useState<any[]>([])

  useEffect(() => {
    fetch('http://localhost:3000/api/forms/public')
      .then(res => res.json())
      .then(data => setForms(data))
      .catch(err => console.error("Forms fetch err:", err))
    // Fetch homepage
    fetch('http://localhost:3000/api/settings/homepage')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => { 
        if (savedData) {
          if (savedData.features?.items && typeof savedData.features.items[0] === 'string') {
            savedData.features.items = savedData.features.items.map((str: string, idx: number) => ({
              title: str,
              image: INITIAL_HOMEPAGE_DATA.features.items[idx % INITIAL_HOMEPAGE_DATA.features.items.length]?.image || "/assets/course.png"
            }))
          }
          setData(savedData) 
        } 
      })
      .catch(err => console.log('Using default homepage data'))

    // Fetch stats
    fetch('http://localhost:3000/api/settings/traderStats')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => { if (savedData) setStatsData(savedData) })
      .catch(err => console.log('Using default stats data'))

    // Fetch bento
    fetch('http://localhost:3000/api/settings/traderBento')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => { if (savedData) setBentoData(savedData) })
      .catch(err => console.log('Using default bento data'))
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await Promise.all([
        fetch('http://localhost:3000/api/settings/homepage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }),
        fetch('http://localhost:3000/api/settings/traderStats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(statsData)
        }),
        fetch('http://localhost:3000/api/settings/traderBento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bentoData)
        })
      ])
      alert("Homepage content updated successfully!")
    } catch (err) {
      alert("Failed to save homepage data")
    } finally {
      setIsSaving(false)
    }
  }

  const handlePricingFeatureAdd = (planIndex: number) => {
    const newPlans = [...data.pricing.plans]
    newPlans[planIndex].features.push("")
    setData({ ...data, pricing: { ...data.pricing, plans: newPlans } })
  }

  const handlePricingFeatureUpdate = (planIndex: number, featureIndex: number, value: string) => {
    const newPlans = [...data.pricing.plans]
    newPlans[planIndex].features[featureIndex] = value
    setData({ ...data, pricing: { ...data.pricing, plans: newPlans } })
  }

  const handlePricingFeatureRemove = (planIndex: number, featureIndex: number) => {
    const newPlans = [...data.pricing.plans]
    newPlans[planIndex].features = newPlans[planIndex].features.filter((_, i) => i !== featureIndex)
    setData({ ...data, pricing: { ...data.pricing, plans: newPlans } })
  }

  // No need for Add plan since it's a single plan now

  return (
    <AdminLayout>
      <div className="p-8 max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-800 pb-8">
          <div>
            <h1 className="text-5xl font-bold font-bebas tracking-tight text-white uppercase">Homepage Editor</h1>
            <p className="text-neutral-500 font-geist mt-2 text-lg">Manage the hero section, pricing plans, stats, and tools.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-3 px-10 py-5 bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 text-white rounded-2xl font-bold font-disket text-xs tracking-[0.2em] transition-all shadow-2xl shadow-red-600/20 active:scale-95 shrink-0"
          >
            {isSaving ? (
              <div className="size-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {isSaving ? "SAVING..." : "PUBLISH CHANGES"}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-neutral-800 pb-4 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setActiveTab('hero')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'hero' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <LayoutTemplate size={16} />
            Hero Section
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'pricing' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <DollarSign size={16} />
            Pricing Plans
          </button>
          <button
            onClick={() => setActiveTab('features')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'features' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Type size={16} />
            Features
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'stats' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <BarChart size={16} />
            Stats & Quote
          </button>
          <button
            onClick={() => setActiveTab('bento')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'bento' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <Users size={16} />
            Feedback & Tools
          </button>
          <button
            onClick={() => setActiveTab('cta')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-disket uppercase text-xs tracking-widest transition-all whitespace-nowrap ${
              activeTab === 'cta' ? 'bg-red-600 text-white' : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-white'
            }`}
          >
            <LayoutTemplate size={16} />
            CTA Section
          </button>
        </div>

        {/* Content Area */}
        <div className="mt-8">
          {activeTab === 'hero' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center gap-4 text-red-500">
                  <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                    <Type size={20} />
                  </div>
                  <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Hero Content</h2>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Hero Title</label>
                    <textarea 
                      rows={2}
                      value={data.hero.title}
                      onChange={(e) => setData({...data, hero: {...data.hero, title: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-bebas text-3xl resize-none tracking-wider"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Hero Description</label>
                    <textarea 
                      rows={3}
                      value={data.hero.description}
                      onChange={(e) => setData({...data, hero: {...data.hero, description: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist leading-relaxed resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Join Button Target URL</label>
                    <input 
                      type="text" 
                      value={data.hero.joinButtonUrl}
                      onChange={(e) => setData({...data, hero: {...data.hero, joinButtonUrl: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                  <div className="flex items-center gap-4 text-red-500">
                    <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                      <DollarSign size={20} />
                    </div>
                    <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Pricing Settings</h2>
                  </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Section Title</label>
                    <input 
                      type="text" 
                      value={data.pricing.title}
                      onChange={(e) => setData({...data, pricing: {...data.pricing, title: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Section Description</label>
                    <textarea 
                      rows={2}
                      value={data.pricing.description}
                      onChange={(e) => setData({...data, pricing: {...data.pricing, description: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Enrollment Form</label>
                    <select 
                      value={data.pricing.formId || ""}
                      onChange={(e) => setData({...data, pricing: {...data.pricing, formId: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                    >
                      <option value="">Select a Form (Default)</option>
                      {forms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {data.pricing.plans.map((plan, planIdx) => (
                  <div key={planIdx} className={`bg-neutral-900/50 border ${plan.isPopular ? 'border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.2)]' : 'border-neutral-800'} rounded-[32px] p-6 space-y-6 flex flex-col`}>
                    <div className="flex items-center justify-between">
                      <h4 className="text-white font-bold font-disket text-xs uppercase tracking-widest">{plan.name || "Untitled Plan"}</h4>
                    </div>

                    <div className="space-y-4 flex-1">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Plan Name</label>
                        <input 
                          type="text" 
                          value={plan.name}
                          onChange={(e) => {
                            const newPlans = [...data.pricing.plans]
                            newPlans[planIdx].name = e.target.value
                            setData({...data, pricing: {...data.pricing, plans: newPlans}})
                          }}
                          className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Total Base Price</label>
                          <input 
                            type="number" 
                            value={data.pricing.basePrice || "100000"}
                            onChange={(e) => {
                              const basePrice = Number(e.target.value);
                              const emiMonths = Number(data.pricing.emiMonths || 3);
                              const newPlans = [...data.pricing.plans];
                              newPlans[0].price = Math.round(basePrice / emiMonths).toString();
                              newPlans[0].yearlyPrice = Math.round(basePrice * 0.7).toString();
                              setData({...data, pricing: {...data.pricing, basePrice: e.target.value, plans: newPlans}});
                            }}
                            className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">EMI Duration (Months)</label>
                          <input 
                            type="number" 
                            value={data.pricing.emiMonths || "3"}
                            onChange={(e) => {
                              const emiMonths = Number(e.target.value) || 1;
                              const basePrice = Number(data.pricing.basePrice || 100000);
                              const newPlans = [...data.pricing.plans];
                              newPlans[0].price = Math.round(basePrice / emiMonths).toString();
                              newPlans[0].yearlyPrice = Math.round(basePrice * 0.7).toString();
                              setData({...data, pricing: {...data.pricing, emiMonths: e.target.value, plans: newPlans}});
                            }}
                            className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 p-4 bg-neutral-900/50 rounded-xl border border-neutral-800">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-1">Calculated EMI Price</p>
                          <p className="text-xl font-bold font-disket text-white">₹{plan.price}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-1">One Time (30% Off)</p>
                          <p className="text-xl font-bold font-disket text-brand-gold">₹{plan.yearlyPrice}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Description</label>
                        <textarea 
                          rows={2}
                          value={plan.description}
                          onChange={(e) => {
                            const newPlans = [...data.pricing.plans]
                            newPlans[planIdx].description = e.target.value
                            setData({...data, pricing: {...data.pricing, plans: newPlans}})
                          }}
                          className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm resize-none"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-neutral-800">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Features</label>
                          <button 
                            onClick={() => handlePricingFeatureAdd(planIdx)}
                            className="text-red-500 hover:text-red-400 p-1"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {plan.features.map((feature, fIdx) => (
                            <div key={fIdx} className="flex gap-2 items-center group">
                              <input 
                                type="text"
                                value={feature}
                                onChange={(e) => handlePricingFeatureUpdate(planIdx, fIdx, e.target.value)}
                                className="flex-1 px-3 py-1.5 bg-black/40 border border-neutral-800 rounded-lg focus:border-red-600/50 outline-none text-white text-xs font-geist"
                              />
                              <button 
                                onClick={() => handlePricingFeatureRemove(planIdx, fIdx)}
                                className="text-neutral-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-neutral-800 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Button Text</label>
                          <input 
                            type="text" 
                            value={plan.buttonText}
                            onChange={(e) => {
                              const newPlans = [...data.pricing.plans]
                              newPlans[planIdx].buttonText = e.target.value
                              setData({...data, pricing: {...data.pricing, plans: newPlans}})
                            }}
                            className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Button Link</label>
                          <input 
                            type="text" 
                            value={plan.href}
                            onChange={(e) => {
                              const newPlans = [...data.pricing.plans]
                              newPlans[planIdx].href = e.target.value
                              setData({...data, pricing: {...data.pricing, plans: newPlans}})
                            }}
                            className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white font-geist text-sm"
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer pt-2">
                        <input 
                          type="checkbox"
                          checked={plan.isPopular}
                          onChange={(e) => {
                            const newPlans = [...data.pricing.plans]
                            newPlans[planIdx].isPopular = e.target.checked
                            setData({...data, pricing: {...data.pricing, plans: newPlans}})
                          }}
                          className="w-4 h-4 rounded border-neutral-700 text-red-600 focus:ring-red-600 bg-neutral-900"
                        />
                        <span className="text-xs font-geist text-neutral-400">Mark as Popular (Highlights and Centers it)</span>
                      </label>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center gap-4 text-red-500">
                  <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                    <Type size={20} />
                  </div>
                  <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Features Overview</h2>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Section Title</label>
                    <input 
                      type="text" 
                      value={data.features.title}
                      onChange={(e) => setData({...data, features: {...data.features, title: e.target.value}})}
                      className="w-full px-6 py-4 bg-black/40 border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white font-geist"
                    />
                  </div>

                  <div className="space-y-2 pt-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500 ml-1">Feature List</label>
                      <button 
                        onClick={() => setData({...data, features: {...data.features, items: [...data.features.items, { title: "", image: "" }]}})}
                        className="text-[10px] font-bold text-red-500 hover:text-red-400 flex items-center gap-1 uppercase tracking-widest">
                        <Plus size={12} /> Add Feature
                      </button>
                    </div>
                    <div className="space-y-4">
                      {data.features.items.map((feature: any, idx: number) => (
                        <div key={idx} className="flex gap-4 items-center group bg-black/20 p-4 rounded-xl border border-neutral-800">
                          <div className="flex-1 space-y-3">
                            <input 
                              type="text" 
                              placeholder="Feature Title"
                              value={feature.title}
                              onChange={(e) => {
                                const newFeatures = [...data.features.items];
                                newFeatures[idx].title = e.target.value;
                                setData({...data, features: {...data.features, items: newFeatures}});
                              }}
                              className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white text-sm font-geist"
                            />
                            <input 
                              type="text" 
                              placeholder="Image Path (e.g., /assets/course.png)"
                              value={feature.image}
                              onChange={(e) => {
                                const newFeatures = [...data.features.items];
                                newFeatures[idx].image = e.target.value;
                                setData({...data, features: {...data.features, items: newFeatures}});
                              }}
                              className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl focus:border-red-600/50 outline-none text-white text-sm font-geist"
                            />
                          </div>
                          <button 
                            onClick={() => {
                              const newFeatures = data.features.items.filter((_: any, i: number) => i !== idx);
                              setData({...data, features: {...data.features, items: newFeatures}});
                            }}
                            className="p-3 bg-neutral-900 rounded-xl text-neutral-600 hover:text-red-500 transition-colors">
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center gap-4 text-red-500">
                  <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                    <BarChart size={20} />
                  </div>
                  <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Stats & Highlight</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Stat 1</label>
                    <input type="text" value={statsData.stat1_value} onChange={e => setStatsData({...statsData, stat1_value: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-bold" />
                    <input type="text" value={statsData.stat1_label} onChange={e => setStatsData({...statsData, stat1_label: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Stat 2</label>
                    <input type="text" value={statsData.stat2_value} onChange={e => setStatsData({...statsData, stat2_value: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-bold" />
                    <input type="text" value={statsData.stat2_label} onChange={e => setStatsData({...statsData, stat2_label: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Stat 3</label>
                    <input type="text" value={statsData.stat3_value} onChange={e => setStatsData({...statsData, stat3_value: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-bold" />
                    <input type="text" value={statsData.stat3_label} onChange={e => setStatsData({...statsData, stat3_label: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-neutral-800">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Quote Block</label>
                  <textarea rows={3} value={statsData.quote} onChange={e => setStatsData({...statsData, quote: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white resize-none" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Author" value={statsData.author} onChange={e => setStatsData({...statsData, author: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                    <input type="text" placeholder="Author Role" value={statsData.author_role} onChange={e => setStatsData({...statsData, author_role: e.target.value})} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'bento' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-red-500">
                    <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                      <Users size={20} />
                    </div>
                    <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Feedback Cards</h2>
                  </div>
                  <button onClick={() => setBentoData({...bentoData, feedback: [...bentoData.feedback, {id: Date.now(), name: "", designation: "", content: ""}]})} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs uppercase transition-colors">
                    <Plus size={16} /> Add Feedback
                  </button>
                </div>

                <div className="space-y-4">
                  {bentoData.feedback.map((item, idx) => (
                    <div key={item.id} className="p-4 bg-black/20 border border-neutral-800 rounded-2xl relative group">
                      <button onClick={() => setBentoData({...bentoData, feedback: bentoData.feedback.filter((_, i) => i !== idx)})} className="absolute top-4 right-4 text-neutral-500 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                      <div className="grid grid-cols-2 gap-4 mb-4 pr-8">
                        <input type="text" placeholder="Name" value={item.name} onChange={e => {
                          const newFb = [...bentoData.feedback]; newFb[idx].name = e.target.value; setBentoData({...bentoData, feedback: newFb})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                        <input type="text" placeholder="Designation" value={item.designation} onChange={e => {
                          const newFb = [...bentoData.feedback]; newFb[idx].designation = e.target.value; setBentoData({...bentoData, feedback: newFb})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                      </div>
                      <textarea rows={2} placeholder="Content (HTML allowed)" value={item.content} onChange={e => {
                          const newFb = [...bentoData.feedback]; newFb[idx].content = e.target.value; setBentoData({...bentoData, feedback: newFb})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm resize-none" />
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-red-500">
                    <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                      <LayoutTemplate size={20} />
                    </div>
                    <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Brokers / Tools</h2>
                  </div>
                  <button onClick={() => setBentoData({...bentoData, brokers: [...bentoData.brokers, {name: "", desc: "", logoUrl: "", href: ""}]})} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs uppercase transition-colors">
                    <Plus size={16} /> Add Broker
                  </button>
                </div>

                <div className="space-y-4">
                  {bentoData.brokers.map((broker, idx) => (
                    <div key={idx} className="p-4 bg-black/20 border border-neutral-800 rounded-2xl relative group">
                      <button onClick={() => setBentoData({...bentoData, brokers: bentoData.brokers.filter((_, i) => i !== idx)})} className="absolute top-4 right-4 text-neutral-500 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                      <div className="grid grid-cols-2 gap-4 mb-4 pr-8">
                        <input type="text" placeholder="Name" value={broker.name} onChange={e => {
                          const newBr = [...bentoData.brokers]; newBr[idx].name = e.target.value; setBentoData({...bentoData, brokers: newBr})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                        <input type="text" placeholder="Logo URL (or emoji)" value={broker.logoUrl} onChange={e => {
                          const newBr = [...bentoData.brokers]; newBr[idx].logoUrl = e.target.value; setBentoData({...bentoData, brokers: newBr})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <input type="text" placeholder="Description" value={broker.desc} onChange={e => {
                          const newBr = [...bentoData.brokers]; newBr[idx].desc = e.target.value; setBentoData({...bentoData, brokers: newBr})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                        <input type="text" placeholder="Link / Affiliate URL" value={broker.href} onChange={e => {
                          const newBr = [...bentoData.brokers]; newBr[idx].href = e.target.value; setBentoData({...bentoData, brokers: newBr})
                        }} className="w-full px-4 py-2 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white text-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'cta' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="bg-neutral-900/50 border border-neutral-800 rounded-[32px] p-8 space-y-6">
                <div className="flex items-center gap-4 text-red-500">
                  <div className="size-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                    <LayoutTemplate size={20} />
                  </div>
                  <h2 className="text-xl font-bold font-disket uppercase tracking-tight text-white">Call to Action (CTA)</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Primary Button</label>
                    <input 
                      type="text" 
                      placeholder="Button Text"
                      value={data.cta?.primaryButtonText || ""}
                      onChange={e => setData({...data, cta: {...data.cta, primaryButtonText: e.target.value}})} 
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-geist" 
                    />
                    <input 
                      type="text" 
                      placeholder="Button Link / URL"
                      value={data.cta?.primaryButtonUrl || ""}
                      onChange={e => setData({...data, cta: {...data.cta, primaryButtonUrl: e.target.value}})} 
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-geist text-sm" 
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Secondary Button</label>
                    <input 
                      type="text" 
                      placeholder="Button Text"
                      value={data.cta?.secondaryButtonText || ""}
                      onChange={e => setData({...data, cta: {...data.cta, secondaryButtonText: e.target.value}})} 
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-geist" 
                    />
                    <input 
                      type="text" 
                      placeholder="Button Link / URL"
                      value={data.cta?.secondaryButtonUrl || ""}
                      onChange={e => setData({...data, cta: {...data.cta, secondaryButtonUrl: e.target.value}})} 
                      className="w-full px-4 py-3 bg-black/40 border border-neutral-800 rounded-xl outline-none text-white font-geist text-sm" 
                    />
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
