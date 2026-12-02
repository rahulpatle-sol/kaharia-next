'use server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type State = { error?: string; ok?: string } | undefined

export async function login(_: State, fd: FormData): Promise<State> {
  const sb = await createClient()
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')).trim().toLowerCase(), password: String(fd.get('password')) })
  if (error) return { error: 'Email or password is incorrect.' }
  const next = String(fd.get('next') || '')
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/account')
}

export async function register(_: State, fd: FormData): Promise<State> {
  const name = String(fd.get('name')).trim(), phone = String(fd.get('phone') || '').trim(), password = String(fd.get('password'))
  const email = String(fd.get('email')).trim().toLowerCase()
  if (!name) return { error: 'Enter your name.' }
  if (password.length < 6) return { error: 'Password needs at least 6 characters.' }
  const sb = await createClient()
  const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name, phone } } })
  if (error) return { error: error.message }
  if (!data.session) return { ok: 'Check your email to confirm your account, then log in.' }
  redirect('/account')
}

export async function signOut() {
  const sb = await createClient()
  await sb.auth.signOut()
  redirect('/')
}
