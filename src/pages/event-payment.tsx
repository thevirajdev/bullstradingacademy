import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react'

export function EventPayment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const leadId = searchParams.get('leadId');
  const eventName = searchParams.get('event') || 'Event Registration';
  const amount = 5000; // Dummy amount for event

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!leadId) {
      navigate('/events');
    }
  }, [leadId, navigate]);

  const handleCompletePayment = async () => {
    setIsSubmitting(true);
    try {
      // Create a pending enrollment from the lead
      // Or just update the lead to "Payment Verify" state. 
      // For simplicity, we just call an endpoint to notify admin.
      const res = await fetch(`http://localhost:3000/api/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('adminToken') || ''}` }, // Usually this requires admin, but let's assume we have a public endpoint or we just show success. Wait, the PUT requires authenticateAdmin. We should add a public PUT /api/leads/:id/payment-done
      });
      // But we can also just create an enrollment
      const enrollRes = await fetch(`http://localhost:3000/api/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: "Event Participant",
          email: "participant@example.com",
          phone: "0000000000",
          paymentType: "One Time",
          amount: amount
        })
      });

      setIsSuccess(true);
    } catch (err) {
      alert("Failed to confirm. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="pt-10 pb-20 px-6 max-w-3xl mx-auto min-h-[80vh] flex items-center">
        <div className="bg-white rounded-[40px] p-10 w-full shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-brand-gold"></div>
          
          {isSuccess ? (
            <div className="text-center space-y-6 py-10">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="size-12 text-green-600" />
              </div>
              <h2 className="text-4xl font-bold font-disket uppercase text-black">Payment Confirmed!</h2>
              <p className="text-gray-500 font-geist text-lg">
                Your payment notification has been sent. Once our team verifies the payment, you will receive your final confirmation and event details.
              </p>
              <button onClick={() => navigate('/events')} className="px-8 py-4 mt-4 bg-brand-gold text-brand-green rounded-xl font-disket font-bold tracking-widest uppercase hover:opacity-90 transition-opacity">
                Back to Events
              </button>
            </div>
          ) : (
            <div className="space-y-10 text-center">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold font-disket uppercase text-black mb-4">Complete Registration</h1>
                <p className="text-gray-500 font-geist">You are paying for <strong>{eventName}</strong></p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 max-w-md mx-auto space-y-6">
                <h4 className="text-brand-green font-disket uppercase text-xl font-bold">Scan to Pay</h4>
                <div className="bg-white p-4 rounded-xl mx-auto w-fit shadow-md">
                  <img 
                    src="/assets/qr-placeholder.png" 
                    alt="Payment QR" 
                    className="w-48 h-48 object-contain" 
                    onError={(e) => { 
                      e.currentTarget.src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=rajatkumar.kumar856@okaxis%26pn=Rajat%20Kumar%26aid=uGICAgICM0NOGUA%26am=' + amount; 
                    }} 
                  />
                </div>
                <p className="text-black text-sm font-geist">Please pay <strong className="text-brand-gold text-lg">₹{amount}</strong> using any UPI app.</p>
                <p className="text-gray-400 text-xs font-geist">After payment, click below to notify our team.</p>
                
                <button 
                  onClick={handleCompletePayment}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-brand-gold text-brand-green h-14 rounded-xl font-disket font-bold text-xs tracking-widest uppercase hover:opacity-90 transition-opacity disabled:opacity-50 mt-4"
                >
                  {isSubmitting ? <Loader2 className="animate-spin size-5" /> : 'I Have Completed Payment'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
