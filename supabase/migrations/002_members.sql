-- Member Runners Velocity + nama penerima + diskon ongkir 50%
-- Jalankan setelah schema.sql dan migrations/001_payment_flow.sql.

create sequence if not exists public.members_number_seq start with 1;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  member_number integer not null default nextval('public.members_number_seq'),
  full_name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.members (user_id, full_name, email, phone)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'phone'
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_member();

alter table public.members enable row level security;

drop policy if exists "members_self_read" on public.members;
create policy "members_self_read" on public.members for select
to authenticated using (user_id = auth.uid());

drop policy if exists "members_admin_read" on public.members;
create policy "members_admin_read" on public.members for select
to authenticated using (public.is_admin());

drop policy if exists "members_self_update" on public.members;
create policy "members_self_update" on public.members for update
to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, update on public.members to authenticated;
grant usage on sequence public.members_number_seq to authenticated;

-- Data penerima & member pada pesanan
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists member_number integer;
alter table public.orders add column if not exists member_id uuid;
alter table public.orders add column if not exists shipping_discount integer not null default 0;

drop view if exists public.orders_public;
create view public.orders_public as
select
  code,
  customer_name,
  customer_email,
  phone,
  address,
  items,
  subtotal,
  shipping,
  discount,
  shipping_discount,
  total,
  payment_method,
  status,
  payment_status,
  shipping_courier,
  shipping_service,
  shipping_insurance,
  member_number,
  created_at
from public.orders;

grant select on public.orders_public to anon, authenticated;

create index if not exists idx_members_number on public.members (member_number);
create index if not exists idx_orders_member_number on public.orders (member_number);
