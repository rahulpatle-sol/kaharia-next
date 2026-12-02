import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import { createClient } from '@/lib/supabase/server'
import type { Category, Product } from '@/lib/utils'

type SP = { cat?: string; q?: string; min?: string; max?: string; sort?: string }

export const metadata = { title: 'Shop' }

export default async function Shop({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const sb = await createClient()
  const { data: cats } = await sb.from('categories').select('*').order('id')
  const sort = sp.sort ?? 'new'
  const q = (sp.q ?? '').replace(/[,()%*]/g, ' ').trim()

  let query = sb.from('products').select('*, categories!inner(name,slug)')
  if (sp.cat) query = query.eq('categories.slug', sp.cat)
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`)
  if (sp.min) query = query.gte('price', Number(sp.min))
  if (sp.max) query = query.lte('price', Number(sp.max))
  query = sort === 'low' ? query.order('price') : sort === 'high' ? query.order('price', { ascending: false }) : query.order('id', { ascending: false })
  const { data } = await query
  const items = (data ?? []) as unknown as Product[]
  const cur = (cats as Category[] | null)?.find((c) => c.slug === sp.cat)

  const href = (over: Partial<SP>) => {
    const p = new URLSearchParams()
    Object.entries({ ...sp, ...over }).forEach(([k, v]) => { if (v) p.set(k, String(v)) })
    return `/shop?${p.toString()}`
  }

  return (
    <>
      <section className="max-w-7xl mx-auto px-5 pt-10 pb-6">
        <h1 data-hero className="font-display text-5xl md:text-7xl font-extrabold">{cur ? cur.name : q ? `Results for “${q}”` : 'All clothing'}</h1>
        <p className="text-black/60 mt-2">{items.length} styles</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link className={`pill ${!sp.cat ? 'on' : ''}`} href={href({ cat: '' })}>All</Link>
          {(cats as Category[] | null)?.map((c) => <Link key={c.id} className={`pill ${sp.cat === c.slug ? 'on' : ''}`} href={href({ cat: c.slug })}>{c.name}</Link>)}
        </div>
        <form className="mt-4 flex flex-wrap gap-2 items-center">
          {sp.cat && <input type="hidden" name="cat" value={sp.cat} />}
          <input name="q" defaultValue={sp.q} placeholder="Search" className="input w-44 py-2.5" />
          <input name="min" type="number" defaultValue={sp.min} placeholder="Min ₹" className="input w-28 py-2.5" />
          <input name="max" type="number" defaultValue={sp.max} placeholder="Max ₹" className="input w-28 py-2.5" />
          <select name="sort" defaultValue={sort} className="input w-48 py-2.5">
            <option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
          <button className="btn py-2.5">Apply</button>
        </form>
      </section>
      <section className="max-w-7xl mx-auto px-5 py-8">
        {items.length === 0 ? (
          <div className="soft p-12 text-center"><div className="font-display text-3xl font-bold">Nothing matches yet</div><p className="text-black/60 mt-2">Try a wider price range or another category.</p><Link href="/shop" className="btn mt-6">Clear filters</Link></div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </section>
    </>
  )
}
