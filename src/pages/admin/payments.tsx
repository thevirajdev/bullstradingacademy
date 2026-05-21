import { useState, useEffect } from 'react'
import { AdminLayout } from "@/components/layout/admin-layout"
import { motion, AnimatePresence } from 'framer-motion'
import { Search, CreditCard, DollarSign, Download, CheckCircle, Clock, AlertTriangle, FileText, Loader2, X } from 'lucide-react'

export function AdminPayments() {
  const [payments, setPayments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newPayment, setNewPayment] = useState({ studentId: 'cm02abcd1234', amount: '', method: 'Razorpay', status: 'Paid' })

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/enroll', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setPayments(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch('http://localhost:3000/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...newPayment
        })
      })
      if (res.ok) {
        setIsAddModalOpen(false)
        setNewPayment({ studentId: 'cm02abcd1234', amount: '', method: 'Razorpay', status: 'Paid' })
        fetchPayments()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleVerify = async (id: string) => {
    if (!confirm('Verify this payment? This will mark it as Completed and send welcome resources.')) return
    try {
      const token = localStorage.getItem('adminToken')
      const res = await fetch(`http://localhost:3000/api/enroll/${id}/verify-admin`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        alert('Payment verified! Email sent.')
        fetchPayments()
      } else {
        alert('Failed to verify payment.')
      }
    } catch (error) {
      console.error(error)
      alert('Error verifying payment.')
    }
  }

  return (
    <AdminLayout>
      <div className="p-8 h-full flex flex-col space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Payments & EMI</h1>
            <p className="text-neutral-500 font-geist">Financial tracking, EMI reminders, and invoicing.</p>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-[10px] tracking-widest uppercase transition-all shadow-xl shadow-red-600/20 flex items-center gap-2">
             <DollarSign size={14} /> Record Manual Payment
          </button>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex-1 flex flex-col">
           {/* Toolbar */}
           <div className="p-4 border-b border-neutral-800 flex items-center justify-between gap-4 bg-black/20">
              <div className="flex items-center gap-2 px-4 py-2 bg-black border border-neutral-800 rounded-xl flex-1 max-w-md">
                 <Search size={16} className="text-neutral-500" />
                 <input 
                   type="text" 
                   placeholder="Search by student or transaction ID..." 
                   className="bg-transparent border-none outline-none text-white font-geist text-sm w-full"
                 />
              </div>
              <button className="p-3 bg-black border border-neutral-800 rounded-xl text-neutral-400 hover:text-white transition-colors">
                 <Download size={16} />
              </button>
           </div>

           {/* Table */}
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black/40 border-b border-neutral-800 text-[10px] uppercase font-bold font-disket text-neutral-500 tracking-widest">
                       <th className="p-4">Transaction ID</th>
                       <th className="p-4">Student & Program</th>
                       <th className="p-4">Amount & Method</th>
                       <th className="p-4 text-center">Status / EMI</th>
                       <th className="p-4 text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-neutral-800/50">
                    {isLoading ? (
                      <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin text-red-500 mx-auto" /></td></tr>
                    ) : payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-neutral-800/20 transition-colors group">
                         <td className="p-4">
                            <div className="font-bold text-white font-disket text-sm">{payment.id}</div>
                            <div className="text-xs text-neutral-500 font-geist">{payment.date}</div>
                         </td>
                         <td className="p-4">
                            <div className="font-bold text-white font-geist">{payment.student?.name || payment.studentId}</div>
                            <div className="text-[10px] text-neutral-500 font-disket uppercase tracking-widest">{payment.student?.program || "Program"}</div>
                         </td>
                         <td className="p-4">
                            <div className="font-bold text-white font-geist">{payment.amount}</div>
                            <div className="text-xs text-neutral-500 flex items-center gap-1 mt-1">
                               {payment.method === 'Razorpay' ? <CreditCard size={12} /> : <DollarSign size={12} />}
                               {payment.method}
                            </div>
                         </td>
                         <td className="p-4 text-center">
                            {payment.status === 'Paid' && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full text-[10px] font-bold font-disket uppercase tracking-widest">
                                <CheckCircle size={10} /> Fully Paid
                              </span>
                            )}
                            {payment.status === 'Pending' && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-full text-[10px] font-bold font-disket uppercase tracking-widest">
                                <AlertTriangle size={10} /> Pending
                              </span>
                            )}
                            {payment.status === 'Partial' && payment.emi && (
                              <div className="flex flex-col items-center gap-1">
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-full text-[10px] font-bold font-disket uppercase tracking-widest">
                                  <Clock size={10} /> EMI ({payment.emi.paid}/{payment.emi.total})
                                </span>
                                <span className="text-[10px] text-neutral-500">Next due: <strong className="text-white">{payment.emi.nextDue}</strong></span>
                              </div>
                            )}
                         </td>
                         <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors" title="Generate Invoice">
                                  <FileText size={16} />
                               </button>
                               <button onClick={() => handleVerify(payment.id)} className="p-2 bg-black hover:bg-neutral-800 border border-neutral-800 rounded-lg text-neutral-400 hover:text-green-500 transition-colors" title="Verify Payment">
                                  <CheckCircle size={16} />
                               </button>
                            </div>
                         </td>
                      </tr>
                    ))}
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
              <h2 className="text-2xl font-bold font-bebas tracking-tight text-white uppercase mb-6">Record Payment</h2>
              
              <form onSubmit={handleAddPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Student ID</label>
                  <input required type="text" value={newPayment.studentId} onChange={e => setNewPayment({...newPayment, studentId: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="Student ID" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Amount</label>
                  <input required type="text" value={newPayment.amount} onChange={e => setNewPayment({...newPayment, amount: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none" placeholder="e.g. ₹15,000" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest font-disket mb-2">Method</label>
                  <select value={newPayment.method} onChange={e => setNewPayment({...newPayment, method: e.target.value})} className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white font-geist focus:border-red-500 focus:outline-none appearance-none">
                    <option>Razorpay</option>
                    <option>Bank Transfer</option>
                    <option>Cash</option>
                    <option>EMI</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-4 mt-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest uppercase transition-all shadow-xl shadow-red-600/20">
                  Save Payment
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  )
}
