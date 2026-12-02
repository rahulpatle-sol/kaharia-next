import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { money } from '@/lib/utils'

export default async function Dashboard() {
  const sb = await createClient()
  const [cust, orders, prods, stats, recent, newc] = await Promise.all([
    sb.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'user'),
    sb.from('orders').select('total,status'),
    sb.from('products').select('*', { count: 'exact', head: true }),
    sb.rpc('admin_category_stats'),
    sb.from('orders').select('id,total,status,name').order('id', { ascending: false }).limit(6),
    sb.from('profiles').select('name,email,created_at').eq('role', 'user').order('created_at', { ascending: false }).limit(5),
  ])
  const o = orders.data ?? []
  const revenue = o.filter((x) => ['paid', 'shipped', 'delivered'].includes(x.status)).reduce((s, x) => s + x.total, 0)
  const cards: [string, string | number][] = [
    ['Customers', cust.count ?? 0], ['Orders', o.length], ['Awaiting payment check', o.filter((x) => x.status === 'pending').length],
    ['Revenue', money(revenue)], ['Products', prods.count ?? 0],
  ]
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map(([k, v]) => <div key={k} className="bg-white rounded-[24px] p-5"><div className="text-sm text-black/60">{k}</div><div className="font-display text-3xl font-extrabold mt-1">{v}</div></div>)}
      </div>
      <div className="bg-white rounded-[28px] mt-6 p-3 overflow-x-auto">
        <div className="font-display text-xl font-bold px-3 pt-3">Sales by category</div>
        <table className="t"><thead><tr><th>Category</th><th>Products</th><th>Units sold</th><th>Customers who bought</th><th>Revenue</th></tr></thead>
          <tbody>{(stats.data ?? []).map((c: { name: string; products: number; units: number; buyers: number; revenue: number }) => (
            <tr key={c.name}><td className="font-semibold">{c.name}</td><td>{c.products}</td><td>{c.units}</td><td>{c.buyers}</td><td>{money(c.revenue)}</td></tr>
          ))}</tbody></table>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white rounded-[28px] p-3 overflow-x-auto"><div className="font-display text-xl font-bold px-3 pt-3">Latest orders</div>
          <table className="t"><tbody>
            {(recent.data ?? []).map((r) => <tr key={r.id}><td>#{r.id}</td><td>{r.name}</td><td>{money(r.total)}</td><td><span className={`badge ${r.status}`}>{r.status}</span></td></tr>)}
            {!recent.data?.length && <tr><td className="text-black/50">No orders yet</td></tr>}
          </tbody></table>
          <Link className="pill m-3 inline-block" href="/admin/orders">All orders</Link></div>
        <div className="bg-white rounded-[28px] p-3 overflow-x-auto"><div className="font-display text-xl font-bold px-3 pt-3">New customers</div>
          <table className="t"><tbody>
            {(newc.data ?? []).map((c) => <tr key={c.email}><td>{c.name}</td><td>{c.email}</td><td>{new Date(c.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td></tr>)}
            {!newc.data?.length && <tr><td className="text-black/50">No customers yet</td></tr>}
          </tbody></table>
          <Link className="pill m-3 inline-block" href="/admin/customers">All customers</Link></div>
      </div>
    </>
  )
}
