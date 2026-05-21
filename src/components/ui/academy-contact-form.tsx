"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AcademyContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'BTC Pro Community',
    message: '',
    experience: 'Beginner (0-1 Years)'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const now = new Date()
      const payload = {
        name: formData.name,
        email: formData.email,
        subject: `${formData.subject} - ${formData.experience}`,
        message: formData.message,
        date: now.toLocaleDateString(),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      
      const res = await fetch('http://localhost:3000/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        alert("Your message has been sent successfully!")
        setFormData({ name: '', email: '', subject: 'BTC Pro Community', message: '', experience: 'Beginner (0-1 Years)' })
      } else {
        alert("Failed to send message.")
      }
    } catch (error) {
      alert("Failed to send message.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="relative w-full max-w-5xl mx-auto px-6 py-12 md:py-16 bg-transparent overflow-hidden mt-12 mb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl"
      >
        <h2 className="text-4xl md:text-6xl font-bold text-gray-900 tracking-tight font-disket uppercase leading-tight mb-4">
          Love to hear from you, <br />
          Get in touch <span className="inline-block animate-bounce-slow">👋</span>
        </h2>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10"
      >
        {/* Name Field */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 font-disket">Your name</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            placeholder="Mr. Rajat"
            className="w-full h-14 px-6 bg-gray-50/50 rounded-xl border border-black focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all font-geist text-gray-900"
          />
        </div>

        {/* Email Field */}
        <div className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 font-disket">Your email</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            placeholder="itsexample@gmail.com"
            className="w-full h-14 px-6 bg-gray-50/50 rounded-xl border border-black focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all font-geist text-gray-900"
          />
        </div>

        {/* Interest Dropdown */}
        <div className="space-y-3 relative group">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 font-disket">What you are interested</label>
          <div className="relative">
            <select 
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              className="w-full h-14 px-6 bg-gray-50/50 rounded-xl border border-black appearance-none focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all font-geist text-gray-900 cursor-pointer"
            >
              <option>BTC Pro Community</option>
              <option>Advanced Mentorship</option>
              <option>Live Trading Signals</option>
              <option>Partnership Inquiry</option>
            </select>
            <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-brand-gold transition-colors" />
          </div>
        </div>

        {/* Experience Dropdown */}
        <div className="space-y-3 relative group">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 font-disket">Trading Experience</label>
          <div className="relative">
            <select 
              value={formData.experience}
              onChange={(e) => setFormData({...formData, experience: e.target.value})}
              className="w-full h-14 px-6 bg-gray-50/50 rounded-xl border border-black appearance-none focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all font-geist text-gray-900 cursor-pointer"
            >
              <option>Beginner (0-1 Years)</option>
              <option>Intermediate (1-3 Years)</option>
              <option>Advanced (3+ Years)</option>
              <option>Pro Full-Time Trader</option>
            </select>
            <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-brand-gold transition-colors" />
          </div>
        </div>

        {/* Message Field */}
        <div className="md:col-span-2 space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 font-disket">Message</label>
          <textarea
            required
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({...formData, message: e.target.value})}
            placeholder="Tell us about your trading goals..."
            className="w-full p-6 bg-gray-50/50 rounded-2xl border border-black focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all font-geist text-gray-900 resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="md:col-span-2">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button type="submit" disabled={isSubmitting} className="h-16 px-12 bg-brand-gold text-brand-green hover:bg-white hover:text-black rounded-lg flex items-center justify-center gap-3 transition-all font-disket uppercase text-[10px] tracking-[0.2em] font-bold shadow-xl">
              {isSubmitting ? "SENDING..." : "Just Send"} <ArrowUpRight className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </motion.form>
    </section>
  );
}
