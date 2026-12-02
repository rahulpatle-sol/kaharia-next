import Link from 'next/link'
import { notFound } from 'next/navigation'
import AddToCart from '@/components/AddToCart'
import ProductCard from '@/components/ProductCard'
import { createClient } from '@/lib/supabase/server'
import { catIcon, imgUrl, money, type Product } from '@/lib/utils'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await createClient()
  const { data } = await sb.from('products').select('name').eq('id', id).maybeSingle()
  return { title: data?.name ?? 'Product' }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()
  const sb = await createClient()
  const { data } = await sb.from('products').select('*, categories(name,slug)').eq('id', id).maybeSingle()
  if (!data) notFound()
  const p = data as unknown as Product
  const { data: rel } = await sb.from('products').select('*, categories(name,slug)').eq('category_id', p.category_id).neq('id', p.id).limit(4)
  const img = imgUrl(p.image_path)
  const off = p.mrp > p.price ? Math.round(100 - (p.price * 100) / p.mrp) : 0
  return (
    <>
      <section className="max-w-7xl mx-auto px-5 pt-8 grid md:grid-cols-2 gap-8 lg:gap-14">
        <div data-hero className="rounded-[32px] bg-[#f4f4f2] overflow-hidden aspect-[4/5]">
          {img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={img} alt={p.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full grid place-items-center text-black/15"><i className={`${catIcon(p.categories?.slug)} text-[9rem]`} /></div>}
        </div>
        <div data-hero className="md:py-6">
          <Link href={`/shop?cat=${p.categories?.slug}`} className="pill">{p.categories?.name}</Link>
          <h1 className="font-display text-4xl md:text-6xl font-extrabold mt-4 leading-[1]">{p.name}</h1>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(p.price)}</span>
            {off > 0 && <><span className="text-black/40 line-through">{money(p.mrp)}</span><span className="badge paid">{off}% off</span></>}
          </div>
          <p className="mt-6 text-black/70 leading-relaxed max-w-lg whitespace-pre-line">{p.description}</p>
          <AddToCart p={p} />
        </div>
      </section>
      {rel && rel.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 pt-20">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-8">More in {p.categories?.name}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">{(rel as unknown as Product[]).map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </>
  )
}
