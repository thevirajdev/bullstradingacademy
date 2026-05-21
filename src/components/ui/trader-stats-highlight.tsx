"use client"
import { useState, useEffect } from "react"

export default function TraderStatsHighlight() {
  const [data, setData] = useState<any>({
    stat1_value: "+1200", stat1_label: "Active Traders",
    stat2_value: "22M+", stat2_label: "Trading Volume",
    stat3_value: "50+", stat3_label: "Pro Strategies",
    quote: '"Building a trading career is like unlocking a new level of financial freedom. Our proven strategies provide the perfect fusion of simplicity and high probability setups."',
    author: "Mr. Rajat, Founder",
    author_role: "Bulls Trading Academy"
  })

  useEffect(() => {
    fetch('http://localhost:3000/api/settings/traderStats')
      .then(res => res.ok ? res.json() : null)
      .then(savedData => {
        if (savedData) setData(savedData)
      })
      .catch(console.error)
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16 items-center">
        <div className="flex justify-center items-center p-6 sm:p-8 bg-white/40 backdrop-blur-md rounded-3xl border border-gray-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-8 lg:gap-6 xl:gap-8 w-full text-center sm:text-left py-4">
            <div className="space-y-2 sm:space-y-3 font-disket uppercase">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">{data.stat1_value}</div>
              <p className="text-sm sm:text-base text-gray-600 font-medium tracking-wide font-geist normal-case">{data.stat1_label}</p>
            </div>
            <div className="space-y-2 sm:space-y-3 font-disket uppercase">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">{data.stat2_value}</div>
              <p className="text-sm sm:text-base text-gray-600 font-medium tracking-wide font-geist normal-case">{data.stat2_label}</p>
            </div>
            <div className="space-y-2 sm:space-y-3 font-disket uppercase">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">{data.stat3_value}</div>
              <p className="text-sm sm:text-base text-gray-600 font-medium tracking-wide font-geist normal-case">{data.stat3_label}</p>
            </div>
          </div>
        </div>
        <div className="relative p-8 sm:p-10 bg-white/40 backdrop-blur-md rounded-3xl border border-gray-200 shadow-sm">
          <blockquote className="border-l-4 border-blue-600 pl-6 sm:pl-8 lg:pl-10 text-gray-700">
            <p className="text-base sm:text-lg lg:text-xl leading-relaxed font-medium italic font-geist">{data.quote}</p>
            <div className="mt-6 sm:mt-8 space-y-1 font-disket uppercase">
              <cite className="block font-bold text-base sm:text-lg text-gray-900">{data.author}</cite>
              <div className="text-xs sm:text-sm text-blue-600 font-bold tracking-wider font-geist normal-case">{data.author_role}</div>
            </div>
          </blockquote>
        </div>
      </div>
    </div>
  )
}
