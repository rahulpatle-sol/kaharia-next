import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { money, statusLabel } from '@/lib/utils'

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()
  const sb = await createClient()
  const { data: o } = await sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle()
  if (!o) notFound()
  return (
    <section className="max-w-3xl mx-auto px-5 pt-12">
      <div className="soft p-8 text-center">
        <i className="ri-checkbox-circle-line text-5xl" />
        <h1 className="font-display text-4xl font-extrabold mt-2">Order #{o.id}</h1>
        <span className={`badge ${o.status} mt-3`}>{statusLabel[o.status]}</span>
      </div>
      <div className="mt-6 rounded-[28px] border border-black/10 p-6">
        {o.order_items.map((i: { id: number; name: string; size: string; qty: number; price: number }) => (
          <div key={i.id} className="flex justify-between py-3 border-b border-black/5 last:border-0">
            <div><div className="font-semibold">{i.name}</div><div className="text-sm text-black/60">Size {i.size} · Qty {i.qty}</div></div>
            <div className="font-semibold">{money(i.price * i.qty)}</div>
          </div>
        ))}
        <div className="flex justify-between pt-4 text-xl font-bold"><span>Total</span><span>{money(o.total)}</span></div>
      </div>
      <div className="mt-4 text-sm text-black/60 px-2">Delivering to {o.name}, {o.address} · Payment ref {o.payment_ref}</div>
      <div className="text-center mt-8"><Link className="btn" href="/account">Go to my vault</Link></div>
    </section>
  )
}
