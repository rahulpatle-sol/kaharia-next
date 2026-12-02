'use client'
import Link from 'next/link'
import { useActionState } from 'react'
import { login, register } from '@/app/auth/actions'

export default function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const [state, action, pending] = useActionState(mode === 'login' ? login : register, undefined)
  const reg = mode === 'register'
  return (
    <section className="max-w-md mx-auto px-5 pt-14">
      <h1 data-hero className="font-display text-5xl font-extrabold">{reg ? 'Create your account' : 'Welcome back'}</h1>
      {state?.error && <div className="mt-5 rounded-2xl bg-red-50 text-red-700 px-5 py-3 font-semibold">{state.error}</div>}
      {state?.ok && <div className="mt-5 rounded-2xl bg-black text-white px-5 py-3 font-semibold">{state.ok}</div>}
      <form action={action} data-hero className="mt-8 space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        {reg && <div><label className="label">Full name</label><input className="input" name="name" required /></div>}
        <div><label className="label">Email</label><input className="input" type="email" name="email" required /></div>
        {reg && <div><label className="label">Phone (optional)</label><input className="input" name="phone" /></div>}
        <div><label className="label">Password</label><input className="input" type="password" name="password" required minLength={6} /></div>
        <button className="btn w-full" disabled={pending}>{pending ? 'Please wait…' : reg ? 'Sign up' : 'Log in'}</button>
      </form>
      <p className="mt-6 text-center text-black/60">
        {reg ? <>Already a member? <Link className="font-semibold text-black underline" href="/login">Log in</Link></> : <>New here? <Link className="font-semibold text-black underline" href="/register">Create an account</Link></>}
      </p>
    </section>
  )
}
