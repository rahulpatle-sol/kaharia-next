'use client'
import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// One GSAP entrance for the hero, and a scroll reveal for anything marked data-reveal.
export default function PageAnim() {
  const path = usePathname()
  const search = useSearchParams().toString()
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-hero]', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: 0.12 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 92%', once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }),
      })
    })
    return () => ctx.revert()
  }, [path, search])
  return null
}
