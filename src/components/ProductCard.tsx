import Link from 'next/link'
import QuickAdd from './QuickAdd'
import { catIcon, imgUrl, money, type Product } from '@/lib/utils'

export default function ProductCard({ p }: { p: Product }) {
  const img = imgUrl(p.image_path)
  const off = p.mrp > p.price ? Math.round(100 - (p.price * 100) / p.mrp) : 0
  return (
    <article className="group" data-reveal>
      <Link href={`/product/${p.id}`} className="block relative rounded-[28px] bg-[#f4f4f2] overflow-hidden aspect-[4/5]">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={p.name} loading="lazy" className="w-full h-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full grid place-items-center text-black/20"><i className={`${catIcon(p.categories?.slug)} text-7xl`} /></div>
        )}
        <span className="absolute top-4 left-4 bg-white rounded-full px-3 py-1 text-xs font-semibold">{p.categories?.name}</span>
        {off > 0 && <span className="absolute top-4 right-4 bg-black text-white rounded-full px-3 py-1 text-xs font-semibold">{off}% off</span>}
      </Link>
      <div className="relative -mt-16 mx-3 mb-3 md:translate-y-6 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition duration-300">
        <QuickAdd p={p} />
      </div>
      <div className="px-2 -mt-1 flex justify-between gap-3 items-start">
        <Link href={`/product/${p.id}`} className="font-semibold leading-snug">{p.name}</Link>
        <div className="text-right whitespace-nowrap">
          <div className="font-bold">{money(p.price)}</div>
          {off > 0 && <div className="text-xs text-black/40 line-through">{money(p.mrp)}</div>}
        </div>
      </div>
    </article>
  )
}
