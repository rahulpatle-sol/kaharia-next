'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Marquee({ words }: { words: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = gsap.to(ref.current, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 })
    return () => { t.kill() }
  }, [])
  return (
    <div className="overflow-hidden whitespace-nowrap py-6 border-y border-black/10 my-8 font-display text-3xl md:text-5xl font-bold">
      <div ref={ref} className="inline-flex will-change-transform">
        {[...words, ...words].map((w, i) => <span key={i} className="mr-12">{w}</span>)}
      </div>
    </div>
  )
}
