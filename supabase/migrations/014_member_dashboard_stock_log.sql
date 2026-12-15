-- Member bisa melihat pesanan sendiri di dashboard
drop policy if exists "orders_self_read" on public.orders;
create policy "orders_self_read" on public.orders for select
  to authenticated using (
    member_id = auth.uid()
    or lower(coalesce(customer_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- Pengurangan stok yang aman terhadap konkurensi
create or replace function public.deduct_product_stock(
  p_id text,
  p_size text,
  p_qty integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
  set stock = jsonb_set(
    coalesce(stock, '{}'::jsonb),
    array[p_size],
    to_jsonb(greatest(0, coalesce((stock ->> p_size)::integer, 0) - greatest(0, p_qty))),
    true
  )
  where id = p_id;
end;
$$;

grant execute on function public.deduct_product_stock(text, text, integer)
  to anon, authenticated;

-- Jejak aktivitas admin
create table if not exists public.admin_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_email text not null,
  action text not null,
  detail jsonb not null default '{}'::jsonb
);

alter table public.admin_logs enable row level security;

drop policy if exists "admin_logs_read" on public.admin_logs;
create policy "admin_logs_read" on public.admin_logs for select
  to authenticated using (
    lower(actor_email) in (
      'runningvelocity.cs@gmail.com',
      'runningvelocuity.cs@gmail.com'
    )
  );

drop policy if exists "admin_logs_insert" on public.admin_logs;
create policy "admin_logs_insert" on public.admin_logs for insert
  to authenticated with check (
    lower(actor_email) in (
      'runningvelocity.cs@gmail.com',
      'runningvelocuity.cs@gmail.com'
    )
  );
