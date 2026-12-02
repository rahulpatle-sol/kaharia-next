export const money = (n: number) => '₹' + Number(n).toLocaleString('en-IN')
export const imgUrl = (p?: string | null) =>
  p ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/products/${p}` : null
export const catIcon = (slug?: string) =>
  ({ kids: 'ri-bear-smile-line', men: 'ri-men-line', women: 'ri-women-line', elders: 'ri-hand-heart-line' } as Record<string, string>)[slug ?? ''] ?? 'ri-t-shirt-line'

export type Category = { id: number; name: string; slug: string; tagline: string | null }
export type Product = {
  id: number; category_id: number; name: string; description: string | null
  price: number; mrp: number; sizes: string; stock: number; featured: boolean; image_path: string | null
  categories?: { name: string; slug: string } | null
}
export const statusLabel: Record<string, string> = {
  pending: 'Payment under review', paid: 'Payment confirmed', shipped: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled',
}
