import CheckoutForm from '@/components/CheckoutForm'
import { getSession } from '@/lib/supabase/server'

export const metadata = { title: 'Checkout' }

export default async function Checkout() {
  const { profile } = await getSession()
  return (
    <section className="max-w-6xl mx-auto px-5 pt-10">
      <h1 className="font-display text-5xl md:text-7xl font-extrabold">Checkout</h1>
      <CheckoutForm name={profile?.name ?? ''} phone={profile?.phone ?? ''} />
    </section>
  )
}
