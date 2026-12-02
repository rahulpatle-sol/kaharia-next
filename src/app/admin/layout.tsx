import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/supabase/server'
import { signOut } from '@/app/auth/actions'
import AdminNav from '@/components/AdminNav'

export const metadata = { title: 'Admin' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getSession()
  if (!user) redirect('/login?next=/admin')
  if (profile?.role !== 'admin') redirect('/')
  return (
    <div className="min-h-screen bg-[#f4f4f2]">
      <header className="bg-white border-b border-black/5">
        <div className="max-w-7xl mx-auto px-5 py-3 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.svg" className="h-7" alt="Kaharia" /><span className="badge paid">Admin</span></div>
          <nav className="flex flex-wrap gap-1 text-sm font-semibold items-center">
            <AdminNav />
            <Link href="/" className="pill"><i className="ri-store-2-line mr-1" />View site</Link>
            <form action={signOut}><button className="pill"><i className="ri-logout-box-r-line mr-1" />Log out</button></form>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-5 py-8">{children}</main>
    </div>
  )
}
