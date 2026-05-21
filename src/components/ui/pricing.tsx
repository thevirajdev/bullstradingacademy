"use client";
// Updated component with dependencies


import { motion, useSpring } from "framer-motion";
import React, {
  useState,
  useRef,
  useEffect,
  createContext,
  useContext,
} from "react";
import confetti from "canvas-confetti";
import { Check, Star as LucideStar } from "lucide-react";
import NumberFlow from "@number-flow/react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { X, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadScript(src: string) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// --- UTILITY FUNCTIONS ---

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function useMediaQuery(query: string) {
  const [value, setValue] = useState(false);

  useEffect(() => {
    function onChange(event: MediaQueryListEvent) {
      setValue(event.matches);
    }

    const result = matchMedia(query);
    result.addEventListener("change", onChange);
    setValue(result.matches);

    return () => result.removeEventListener("change", onChange);
  }, [query]);

  return value;
}

// --- BASE UI COMPONENTS (BUTTON) ---

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-gray-200 bg-white hover:bg-gray-50 text-gray-900",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

// --- INTERACTIVE STARFIELD ---

function Star({
  mousePosition,
  containerRef,
}: {
  mousePosition: { x: number | null; y: number | null };
  containerRef: React.RefObject<HTMLDivElement>;
}) {
  const [initialPos] = useState({
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
  });

  const springConfig = { stiffness: 100, damping: 15, mass: 0.1 };
  const springX = useSpring(0, springConfig);
  const springY = useSpring(0, springConfig);

  useEffect(() => {
    if (
      !containerRef.current ||
      mousePosition.x === null ||
      mousePosition.y === null
    ) {
      springX.set(0);
      springY.set(0);
      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const starX =
      containerRect.left +
      (parseFloat(initialPos.left) / 100) * containerRect.width;
    const starY =
      containerRect.top +
      (parseFloat(initialPos.top) / 100) * containerRect.height;

    const deltaX = mousePosition.x - starX;
    const deltaY = mousePosition.y - starY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    const radius = 600; // Radius of magnetic influence

    if (distance < radius) {
      const force = 1 - distance / radius;
      const pullX = deltaX * force * 0.5;
      const pullY = deltaY * force * 0.5;
      springX.set(pullX);
      springY.set(pullY);
    } else {
      springX.set(0);
      springY.set(0);
    }
  }, [mousePosition, initialPos, containerRef, springX, springY]);

  return (
    <motion.div
      className="absolute bg-gray-400 rounded-full"
      style={{
        top: initialPos.top,
        left: initialPos.left,
        width: `${1 + Math.random() * 2}px`,
        height: `${1 + Math.random() * 2}px`,
        x: springX,
        y: springY,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0] }}
      transition={{
        duration: 2 + Math.random() * 3,
        repeat: Infinity,
        delay: Math.random() * 5,
      }}
    />
  );
}

function InteractiveStarfield({
  mousePosition,
  containerRef,
}: {
  mousePosition: { x: number | null; y: number | null };
  containerRef: React.RefObject<HTMLDivElement>;
}) {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
      {Array.from({ length: 150 }).map((_, i) => (
        <Star
          key={`star-${i}`}
          mousePosition={mousePosition}
          containerRef={containerRef}
        />
      ))}
    </div>
  );
}

// --- PRICING COMPONENT LOGIC ---

// Interfaces
interface PricingPlan {
  name: string;
  price: string;
  yearlyPrice: string;
  period: string;
  features: string[];
  description: string;
  buttonText: string;
  href: string;
  isPopular?: boolean;
}

interface PricingSectionProps {
  plans: PricingPlan[];
  title?: string;
  description?: string;
  formId?: string;
}

// Context for state management
const PricingContext = createContext<{
  isEmi: boolean;
  setIsEmi: (value: boolean) => void;
}>({
  isEmi: true,
  setIsEmi: () => {},
});

// Main PricingSection Component
export function PricingSection({
  plans,
  title = "Simple, Transparent Pricing",
  description = "Choose the plan that's right for you. All plans include our core features and support.",
  formId
}: PricingSectionProps) {
  const [isEmi, setIsEmi] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });
  const [showModal, setShowModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);

  const handleEnrollClick = (plan: PricingPlan) => {
    setSelectedPlan(plan);
    setShowModal(true);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = event;
    setMousePosition({ x: clientX, y: clientY });
  };

  return (
    <PricingContext.Provider value={{ isEmi, setIsEmi }}>
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMousePosition({ x: null, y: null })}
        className="relative w-full bg-transparent py-20 sm:py-24"
      >
        <InteractiveStarfield
          mousePosition={mousePosition}
          containerRef={containerRef}
        />
        <div className="relative z-10 container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl text-gray-900 font-disket uppercase">
              {title}
            </h2>
            <p className="text-gray-600 text-lg whitespace-pre-line font-geist">
              {description}
            </p>
          </div>
          <PricingToggle />
          <div className="mt-12 flex flex-col lg:flex-row items-stretch justify-center gap-8">
            {(()=>{
              const nonPopular = plans.filter(p => !p.isPopular);
              const popular = plans.filter(p => p.isPopular);
              const orderedPlans = [
                ...nonPopular.slice(0, Math.floor(nonPopular.length / 2)),
                ...popular,
                ...nonPopular.slice(Math.floor(nonPopular.length / 2))
              ];
              return orderedPlans.map((plan, index) => (
                <div key={index} className="flex-1 max-w-sm w-full mx-auto">
                  <PricingCard plan={plan} index={index} onEnroll={() => handleEnrollClick(plan)} />
                </div>
              ));
            })()}
          </div>
        </div>
      </div>
      {showModal && selectedPlan && (
        <EnrollmentModal 
          plan={selectedPlan} 
          isEmi={isEmi} 
          formId={formId}
          onClose={() => setShowModal(false)} 
        />
      )}
    </PricingContext.Provider>
  );
}

// Enrollment Modal Component
function EnrollmentModal({ plan, isEmi, formId, onClose }: { plan: PricingPlan, isEmi: boolean, formId?: string, onClose: () => void }) {
  const [formData, setFormData] = useState<Record<string, string>>({ name: "", email: "", phone: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [activeSubscription, setActiveSubscription] = useState<any>(null);
  
  const [customForm, setCustomForm] = useState<any>(null);
  const [isFetchingForm, setIsFetchingForm] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState("");

  const amount = isEmi ? Number(plan.price) : Number(plan.yearlyPrice);
  const paymentType = isEmi ? "EMI" : "One Time";

  useEffect(() => {
    if (formData.phone?.length === 10) {
      setIsChecking(true);
      fetch("http://localhost:3000/api/enroll/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formData.phone })
      }).then(r => r.json()).then(data => {
        if (data.active) {
          setActiveSubscription(data.data);
        } else {
          setActiveSubscription(null);
          // If no active subscription, and formId is provided, fetch the dynamic form
          if (formId) {
            setIsFetchingForm(true);
            fetch(`http://localhost:3000/api/forms/public/${formId}`)
              .then(r => r.ok ? r.json() : null)
              .then(form => {
                if (form) setCustomForm(form);
              })
              .finally(() => setIsFetchingForm(false));
          }
        }
      }).catch(err => {
        console.error("Check failed", err);
      }).finally(() => {
        setIsChecking(false);
      });
    } else {
      setActiveSubscription(null);
      setCustomForm(null);
    }
  }, [formData.phone, formId]);

  const handleSendResources = async () => {
    try {
      alert("Sending resources...");
      await fetch("http://localhost:3000/api/enroll/send-resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentId: activeSubscription.id })
      });
      alert("Resources sent successfully to your email!");
    } catch (err) {
      alert("Failed to send resources.");
    }
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (customForm) {
        // Submit custom form response silently
        await fetch(`http://localhost:3000/api/forms/${customForm.id}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        }).catch(err => console.error("Form submit failed", err));
      }

      const res = await fetch("http://localhost:3000/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, paymentType, amount })
      });
      const data = await res.json();
      
      if (data.success) {
        setShowQR(true); // Proceed to QR step
        setEnrollmentId(data.enrollmentId);
      } else {
        alert("Enrollment failed. Please try again.");
      }
    } catch (err) {
      alert("Failed to initiate enrollment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteQR = async () => {
    alert("Payment verification pending. Please check your email and send a screenshot to our WhatsApp!");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-brand-green border-2 border-brand-gold rounded-[32px] p-8 max-w-md w-full shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
          <X size={24} />
        </button>
        <h3 className="text-2xl font-bold font-disket uppercase text-white mb-2">Enroll Now</h3>
        <p className="text-gray-400 font-geist text-sm mb-6">You are enrolling in <strong>{plan.name}</strong> for ₹{amount} ({paymentType})</p>
        
        
        {activeSubscription ? (
          <div className="space-y-6">
            <div className="p-4 bg-brand-gold/10 border border-brand-gold/20 rounded-xl">
              <h4 className="text-brand-gold font-disket uppercase text-lg font-bold mb-2">Active Subscription Found!</h4>
              <p className="text-white text-sm font-geist">Welcome back, {activeSubscription.name}! You already have an active subscription.</p>
            </div>
            
            <div className="space-y-3">
              <button onClick={handleSendResources} className="w-full flex items-center justify-center gap-2 bg-brand-gold text-brand-green h-12 rounded-xl font-disket font-bold text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
                Send Resources to Email
              </button>
              <a href="https://wa.me/919999999999" target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-white/5 border border-brand-gold text-brand-gold h-12 rounded-xl font-disket font-bold text-xs tracking-widest uppercase hover:bg-white/10 transition-colors">
                Contact Mentor
              </a>
            </div>
          </div>
        ) : !showQR ? (
          <form onSubmit={handleEnroll} className="space-y-4">
            <input required type="text" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50" />
            <input required type="email" placeholder="Email Address" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50" />
            <div className="relative">
              <input required type="tel" maxLength={10} placeholder="Phone Number (10 digits)" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50" />
              {isChecking && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Loader2 className="animate-spin text-brand-gold" size={16} />
                </div>
              )}
            </div>

            {/* Render Custom Form Fields if formId was provided and phone was entered */}
            {isFetchingForm && <div className="flex justify-center p-4"><Loader2 className="animate-spin text-brand-gold" size={20} /></div>}
            
            {customForm && customForm.fields && JSON.parse(customForm.fields).map((field: any, i: number) => {
              if (field.type === 'select') {
                return (
                  <select key={i} required={field.required} value={formData[field.label] || ''} onChange={e => setFormData({...formData, [field.label]: e.target.value})} className="w-full px-4 py-3 bg-brand-green border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50 appearance-none">
                    <option value="" disabled>Select {field.label}</option>
                    {field.options?.split(',').map((opt: string) => (
                      <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>
                    ))}
                  </select>
                )
              }
              if (field.type === 'textarea') {
                return <textarea key={i} required={field.required} placeholder={field.label} value={formData[field.label] || ''} onChange={e => setFormData({...formData, [field.label]: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50 resize-none" rows={3} />
              }
              if (field.type === 'radio') {
                return (
                  <div key={i} className="space-y-2">
                    <label className="text-white text-sm font-geist">{field.label}</label>
                    <div className="flex flex-col gap-2">
                      {field.options?.split(',').map((opt: string) => (
                        <label key={opt.trim()} className="flex items-center gap-2 text-white font-geist text-sm cursor-pointer">
                          <input type="radio" name={field.label} required={field.required} value={opt.trim()} checked={formData[field.label] === opt.trim()} onChange={e => setFormData({...formData, [field.label]: e.target.value})} className="accent-brand-gold" />
                          {opt.trim()}
                        </label>
                      ))}
                    </div>
                  </div>
                )
              }
              return (
                <input key={i} type={field.type} required={field.required} placeholder={field.label} value={formData[field.label] || ''} onChange={e => setFormData({...formData, [field.label]: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-brand-gold rounded-xl outline-none text-white font-geist focus:ring-2 focus:ring-brand-gold/50" />
              )
            })}
            
            <button disabled={isSubmitting || isChecking || (formId && !customForm) as any} type="submit" className="w-full flex items-center justify-center gap-2 mt-4 bg-brand-gold text-brand-green h-14 rounded-xl font-disket font-bold text-xs tracking-widest uppercase hover:opacity-90 transition-opacity disabled:opacity-50">
              {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : `Proceed to Pay ₹${amount}`}
            </button>
          </form>
        ) : (
          <div className="space-y-6 flex flex-col items-center text-center">
            <h4 className="text-brand-gold font-disket uppercase text-lg font-bold">Scan to Pay</h4>
            <div className="bg-white p-4 rounded-xl">
              <img src="/assets/qr-placeholder.png" alt="Payment QR" className="w-48 h-48 object-contain" onError={(e) => { e.currentTarget.src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=rajatkumar.kumar856@okaxis%26pn=Rajat%20Kumar%26aid=uGICAgICM0NOGUA%26am=' + amount; }} />
            </div>
            <p className="text-white text-sm font-geist">Please pay <strong>₹{amount}</strong> using any UPI app.</p>
            <p className="text-gray-400 text-xs font-geist">After payment, click below to notify our team.</p>
            <button onClick={handleCompleteQR} className="w-full flex items-center justify-center gap-2 bg-brand-gold text-brand-green h-14 rounded-xl font-disket font-bold text-xs tracking-widest uppercase hover:opacity-90 transition-opacity">
              I Have Completed Payment
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// Pricing Toggle Component
function PricingToggle() {
  const { isEmi, setIsEmi } = useContext(PricingContext);
  const confettiRef = useRef<HTMLDivElement>(null);
  const emiBtnRef = useRef<HTMLButtonElement>(null);
  const oneTimeBtnRef = useRef<HTMLButtonElement>(null);

  const [pillStyle, setPillStyle] = useState({});

  useEffect(() => {
    const btnRef = isEmi ? emiBtnRef : oneTimeBtnRef;
    if (btnRef.current) {
      setPillStyle({
        width: btnRef.current.offsetWidth,
        transform: `translateX(${btnRef.current.offsetLeft}px)`,
      });
    }
  }, [isEmi]);

  const handleToggle = (emi: boolean) => {
    if (isEmi === emi) return;
    setIsEmi(emi);

    if (!emi && confettiRef.current) {
      const rect = oneTimeBtnRef.current?.getBoundingClientRect();
      if (!rect) return;

      const originX = (rect.left + rect.width / 2) / window.innerWidth;
      const originY = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 80,
        spread: 80,
        origin: { x: originX, y: originY },
        colors: ["#2563eb", "#ffffff", "#dbeafe"],
        ticks: 300,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 30,
      });
    }
  };

  return (
    <div className="flex justify-center">
      <div ref={confettiRef} className="relative flex w-fit items-center rounded-full bg-gray-100 p-1 font-disket uppercase text-xs">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-blue-600 p-1"
          style={pillStyle}
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
        <button
          ref={emiBtnRef}
          onClick={() => handleToggle(true)}
          className={cn(
            "relative z-10 rounded-full px-4 sm:px-6 py-2 font-bold transition-colors",
            isEmi ? "text-white" : "text-gray-500 hover:text-gray-900"
          )}
        >
          3 Months EMI
        </button>
        <button
          ref={oneTimeBtnRef}
          onClick={() => handleToggle(false)}
          className={cn(
            "relative z-10 rounded-full px-4 sm:px-6 py-2 font-bold transition-colors",
            !isEmi ? "text-white" : "text-gray-500 hover:text-gray-900"
          )}
        >
          One Time
          <span
            className={cn(
              "hidden sm:inline ml-1 opacity-80",
              !isEmi ? "text-white" : ""
            )}
          >
             (Save 30%)
          </span>
        </button>
      </div>
    </div>
  );
}

// Pricing Card Component
function PricingCard({
  plan,
  index,
  onEnroll
}: {
  plan: PricingPlan;
  index: number;
  onEnroll?: () => void;
}) {
  const { isEmi } = useContext(PricingContext);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const basePrice = Number(plan.price) || 0;
  const emiPrice = basePrice;
  // Calculate One Time Price: (3 * EMI) - 30% discount
  // Math.floor to avoid decimals
  const calculatedOneTime = Math.floor((emiPrice * 3) * 0.7);
  // If plan has yearlyPrice defined, use it, else use calculated
  const oneTimePrice = plan.yearlyPrice ? Number(plan.yearlyPrice) : calculatedOneTime;

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      whileInView={{
        y: plan.isPopular && isDesktop ? -20 : 0,
        opacity: 1,
      }}
      viewport={{ once: true }}
      transition={{
        duration: 0.6,
        type: "spring",
        stiffness: 100,
        damping: 20,
        delay: index * 0.15,
      }}
      className={cn(
        "rounded-3xl p-8 flex flex-col relative bg-white/45 backdrop-blur-md",
        plan.isPopular
          ? "border-2 border-brand-gold shadow-xl"
          : "border border-gray-200",
      )}
    >
      {plan.isPopular && (
        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
          <div className="bg-brand-gold py-1.5 px-4 rounded-full flex items-center gap-1.5 shadow-lg">
            <LucideStar className="text-brand-green h-4 w-4 fill-current" />
            <span className="text-brand-green text-[10px] font-bold font-disket uppercase tracking-wider">
              Most Popular
            </span>
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col text-center">
        <h3 className={cn("text-2xl font-bold font-disket uppercase", plan.isPopular ? "text-brand-gold" : "text-gray-900")}>{plan.name}</h3>
        <p className="mt-2 text-sm text-gray-600 font-geist">
          {plan.description}
        </p>
        <div className="mt-8 flex items-baseline justify-center gap-x-1">
          <span className="text-5xl font-bold tracking-tight font-disket text-gray-900">
            <NumberFlow
              value={isEmi ? emiPrice : oneTimePrice}
              format={{
                style: "currency",
                currency: "INR",
                minimumFractionDigits: 0,
              }}
              className="font-variant-numeric: tabular-nums"
            />
          </span>
          <span className={cn("text-sm font-bold leading-6 tracking-wide font-disket uppercase", plan.isPopular ? "text-gray-400" : "text-gray-500")}>
            / {isEmi ? 'month' : 'total'}
          </span>
        </div>
        <p className={cn("text-[10px] mt-2 font-disket uppercase font-bold", plan.isPopular ? "text-gray-400" : "text-gray-400")}>
          {isEmi ? "3 Months EMI" : "Billed Once"}
        </p>

        <ul
          role="list"
          className="mt-10 space-y-4 text-sm leading-6 text-left text-gray-600 font-geist"
        >
          {plan.features.map((feature) => (
            <li key={feature} className="flex gap-x-3 items-start">
              <Check
                className={cn("h-5 w-5 flex-none mt-0.5", plan.isPopular ? "text-brand-gold" : "text-blue-600")}
                aria-hidden="true"
              />
              <span className="flex-1">{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (onEnroll) onEnroll();
            }}
            className={cn(
              buttonVariants({
                variant: plan.isPopular ? "default" : "outline",
                size: "lg",
              }),
              "w-full rounded-2xl font-disket uppercase text-xs font-bold tracking-widest h-14",
              plan.isPopular ? "bg-brand-gold text-brand-green hover:bg-brand-gold/90" : ""
            )}
          >
            {plan.buttonText}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
