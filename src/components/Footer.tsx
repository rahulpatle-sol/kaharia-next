import Link from 'next/link'
import type { Category } from '@/lib/utils'

export default function Footer({ cats }: { cats: Category[] }) {
  return (
    <footer className="mt-24 bg-black text-white rounded-t-[40px]">
      <div className="max-w-7xl mx-auto px-5 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-display text-4xl font-extrabold">Kaharia</div>
          <p className="mt-3 text-white/60 max-w-sm">Clothing for kids, men, women and elders. One store for the whole family.</p>
        </div>
        <div>
          <div className="font-semibold mb-3">Shop</div>
          {cats.map((c) => <Link key={c.id} className="block text-white/60 hover:text-white py-1" href={`/shop?cat=${c.slug}`}>{c.name}</Link>)}
        </div>
        <div>
          <div className="font-semibold mb-3">Account</div>
          <Link className="block text-white/60 hover:text-white py-1" href="/account">My vault</Link>
          <Link className="block text-white/60 hover:text-white py-1" href="/cart">Cart</Link>
          <Link className="block text-white/60 hover:text-white py-1" href="/login">Log in</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-white/40">© {new Date().getFullYear()} Kaharia. All rights reserved.</div>
    </footer>
  )
}
