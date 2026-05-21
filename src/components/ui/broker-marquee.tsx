import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function BrokerMarquee() {
  const [brokers, setBrokers] = useState<any[]>([]);

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/traderBento')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => {
        if (savedData && savedData.brokers) {
          setBrokers(savedData.brokers);
        }
      })
      .catch(console.error);
  }, []);

  if (!brokers || brokers.length === 0) return null;

  // Duplicate for seamless loop if there are few brokers
  const displayBrokers = [...brokers, ...brokers, ...brokers, ...brokers];

  return (
    <div className="w-full overflow-hidden py-10 bg-transparent border-y border-neutral-200/50 my-12 relative flex flex-col items-center">
      <h3 className="text-sm font-disket font-bold uppercase tracking-widest text-neutral-400 mb-6">
        Trusted by traders using the world's best platforms
      </h3>
      
      {/* Gradients for smooth fade on edges */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#f7f7f7] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#f7f7f7] to-transparent z-10 pointer-events-none" />

      <div className="flex w-full group overflow-hidden">
        <motion.div
          animate={{ x: [0, -1035] }}
          transition={{
            ease: "linear",
            duration: 20,
            repeat: Infinity,
          }}
          className="flex flex-none items-center gap-16 pr-16"
        >
          {displayBrokers.map((broker, idx) => (
            <a
              key={idx}
              href={broker.href || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all cursor-pointer"
            >
              {broker.logoUrl?.startsWith('http') || broker.logoUrl?.startsWith('/') ? (
                <img src={broker.logoUrl} alt={broker.name} className="h-8 w-auto object-contain" />
              ) : (
                <span className="text-3xl">{broker.logoUrl}</span>
              )}
              <span className="text-xl font-bold font-disket tracking-wide text-neutral-700">{broker.name}</span>
            </a>
          ))}
        </motion.div>
        
        {/* Second copy to ensure it loops seamlessly */}
        <motion.div
          animate={{ x: [0, -1035] }}
          transition={{
            ease: "linear",
            duration: 20,
            repeat: Infinity,
          }}
          className="flex flex-none items-center gap-16 pr-16"
        >
          {displayBrokers.map((broker, idx) => (
            <a
              key={`copy-${idx}`}
              href={broker.href || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all cursor-pointer"
            >
              {broker.logoUrl?.startsWith('http') || broker.logoUrl?.startsWith('/') ? (
                <img src={broker.logoUrl} alt={broker.name} className="h-8 w-auto object-contain" />
              ) : (
                <span className="text-3xl">{broker.logoUrl}</span>
              )}
              <span className="text-xl font-bold font-disket tracking-wide text-neutral-700">{broker.name}</span>
            </a>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
