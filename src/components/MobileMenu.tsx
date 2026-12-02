'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { Category } from '@/lib/utils'

export default function MobileMenu({ cats }: { cats: Category[] }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="icon-btn md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><i className={open ? 'ri-close-line' : 'ri-menu-line'} /></button>
      {open && (
        <div className="md:hidden absolute left-0 right-0 top-[72px] bg-white border-t border-black/5 px-5 py-4 shadow-lg" onClick={() => setOpen(false)}>
          <form action="/shop" className="flex items-center bg-[#f4f4f2] rounded-full px-4 h-11 mb-3" onClick={(e) => e.stopPropagation()}>
            <i className="ri-search-line text-black/50" /><input name="q" placeholder="Search clothes" className="bg-transparent outline-none text-sm px-2 flex-1" />
          </form>
          <Link className="block py-2 font-semibold" href="/shop">All</Link>
          {cats.map((c) => <Link key={c.id} className="block py-2 font-semibold" href={`/shop?cat=${c.slug}`}>{c.name}</Link>)}
        </div>
      )}
    </>
  )
}
