import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })

      const data = await res.json()

      if (res.ok && data.token) {
        localStorage.setItem('adminToken', data.token)
        navigate('/admin')
      } else {
        setError(data.error || 'Invalid password')
      }
    } catch (err) {
      setError('Connection failed. Backend might be down.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 relative overflow-hidden font-geist">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center opacity-20">
        <div className="w-[800px] h-[800px] bg-red-600/20 blur-[150px] rounded-full animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-black/80 backdrop-blur-xl border border-neutral-800 p-8 rounded-3xl shadow-2xl">
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="size-16 bg-red-600/10 border border-red-600/20 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(220,38,38,0.2)]">
              <Lock className="text-red-500 size-8" />
            </div>
            <h1 className="text-4xl font-bold font-bebas text-white tracking-widest uppercase">Admin Terminal</h1>
            <p className="text-neutral-500 text-xs font-bold font-disket uppercase tracking-[0.2em] mt-2">Restricted Access</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="ENTER CLEARANCE CODE"
                  className="w-full bg-neutral-900/50 border border-neutral-800 text-white font-disket text-xs uppercase tracking-widest px-6 py-4 rounded-xl focus:outline-none focus:border-red-500/50 focus:bg-neutral-900 transition-all text-center placeholder:text-neutral-600"
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-2 text-red-500 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-lg text-xs font-bold font-disket tracking-wider uppercase"
              >
                <ShieldAlert size={14} />
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isLoading || !password}
              className="w-full relative group overflow-hidden bg-red-600 hover:bg-red-700 disabled:bg-neutral-800 disabled:text-neutral-500 disabled:cursor-not-allowed text-white font-bold font-disket text-[10px] tracking-[0.2em] uppercase py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <span className="relative z-10 flex items-center gap-2">
                {isLoading ? 'AUTHENTICATING...' : 'INITIALIZE UPLINK'}
                {!isLoading && <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-red-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </form>
        </div>
      </motion.div>

      <div className="absolute bottom-6 font-disket text-[10px] text-neutral-600 tracking-[0.3em] uppercase">
        Bulls Trading Academy // Secure Node // {new Date().getFullYear()}
      </div>
    </div>
  )
}
