import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Bricolage_Grotesque, Figtree } from 'next/font/google'
import 'remixicon/fonts/remixicon.css'
import './globals.css'
import CartProvider from '@/components/CartProvider'
import PageAnim from '@/components/PageAnim'

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', weight: ['500', '700', '800'] })
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })

export const metadata: Metadata = {
  title: { default: 'Kaharia · Clothing for every age', template: '%s · Kaharia' },
  description: 'Clothing for kids, men, women and elders.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body className="bg-white text-black font-sans antialiased">
        <CartProvider>
          {children}
          <Suspense fallback={null}><PageAnim /></Suspense>
        </CartProvider>
      </body>
    </html>
  )
}
