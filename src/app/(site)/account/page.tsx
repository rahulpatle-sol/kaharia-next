import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/supabase/server'
import { signOut } from '@/app/auth/actions'
import { money } from '@/lib/utils'

export const metadata = { title: 'My vault' }

export default async function Account() {
  const { sb, user, profile } = await getSession()
  if (!user) redirect('/login')
  if (profile?.role === 'admin') redirect('/admin')
  const { data: orders } = await sb.from('orders').select('*, order_items(qty)').eq('user_id', user.id).order('id', { ascending: false })
  const spent = (orders ?? []).reduce((s, o) => s + (o.status === 'cancelled' ? 0 : o.total), 0)
  return (
    <section className="max-w-5xl mx-auto px-5 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-display text-5xl md:text-7xl font-extrabold">My vault</h1><p className="text-black/60 mt-2">Hi {profile?.name}, {user.email}</p></div>
        <form action={signOut}><button className="btn btn-light"><i className="ri-logout-box-r-line" />Log out</button></form>
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        <div className="soft p-6"><div className="text-black/60 text-sm">Orders</div><div className="font-display text-4xl font-extrabold">{orders?.length ?? 0}</div></div>
        <div className="soft p-6"><div className="text-black/60 text-sm">Total spent</div><div className="font-display text-4xl font-extrabold">{money(spent)}</div></div>
        <Link href="/cart" className="soft p-6 hover:bg-black hover:text-white transition"><div className="opacity-60 text-sm">Your cart</div><div className="font-display text-4xl font-extrabold">View</div></Link>
      </div>
      <h2 className="font-display text-3xl font-bold mt-12 mb-4">Order history</h2>
      {!orders?.length ? (
        <div className="soft p-10 text-center">No orders yet. <Link className="underline font-semibold" href="/shop">Find something to wear</Link></div>
      ) : orders.map((o) => (
        <Link key={o.id} href={`/orders/${o.id}`} className="flex items-center justify-between gap-4 rounded-[24px] border border-black/10 p-5 mb-3 hover:bg-[#f4f4f2] transition">
          <div><div className="font-semibold">Order #{o.id}</div><div className="text-sm text-black/60">{new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · {o.order_items.reduce((s: number, i: { qty: number }) => s + i.qty, 0)} items</div></div>
          <div className="text-right"><div className="font-bold">{money(o.total)}</div><span className={`badge ${o.status}`}>{o.status}</span></div>
        </Link>
      ))}
    </section>
  )
}
