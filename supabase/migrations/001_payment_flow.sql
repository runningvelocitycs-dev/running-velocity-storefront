-- Migrasi alur pembayaran QRIS + konfirmasi admin
-- Jalankan di Supabase SQL Editor setelah schema.sql.

-- 1. Status pembayaran pada pesanan
alter table public.orders
  add column if not exists payment_status text not null default 'Belum dibayar';

alter table public.orders
  add column if not exists shipping_courier text not null default 'JNE';

alter table public.orders
  add column if not exists shipping_service text not null default 'Reguler';

alter table public.orders
  add column if not exists shipping_insurance boolean not null default false;

-- 2. Data konfirmasi pembayaran dari pembeli (wajib menyertakan ID pesanan)
create table if not exists public.payment_confirmations (
  id uuid primary key default gen_random_uuid(),
  order_code text not null,
  payer_name text,
  amount integer not null default 0,
  note text,
  status text not null default 'Menunggu verifikasi admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_payment_confirmations_updated_at on public.payment_confirmations;
create trigger trg_payment_confirmations_updated_at
before update on public.payment_confirmations
for each row execute function public.set_updated_at();

-- 3. View pesanan yang aman dibaca pembeli lewat ID pesanan
drop view if exists public.orders_public;
create view public.orders_public as
select
  code,
  customer_email,
  phone,
  address,
  items,
  subtotal,
  shipping,
  discount,
  total,
  payment_method,
  status,
  payment_status,
  shipping_courier,
  shipping_service,
  shipping_insurance,
  created_at
from public.orders;

grant select on public.orders_public to anon, authenticated;

-- 4. RLS tabel konfirmasi pembayaran
alter table public.payment_confirmations enable row level security;

drop policy if exists "payment_confirmations_public_insert" on public.payment_confirmations;
create policy "payment_confirmations_public_insert"
on public.payment_confirmations for insert
to anon, authenticated
with check (true);

drop policy if exists "payment_confirmations_admin_read" on public.payment_confirmations;
create policy "payment_confirmations_admin_read"
on public.payment_confirmations for select
to authenticated
using (public.is_admin());

drop policy if exists "payment_confirmations_admin_update" on public.payment_confirmations;
create policy "payment_confirmations_admin_update"
on public.payment_confirmations for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

grant insert on public.payment_confirmations to anon, authenticated;
grant select, update on public.payment_confirmations to authenticated;

create index if not exists idx_payment_confirmations_order_code
  on public.payment_confirmations (order_code);
create index if not exists idx_payment_confirmations_created_at
  on public.payment_confirmations (created_at desc);
