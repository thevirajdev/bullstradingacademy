import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Features } from '@/components/ui/features-5'
import { TestimonialsSplit } from '@/components/ui/split-testimonial'
import { StaggerEvents } from '@/components/ui/stagger-events'
import BrokerMarquee from '@/components/ui/broker-marquee'
import TraderBentoGrid from '@/components/ui/trader-bento-grid'
import TraderStatsHighlight from '@/components/ui/trader-stats-highlight'
import { PricingSection } from "@/components/ui/pricing"
import JoinMovementCTA from "@/components/ui/join-movement-cta"
import { RatingInteraction } from "@/components/ui/emoji-rating"
import AcademyContactForm from "@/components/ui/academy-contact-form"
import { SocialPresence } from "@/components/ui/social-presence"

export function Home() {
  const [data, setData] = useState<any>(null)
  const bgTextRef = useRef(null)
  const menRef = useRef(null)
  const wipeContainerRef = useRef(null)
  const joinContainerRef = useRef(null)

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/homepage')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => {
        if (savedData) setData(savedData)
      })
      .catch(console.error)
  }, [])

  useEffect(() => {
    const startAnimations = () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" }
      })

      // Step 1: BG TEXT Reveal
      tl.to(bgTextRef.current, {
        opacity: 1,
        scale: 1,
        filter: "blur(0px)",
        duration: 2,
        startAt: { opacity: 0, scale: 1.1, filter: "blur(10px)" }
      })

      // Step 2: Men Reveal
      tl.to(menRef.current, {
        opacity: 1,
        y: 0,
        duration: 1.5,
        startAt: { opacity: 0, y: 150 },
        delay: -1.2
      })

      // Step 3: Text Wipe (Enhanced)
      tl.to(wipeContainerRef.current, {
        clipPath: "inset(0% 0 0% 0)",
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: "power3.inOut",
        startAt: { y: 30, opacity: 0, clipPath: "inset(100% 0 0% 0)" },
        delay: -0.5
      })

      // Step 4: Join Button (Coin) - Appears last
      tl.to(joinContainerRef.current, {
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: "elastic.out(1, 0.7)",
        startAt: { opacity: 0, scale: 0.1 },
        delay: 0.2
      })
    }

    // Listen for preloader completion
    window.addEventListener('preloader-finished', startAnimations)

    // Fallback in case preloader is skipped or already done
    const timer = setTimeout(() => {
      if (gsap.getTweensOf(bgTextRef.current).length === 0) {
        startAnimations()
      }
    }, 4000)

    return () => {
      window.removeEventListener('preloader-finished', startAnimations)
      clearTimeout(timer)
    }
  }, [])

  return (
    <>
      <div className="fixed-overlay">
        <img src="/assets/bg.png" alt="" className="w-full h-full object-cover opacity-100" />
      </div>
      <section className="hero-container !mt-[-64px]">
        {/* Layer 1: Background Text */}
        <div className="layer bg-text" ref={bgTextRef} style={{ opacity: 0 }}>
          <img src="/assets/bgtext.png" alt="" draggable="false" />
        </div>

        {/* Layer 2: Men Silhouette */}
        <div className="layer men" ref={menRef} style={{ opacity: 0 }}>
          <img src="/assets/men.png" alt="" draggable="false" />
        </div>

        {/* Layer 3: Info Content */}
        <div className="info-content">
          <div 
            className="single-wipe-container" 
            ref={wipeContainerRef} 
            style={{ clipPath: "inset(0% 0 100% 0)", opacity: 0 }}
          >
            <h1 className="welcome-title font-disket" dangerouslySetInnerHTML={{ __html: data?.hero?.title?.replace(/\n/g, '<br />') || 'WELCOME TO THE BULLS<br />TRADING ACADEMY!' }} />
            <div className="desc font-geist">
              <p>
                {data?.hero?.description || "Explore our comprehensive trading courses designed for all levels. Join our expert-led programs and gain deep insights into the future of digital assets."}
              </p>
            </div>
          </div>
        </div>

        {/* Layer 4: Join Coin */}
        <div className="join-container" ref={joinContainerRef} style={{ opacity: 0, scale: 0.1 }}>
          <a href={data?.hero?.joinButtonUrl || "#contact"} className="join-coin">
            <img src="/assets/joinbutton.png" alt="JOIN" />
          </a>
        </div>
      </section>

      <Features data={data?.features} />
      <StaggerEvents />
      <TestimonialsSplit />
      <BrokerMarquee />
      <TraderBentoGrid />
      <TraderStatsHighlight />
      <div id="pricing">
        <PricingSection
          plans={data?.pricing?.plans || []}
          title={data?.pricing?.title || "Master the Market with Bulls Trading Academy"}
          description={data?.pricing?.description || "Choose the level that fits your trading goals.\nJoin the most elite trading community in India today."}
        />
      </div>
      <div id="contact">
        <AcademyContactForm />
      </div>
      <JoinMovementCTA data={data?.cta} />

      <div className="max-w-7xl mx-auto px-6">
        <SocialPresence />
      </div>

      <div className="flex flex-col items-center gap-8 pb-20 pt-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 font-disket">
          How was your experience?
        </p>
        <RatingInteraction />
        <div className="mt-4 h-px w-24 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
      </div>
    </>
  )
}
