-- Kaharia schema. Paste this whole file into Supabase > SQL Editor > Run.

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text,
  phone text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);
create table if not exists categories (
  id bigint generated always as identity primary key,
  name text not null, slug text not null unique, tagline text
);
create table if not exists products (
  id bigint generated always as identity primary key,
  category_id bigint not null references categories(id),
  name text not null, description text,
  price int not null check (price > 0), mrp int not null,
  sizes text not null default 'S,M,L,XL',
  stock int not null default 20 check (stock >= 0),
  featured boolean not null default false,
  image_path text,
  created_at timestamptz not null default now()
);
create table if not exists orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles(id),
  total int not null default 0,
  status text not null default 'pending' check (status in ('pending','paid','shipped','delivered','cancelled')),
  payment_ref text not null unique,
  name text not null, phone text not null, address text not null,
  created_at timestamptz not null default now()
);
create table if not exists order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references orders(id) on delete cascade,
  product_id bigint, -- no foreign key, so order history survives product deletion
  name text not null, price int not null, qty int not null, size text
);
create index if not exists order_items_order_idx on order_items(order_id);

-- Create a profile for every new auth user
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, email, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'name',''), new.email, nullif(new.raw_user_meta_data->>'phone',''));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create or replace function is_admin() returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Row level security
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "profiles read own or admin" on profiles for select using (id = auth.uid() or is_admin());
create policy "categories public read" on categories for select using (true);
create policy "categories admin write" on categories for all using (is_admin()) with check (is_admin());
create policy "products public read" on products for select using (true);
create policy "products admin insert" on products for insert with check (is_admin());
create policy "products admin update" on products for update using (is_admin());
create policy "products admin delete" on products for delete using (is_admin());
create policy "orders read own or admin" on orders for select using (user_id = auth.uid() or is_admin());
create policy "order items read own or admin" on order_items for select
  using (is_admin() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));

-- Place an order: prices and stock are checked on the server, never trusted from the browser
create or replace function place_order(p_items jsonb, p_name text, p_phone text, p_address text, p_ref text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_order bigint; v_total int := 0; it jsonb; prod products%rowtype; q int;
begin
  if v_uid is null then raise exception 'Please log in to place an order.'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'Your cart is empty.'; end if;
  insert into orders (user_id, total, payment_ref, name, phone, address)
  values (v_uid, 0, upper(trim(p_ref)), p_name, p_phone, p_address) returning id into v_order;
  for it in select * from jsonb_array_elements(p_items) loop
    q := least(greatest((it->>'qty')::int, 1), 10);
    select * into prod from products where id = (it->>'id')::bigint for update;
    if not found or prod.stock < q then
      raise exception '% does not have enough stock.', coalesce(prod.name, 'An item');
    end if;
    update products set stock = stock - q where id = prod.id;
    insert into order_items (order_id, product_id, name, price, qty, size) values (v_order, prod.id, prod.name, prod.price, q, it->>'size');
    v_total := v_total + prod.price * q;
  end loop;
  update orders set total = v_total where id = v_order;
  update profiles set phone = coalesce(phone, p_phone) where id = v_uid;
  return v_order;
end $$;
grant execute on function place_order(jsonb, text, text, text, text) to authenticated;

-- Admin: change order status (cancelling puts stock back)
create or replace function admin_set_status(p_id bigint, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare old text;
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  select status into old from orders where id = p_id;
  if old is null then return; end if;
  if p_status = 'cancelled' and old <> 'cancelled' then
    update products p set stock = p.stock + oi.qty from order_items oi where oi.order_id = p_id and oi.product_id = p.id;
  end if;
  update orders set status = p_status where id = p_id;
end $$;
grant execute on function admin_set_status(bigint, text) to authenticated;

-- Admin: sales by category (products, units sold, customers who bought, revenue)
create or replace function admin_category_stats()
returns table (name text, products bigint, units bigint, buyers bigint, revenue bigint)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  return query
  select c.name::text, count(distinct p.id),
    coalesce(sum(case when o.id is not null then oi.qty else 0 end), 0)::bigint,
    count(distinct o.user_id),
    coalesce(sum(case when o.id is not null then oi.price * oi.qty else 0 end), 0)::bigint
  from categories c
  left join products p on p.category_id = c.id
  left join order_items oi on oi.product_id = p.id
  left join orders o on o.id = oi.order_id and o.status <> 'cancelled'
  group by c.id order by c.id;
end $$;
grant execute on function admin_category_stats() to authenticated;

-- Product photos bucket (public read, admin write)
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict (id) do nothing;
create policy "product images public read" on storage.objects for select using (bucket_id = 'products');
create policy "product images admin insert" on storage.objects for insert with check (bucket_id = 'products' and is_admin());
create policy "product images admin delete" on storage.objects for delete using (bucket_id = 'products' and is_admin());

-- Sample data
insert into categories (name, slug, tagline) values
  ('Kids','kids','Soft, tough and made to play in'),
  ('Men','men','Everyday fits that last'),
  ('Women','women','Comfort first, style always'),
  ('Elders','elders','Easy to wear, easy to love')
on conflict (slug) do nothing;

insert into products (category_id, name, description, price, mrp, sizes, featured, stock)
select c.id, v.name, v.descr, v.price, v.mrp, v.sizes, v.feat, 25
from (values
  ('kids','Cotton Play Set','Soft cotton tee and shorts set for all-day play.',699,899,'2-3Y,4-5Y,6-7Y,8-9Y',true),
  ('kids','Denim Dungaree','Sturdy denim dungaree with adjustable straps.',849,1099,'2-3Y,4-5Y,6-7Y,8-9Y',true),
  ('kids','Printed Tee Pack of 3','Three breathable tees in playful prints.',499,649,'2-3Y,4-5Y,6-7Y,8-9Y',false),
  ('men','Linen Shirt','Lightweight linen shirt, easy to dress up or down.',1299,1599,'S,M,L,XL',true),
  ('men','Everyday Polo','Combed cotton polo with a relaxed fit.',799,999,'S,M,L,XL',true),
  ('men','Straight Chinos','Stretch chinos that hold their shape.',1499,1899,'S,M,L,XL',false),
  ('women','Cotton Kurta','Straight-cut kurta in breathable cotton.',1199,1499,'S,M,L,XL',true),
  ('women','Wrap Midi Dress','Flowing wrap dress with a flattering fall.',1899,2399,'S,M,L,XL',true),
  ('women','Palazzo Set','Matching top and palazzo, made for long days.',999,1299,'S,M,L,XL',false),
  ('elders','Soft Kurta Pyjama','Ultra-soft cotton set with an easy waistband.',1099,1399,'M,L,XL,XXL',true),
  ('elders','Easy-Wear Cardigan','Front-button cardigan, warm without the weight.',1399,1699,'M,L,XL,XXL',false),
  ('elders','Comfort Fit Pants','Elastic-waist pants with deep pockets.',899,1099,'M,L,XL,XXL',false)
) as v(slug, name, descr, price, mrp, sizes, feat)
join categories c on c.slug = v.slug;
