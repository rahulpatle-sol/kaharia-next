'use client'
import Link from 'next/link'
import { useCart } from './CartProvider'

export default function CartButton() {
  const { count } = useCart()
  return (
    <Link href="/cart" className="icon-btn relative" title="Cart">
      <i className="ri-shopping-bag-3-line" />
      {count > 0 && <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] font-bold rounded-full w-5 h-5 grid place-items-center">{count}</span>}
    </Link>
  )
}
