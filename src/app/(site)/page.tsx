import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import Marquee from '@/components/Marquee'
import { createClient } from '@/lib/supabase/server'
import { catIcon, type Category, type Product } from '@/lib/utils'

const budgets = [
  ['Under ₹500', 0, 499, 'Tees, basics and kids sets'],
  ['₹500 to ₹999', 500, 999, 'Polos, kurtas and daily wear'],
  ['₹1,000 to ₹1,999', 1000, 1999, 'Shirts, dresses and chinos'],
  ['₹2,000 and above', 2000, '', 'Premium pieces for occasions'],
] as const

export default async function Home() {
  const sb = await createClient()
  const [{ data: cats }, { data: feat }, { data: all }] = await Promise.all([
    sb.from('categories').select('*').order('id'),
    sb.from('products').select('*, categories(name,slug)').eq('featured', true).order('id', { ascending: false }).limit(8),
    sb.from('products').select('category_id'),
  ])
  const counts: Record<number, number> = {}
  all?.forEach((p) => { counts[p.category_id] = (counts[p.category_id] ?? 0) + 1 })
  const features = [
    ['ri-t-shirt-line', 'Soft on skin', 'Breathable cotton and linen picked for comfort across every age.'],
    ['ri-qr-code-line', 'Pay with any UPI app', 'Scan the QR at checkout, enter your reference, done.'],
    ['ri-truck-line', 'Tracked delivery', 'Follow every order from your vault, from paid to delivered.'],
  ]
  return (
    <>
      <section className="max-w-7xl mx-auto px-5 pt-12 md:pt-20 pb-10">
        <h1 data-hero className="font-display font-extrabold text-[2.9rem] leading-[.95] sm:text-7xl md:text-[8.5rem] max-w-5xl">Dressed for every age.</h1>
        <div className="mt-8 md:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <p data-hero className="text-lg text-black/60 max-w-md">Clothing for kids, men, women and elders, all in one store. Honest prices, soft fabrics, simple checkout.</p>
          <div data-hero className="flex gap-3">
            <Link href="/shop" className="btn">Shop all clothing</Link>
            <a href="#budget" className="btn btn-light">Shop by price</a>
          </div>
        </div>
      </section>

      <Marquee words={['Kids', 'Men', 'Women', 'Elders', 'Everyday', 'Festive', 'Winter', 'Comfort']} />

      <section className="max-w-7xl mx-auto px-5 py-10">
        <h2 data-reveal className="font-display text-4xl md:text-6xl font-extrabold">Shop by who’s wearing</h2>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(cats as Category[] | null)?.map((c) => (
            <Link key={c.id} href={`/shop?cat=${c.slug}`} data-reveal className="soft p-6 md:p-8 min-h-[240px] md:min-h-[340px] flex flex-col justify-between transition hover:bg-black hover:text-white">
              <i className={`${catIcon(c.slug)} text-5xl md:text-7xl self-start`} />
              <div>
                <div className="font-display text-2xl md:text-4xl font-bold">{c.name}</div>
                <div className="text-sm opacity-60 mt-1 hidden sm:block">{c.tagline}</div>
                <div className="text-sm font-semibold mt-3">{counts[c.id] ?? 0} styles</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 data-reveal className="font-display text-4xl md:text-6xl font-extrabold">Popular right now</h2>
          <Link href="/shop" className="pill shrink-0">View all</Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
          {(feat as unknown as Product[] | null)?.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section id="budget" className="max-w-7xl mx-auto px-5 py-16">
        <h2 data-reveal className="font-display text-4xl md:text-6xl font-extrabold">Pick your budget</h2>
        <p data-reveal className="mt-3 text-black/60 max-w-lg">Every price shown is final. No shipping surprises at checkout.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {budgets.map((b) => (
            <Link key={b[0]} data-reveal href={`/shop?min=${b[1]}&max=${b[2]}`} className="rounded-[28px] border-2 border-black p-7 flex flex-col justify-between min-h-[220px] hover:bg-black hover:text-white transition">
              <div className="font-display text-3xl font-extrabold">{b[0]}</div>
              <div className="text-sm opacity-70 mt-6">{b[3]}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 py-10 grid md:grid-cols-3 gap-4">
        {features.map((f) => (
          <div key={f[1]} data-reveal className="soft p-8"><i className={`${f[0]} text-4xl`} /><div className="font-display text-2xl font-bold mt-6">{f[1]}</div><p className="text-black/60 mt-2">{f[2]}</p></div>
        ))}
      </section>
    </>
  )
}
