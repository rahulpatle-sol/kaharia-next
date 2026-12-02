'use client'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

export type CartItem = { id: number; name: string; price: number; size: string; qty: number; image_path: string | null }
type Ctx = {
  items: CartItem[]; ready: boolean; count: number; total: number
  add: (i: CartItem) => void; setQty: (id: number, size: string, qty: number) => void
  remove: (id: number, size: string) => void; clear: () => void
}
const CartCtx = createContext<Ctx | null>(null)
export const useCart = () => useContext(CartCtx) as Ctx

export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('kaharia-cart') || '[]')) } catch {}
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem('kaharia-cart', JSON.stringify(items)) }, [items, ready])

  const add = useCallback((i: CartItem) => {
    setItems((prev) => {
      const hit = prev.find((x) => x.id === i.id && x.size === i.size)
      if (hit) return prev.map((x) => (x === hit ? { ...x, qty: Math.min(10, x.qty + i.qty) } : x))
      return [...prev, { ...i, qty: Math.min(10, i.qty) }]
    })
    setToast(`${i.name} added to cart`)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 2400)
  }, [])
  const setQty = (id: number, size: string, qty: number) =>
    setItems((p) => (qty < 1 ? p.filter((x) => !(x.id === id && x.size === size)) : p.map((x) => (x.id === id && x.size === size ? { ...x, qty: Math.min(10, qty) } : x))))
  const remove = (id: number, size: string) => setItems((p) => p.filter((x) => !(x.id === id && x.size === size)))
  const clear = () => setItems([])
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.qty * i.price, 0)

  return (
    <CartCtx.Provider value={{ items, ready, count, total, add, setQty, remove, clear }}>
      {children}
      {toast && <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-black text-white px-5 py-3 rounded-full text-sm font-semibold shadow-lg">{toast}</div>}
    </CartCtx.Provider>
  )
}
