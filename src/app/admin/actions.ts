'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const back = (kind: 'ok' | 'error', msg: string): never => redirect(`/admin/products?${kind}=${encodeURIComponent(msg)}`)

export async function addProduct(fd: FormData) {
  const sb = await createClient() // row level security only lets admins write
  const name = String(fd.get('name') || '').trim()
  const price = Number(fd.get('price')), mrp = Math.max(price, Number(fd.get('mrp')) || 0)
  if (!name || !(price > 0)) back('error', 'Name and price are required.')
  let image_path: string | null = null
  const file = fd.get('image') as File | null
  if (file && file.size > 0) {
    if (file.size > 3 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) back('error', 'Image must be a JPG, PNG or WEBP under 3 MB.')
    const ext = file!.type.split('/')[1].replace('jpeg', 'jpg')
    image_path = `${crypto.randomUUID()}.${ext}`
    const up = await sb.storage.from('products').upload(image_path, file!, { contentType: file!.type })
    if (up.error) back('error', up.error.message)
  }
  const { error } = await sb.from('products').insert({
    category_id: Number(fd.get('category_id')), name, description: String(fd.get('description') || '').trim(),
    price, mrp, sizes: String(fd.get('sizes') || '').trim() || 'S,M,L,XL', stock: Math.max(0, Number(fd.get('stock')) || 0),
    featured: fd.get('featured') === 'on', image_path,
  })
  if (error) back('error', error.message)
  revalidatePath('/', 'layout')
  back('ok', 'Product added')
}

export async function deleteProduct(fd: FormData) {
  const sb = await createClient()
  const id = Number(fd.get('id'))
  const { data } = await sb.from('products').select('image_path').eq('id', id).maybeSingle()
  const { error } = await sb.from('products').delete().eq('id', id)
  if (error) back('error', error.message)
  if (data?.image_path) await sb.storage.from('products').remove([data.image_path])
  revalidatePath('/', 'layout')
  back('ok', 'Product deleted')
}

export async function setOrderStatus(fd: FormData) {
  const sb = await createClient()
  await sb.rpc('admin_set_status', { p_id: Number(fd.get('id')), p_status: String(fd.get('status')) })
  revalidatePath('/admin', 'layout')
}
