'use client'
import { useState } from 'react'
import { useCart } from './CartProvider'
import type { Product } from '@/lib/utils'

export default function AddToCart({ p }: { p: Product }) {
  const sizes = p.sizes.split(',').map((s) => s.trim()).filter(Boolean)
  const [size, setSize] = useState(sizes[0])
  const [qty, setQty] = useState(1)
  const { add } = useCart()
  return (
    <div className="mt-8">
      <div className="label">Size</div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => (
          <label key={s} className="size-opt"><input type="radio" name="size" checked={size === s} onChange={() => setSize(s)} /><span>{s}</span></label>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <input type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(10, +e.target.value || 1)))} className="input w-24 text-center" aria-label="Quantity" />
        <button className="btn flex-1 md:flex-none md:px-12" disabled={p.stock < 1}
          onClick={() => add({ id: p.id, name: p.name, price: p.price, size, qty, image_path: p.image_path })}>
          <i className="ri-shopping-bag-3-line" />{p.stock < 1 ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
      {p.stock > 0 && p.stock < 6 && <p className="mt-3 text-sm font-semibold">Only {p.stock} left</p>}
    </div>
  )
}
