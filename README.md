# Kaharia – Next.js 16 + Supabase

Next.js 16 (App Router, Turbopack, `proxy.ts`), React 19, Supabase (Auth, Postgres, Storage), Tailwind CSS v4, GSAP, Remix Icon.

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor > paste all of `supabase/schema.sql` > Run. This creates tables, security rules, the order function, the `products` image bucket and sample products.
3. Authentication > Providers > Email: turn **Confirm email** off while testing (or confirm via the email link).
4. Project Settings > API: copy the Project URL and the anon (publishable) key.

## 2. Run locally
```bash
cp .env.example .env.local     # fill in the Supabase URL, key and your UPI id
npm install
npm run dev                    # http://localhost:3000
```
Node 20.9 or newer is required by Next.js 16.

## 3. Make yourself admin
Sign up on `/register` with your admin email, then run in the SQL Editor:
```sql
update profiles set role = 'admin' where email = 'you@example.com';
```
Log in again and you land in `/admin`: add, list and delete products (with photos), see orders, customers, and sales per category (units, customers who bought, revenue).

## Payment QR
No gateway yet. At checkout customers scan a UPI QR generated for the exact amount from `NEXT_PUBLIC_UPI_ID`, then enter the transaction ID. To use your own QR image instead, save it as `public/payment-qr.png` and set `NEXT_PUBLIC_USE_STATIC_QR=true`. In Admin > Orders check the transaction ID and mark the order Paid, Shipped or Delivered (Cancelled puts stock back).

## Deploy
Push to GitHub and import in Vercel. Add the same four environment variables.

## Logo
Replace `public/logo.svg` and edit the wordmark in `src/components/Footer.tsx`.
