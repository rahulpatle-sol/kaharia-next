'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { useCart } from './CartProvider'
import { placeOrder } from '@/app/(site)/checkout/actions'
import { money } from '@/lib/utils'

export default function CheckoutForm({ name, phone }: { name: string; phone: string }) {
  const { items, ready, total, clear } = useCart()
  const router = useRouter()
  const [err, setErr] = useState('')
  const [pending, start] = useTransition()
  const upi = `upi://pay?pa=${encodeURIComponent(process.env.NEXT_PUBLIC_UPI_ID || 'yourupi@bank')}&pn=${encodeURIComponent(process.env.NEXT_PUBLIC_UPI_NAME || 'Kaharia')}&am=${total}&cu=INR&tn=${encodeURIComponent('Kaharia order')}`
  const staticQr = process.env.NEXT_PUBLIC_USE_STATIC_QR === 'true'

  if (ready && items.length === 0)
    return <div className="soft p-12 text-center mt-8"><div className="font-display text-3xl font-bold">Your cart is empty</div><Link href="/shop" className="btn mt-6">Start shopping</Link></div>

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    start(async () => {
      const r = await placeOrder(items.map((i) => ({ id: i.id, size: i.size, qty: i.qty })), {
        name: String(f.get('name')), phone: String(f.get('phone')), address: String(f.get('address')), ref: String(f.get('ref')),
      })
      if (r.error) return setErr(r.error)
      clear(); router.push(`/orders/${r.orderId}`)
    })
  }

  return (
    <>
      {err && <div className="mt-6 rounded-2xl bg-red-50 text-red-700 px-5 py-3 font-semibold">{err}</div>}
      <form onSubmit={submit} className="mt-8 grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="font-display text-2xl font-bold">Delivery details</div>
          <div><label className="label">Full name</label><input className="input" name="name" defaultValue={name} required /></div>
          <div><label className="label">Phone</label><input className="input" name="phone" defaultValue={phone} required /></div>
          <div><label className="label">Address</label><textarea className="input" name="address" rows={4} required /></div>
        </div>
        <div className="soft p-7 text-center">
          <div className="font-display text-2xl font-bold">Pay {money(total)} with UPI</div>
          <p className="text-sm text-black/60 mt-1">Scan with any UPI app, then enter the transaction ID.</p>
          <div className="mt-5 inline-block bg-white p-4 rounded-3xl">
            {staticQr
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src="/payment-qr.png" alt="Payment QR" className="w-56 h-56 object-contain" />
              : <QRCodeSVG value={upi} size={220} />}
          </div>
          {staticQr && <p className="text-sm mt-3 font-semibold">Enter exactly {money(total)} while paying.</p>}
          <div className="text-left mt-5"><label className="label">UPI transaction ID</label><input className="input" name="ref" placeholder="e.g. 412345678901" required /></div>
          <button className="btn w-full mt-4" disabled={pending}>{pending ? 'Placing order…' : 'Place order'}</button>
          <p className="text-xs text-black/50 mt-3">Orders are confirmed after we verify the payment.</p>
        </div>
      </form>
    </>
  )
}
