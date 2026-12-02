'use server'
import { createClient } from '@/lib/supabase/server'

export async function placeOrder(
  items: { id: number; size: string; qty: number }[],
  d: { name: string; phone: string; address: string; ref: string },
): Promise<{ error?: string; orderId?: number }> {
  const name = d.name.trim(), phone = d.phone.trim(), address = d.address.trim(), ref = d.ref.trim().toUpperCase()
  if (!items.length) return { error: 'Your cart is empty.' }
  if (!name || !/^[0-9+\- ]{10,15}$/.test(phone)) return { error: 'Enter your name and a valid phone number.' }
  if (address.length < 10) return { error: 'Enter your full delivery address.' }
  if (!/^[A-Z0-9]{8,24}$/.test(ref)) return { error: 'Enter the UPI transaction ID from your payment app (8 to 24 letters or numbers).' }
  const sb = await createClient()
  const clean = items.map((i) => ({ id: Number(i.id), size: String(i.size).slice(0, 20), qty: Math.max(1, Math.min(10, Number(i.qty))) }))
  const { data, error } = await sb.rpc('place_order', { p_items: clean, p_name: name, p_phone: phone, p_address: address, p_ref: ref })
  if (error) return { error: error.code === '23505' ? 'That transaction ID was already used on another order.' : error.message }
  return { orderId: data as number }
}
