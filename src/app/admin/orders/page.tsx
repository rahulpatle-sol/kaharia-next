import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { setOrderStatus } from '../actions'
import { money } from '@/lib/utils'

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled']
type Item = { id: number; name: string; size: string; qty: number; price: number }

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const sb = await createClient()
  let q = sb.from('orders').select('*, order_items(*), profiles(email)').order('id', { ascending: false })
  if (status && STATUSES.includes(status)) q = q.eq('status', status)
  const { data } = await q
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold mb-4">Orders</h1>
      <div className="flex flex-wrap gap-2 mb-5">
        <Link className={`pill ${!status ? 'on' : ''}`} href="/admin/orders">All</Link>
        {STATUSES.map((s) => <Link key={s} className={`pill ${status === s ? 'on' : ''}`} href={`/admin/orders?status=${s}`}>{s[0].toUpperCase() + s.slice(1)}</Link>)}
      </div>
      {!data?.length && <div className="bg-white rounded-[28px] p-10 text-center text-black/60">No orders here yet.</div>}
      {data?.map((o) => (
        <details key={o.id} className="bg-white rounded-[24px] p-5 mb-3">
          <summary className="cursor-pointer flex flex-wrap items-center justify-between gap-3 list-none">
            <div><span className="font-bold">#{o.id}</span> <span className="text-black/60">· {o.name} · {new Date(o.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></div>
            <div className="flex items-center gap-3"><span className="font-bold">{money(o.total)}</span><span className={`badge ${o.status}`}>{o.status}</span><i className="ri-arrow-down-s-line" /></div>
          </summary>
          <div className="grid md:grid-cols-2 gap-6 mt-5 pt-5 border-t border-black/5 text-sm">
            <div>{o.order_items.map((i: Item) => <div key={i.id} className="flex justify-between py-1"><span>{i.name} ({i.size}) × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>)}</div>
            <div className="space-y-1">
              <div><b>Payment ref:</b> {o.payment_ref}</div>
              <div><b>Customer:</b> {o.name} · {o.phone} · {(o.profiles as { email: string } | null)?.email}</div>
              <div><b>Address:</b> {o.address}</div>
              <form action={setOrderStatus} className="flex gap-2 pt-3">
                <input type="hidden" name="id" value={o.id} />
                <select name="status" defaultValue={o.status} className="input py-2 w-40">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <button className="btn py-2">Update</button>
              </form>
            </div>
          </div>
        </details>
      ))}
    </>
  )
}
