import { createClient } from '@/lib/supabase/server'
import { money } from '@/lib/utils'

export default async function Customers() {
  const sb = await createClient()
  const [{ data: people }, { data: orders }] = await Promise.all([
    sb.from('profiles').select('*').eq('role', 'user').order('created_at', { ascending: false }),
    sb.from('orders').select('user_id,total,status'),
  ])
  const agg = new Map<string, { n: number; spent: number }>()
  orders?.forEach((o) => {
    const a = agg.get(o.user_id) ?? { n: 0, spent: 0 }
    a.n += 1; if (o.status !== 'cancelled') a.spent += o.total
    agg.set(o.user_id, a)
  })
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold mb-6">Customers</h1>
      <div className="bg-white rounded-[28px] p-3 overflow-x-auto">
        <table className="t"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Joined</th></tr></thead>
          <tbody>
            {people?.map((r) => { const a = agg.get(r.id); return (
              <tr key={r.id}><td className="font-semibold">{r.name}</td><td>{r.email}</td><td>{r.phone}</td><td>{a?.n ?? 0}</td><td>{money(a?.spent ?? 0)}</td><td>{new Date(r.created_at).toLocaleDateString('en-IN')}</td></tr>
            )})}
            {!people?.length && <tr><td colSpan={6} className="text-black/50">No customers yet.</td></tr>}
          </tbody></table>
      </div>
    </>
  )
}
