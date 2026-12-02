import { createClient } from '@/lib/supabase/server'
import { addProduct, deleteProduct } from '../actions'
import { imgUrl, money, type Category, type Product } from '@/lib/utils'

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await searchParams
  const sb = await createClient()
  const [{ data: cats }, { data }] = await Promise.all([
    sb.from('categories').select('*').order('id'),
    sb.from('products').select('*, categories(name,slug)').order('id', { ascending: false }),
  ])
  const list = (data ?? []) as unknown as Product[]
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold mb-6">Products</h1>
      {sp.ok && <div className="mb-4 rounded-2xl bg-black text-white px-5 py-3 font-semibold">{sp.ok}</div>}
      {sp.error && <div className="mb-4 rounded-2xl bg-red-50 text-red-700 px-5 py-3 font-semibold">{sp.error}</div>}
      <form action={addProduct} className="bg-white rounded-[28px] p-6 grid md:grid-cols-4 gap-4">
        <div className="md:col-span-2"><label className="label">Name</label><input className="input" name="name" required /></div>
        <div><label className="label">Category</label><select className="input" name="category_id">{(cats as Category[] | null)?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="label">Stock</label><input className="input" type="number" name="stock" defaultValue={20} min={0} /></div>
        <div><label className="label">Price (₹)</label><input className="input" type="number" name="price" required min={1} /></div>
        <div><label className="label">MRP (₹)</label><input className="input" type="number" name="mrp" min={1} /></div>
        <div className="md:col-span-2"><label className="label">Sizes (comma separated)</label><input className="input" name="sizes" defaultValue="S,M,L,XL" /></div>
        <div className="md:col-span-3"><label className="label">Description</label><textarea className="input" name="description" rows={2} /></div>
        <div><label className="label">Photo</label><input className="input p-2.5" type="file" name="image" accept="image/png,image/jpeg,image/webp" /></div>
        <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="featured" className="w-5 h-5 accent-black" /> Show on home page</label>
        <div className="md:col-span-3 text-right"><button className="btn"><i className="ri-add-line" />Add product</button></div>
      </form>
      <div className="bg-white rounded-[28px] mt-6 p-3 overflow-x-auto">
        <table className="t"><thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>{list.map((p) => {
            const im = imgUrl(p.image_path)
            return (
              <tr key={p.id}>
                <td className="w-16"><div className="w-12 h-14 rounded-xl bg-[#f4f4f2] overflow-hidden grid place-items-center text-black/30">{/* eslint-disable-next-line @next/next/no-img-element */}{im ? <img src={im} className="w-full h-full object-cover" alt="" /> : <i className="ri-t-shirt-line" />}</div></td>
                <td className="font-semibold">{p.name} {p.featured && <span className="badge">Featured</span>}</td>
                <td>{p.categories?.name}</td><td>{money(p.price)}</td><td>{p.stock}</td>
                <td className="text-right"><form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><button className="pill"><i className="ri-delete-bin-line" /> Delete</button></form></td>
              </tr>
            )
          })}</tbody></table>
      </div>
    </>
  )
}
