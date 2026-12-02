import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getSession } from '@/lib/supabase/server'
import type { Category } from '@/lib/utils'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { sb, user, profile } = await getSession()
  const { data } = await sb.from('categories').select('*').order('id')
  const cats = (data ?? []) as Category[]
  return (
    <>
      <Header cats={cats} user={!!user} isAdmin={profile?.role === 'admin'} />
      <main>{children}</main>
      <Footer cats={cats} />
    </>
  )
}
