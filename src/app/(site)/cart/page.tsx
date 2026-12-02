'use client'
import Link from 'next/link'
import { useCart } from '@/components/CartProvider'
import { imgUrl, money } from '@/lib/utils'

export default function CartPage() {
  const { items, ready, total, setQty, remove } = useCart()
  return (
    <section className="max-w-6xl mx-auto px-5 pt-10">
      <h1 className="font-display text-5xl md:text-7xl font-extrabold">Your cart</h1>
      {ready && items.length === 0 ? (
        <div className="soft p-12 text-center mt-8"><i className="ri-shopping-bag-3-line text-5xl" /><div className="font-display text-3xl font-bold mt-3">Your cart is empty</div><Link href="/shop" className="btn mt-6">Start shopping</Link></div>
      ) : (
        <div className="mt-8 grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((it) => {
              const img = imgUrl(it.image_path)
              return (
                <div key={it.id + it.size} className="soft p-4 flex gap-4 items-center">
                  <div className="w-24 h-28 rounded-2xl bg-white overflow-hidden shrink-0 grid place-items-center text-black/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : <i className="ri-t-shirt-line text-4xl" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${it.id}`} className="font-semibold">{it.name}</Link>
                    <div className="text-sm text-black/60">Size {it.size} · {money(it.price)}</div>
                    <div className="mt-3 flex items-center gap-2">
                      <button className="icon-btn bg-white" aria-label="Less" onClick={() => setQty(it.id, it.size, it.qty - 1)}><i className="ri-subtract-line" /></button>
                      <span className="w-8 text-center font-semibold">{it.qty}</span>
                      <button className="icon-btn bg-white" aria-label="More" onClick={() => setQty(it.id, it.size, it.qty + 1)}><i className="ri-add-line" /></button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{money(it.price * it.qty)}</div>
                    <button className="mt-2 text-sm text-black/50 hover:text-black" onClick={() => remove(it.id, it.size)}><i className="ri-delete-bin-line" /> Remove</button>
                  </div>
                </div>
              )
            })}
          </div>
          <aside className="soft p-7 h-fit lg:sticky lg:top-28">
            <div className="font-display text-2xl font-bold">Summary</div>
            <div className="flex justify-between mt-5 text-black/70"><span>Subtotal</span><span>{money(total)}</span></div>
            <div className="flex justify-between mt-2 text-black/70"><span>Delivery</span><span>Free</span></div>
            <div className="flex justify-between mt-5 pt-5 border-t border-black/10 text-xl font-bold"><span>Total</span><span>{money(total)}</span></div>
            <Link href="/checkout" className={`btn w-full mt-6 ${items.length ? '' : 'pointer-events-none opacity-40'}`}>Checkout</Link>
          </aside>
        </div>
      )}
    </section>
  )
}
