'use client'
import { useCart } from './CartProvider'
import type { Product } from '@/lib/utils'

export default function QuickAdd({ p }: { p: Product }) {
  const { add } = useCart()
  const first = p.sizes.split(',')[0].trim()
  return (
    <button
      disabled={p.stock < 1}
      onClick={() => add({ id: p.id, name: p.name, price: p.price, size: first, qty: 1, image_path: p.image_path })}
      className="w-full bg-white/95 backdrop-blur rounded-full py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-black hover:text-white transition disabled:opacity-50"
    >
      <i className="ri-shopping-bag-3-line" />{p.stock < 1 ? 'Sold out' : 'Add to cart'}
    </button>
  )
}
