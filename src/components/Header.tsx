import Link from 'next/link'
import CartButton from './CartButton'
import MobileMenu from './MobileMenu'
import type { Category } from '@/lib/utils'

export default function Header({ cats, user, isAdmin }: { cats: Category[]; user: boolean; isAdmin: boolean }) {
  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur border-b border-black/5">
      <div className="max-w-7xl mx-auto px-5 h-[72px] flex items-center justify-between gap-6">
        <Link href="/" className="shrink-0">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.svg" alt="Kaharia" className="h-8" /></Link>
        <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
          <Link className="navlink" href="/shop">All</Link>
          {cats.map((c) => <Link key={c.id} className="navlink" href={`/shop?cat=${c.slug}`}>{c.name}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <form action="/shop" className="hidden lg:flex items-center bg-[#f4f4f2] rounded-full px-4 h-10">
            <i className="ri-search-line text-black/50" />
            <input name="q" placeholder="Search clothes" className="bg-transparent outline-none text-sm px-2 w-36" />
          </form>
          <Link href={user ? (isAdmin ? '/admin' : '/account') : '/login'} className="icon-btn" title={user ? 'Account' : 'Log in'}><i className="ri-user-3-line" /></Link>
          <CartButton />
          <MobileMenu cats={cats} />
        </div>
      </div>
    </header>
  )
}
