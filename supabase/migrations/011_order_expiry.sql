-- Pesanan: hapus oleh admin + kedaluwarsa otomatis setelah 15 menit belum bayar.
drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders for delete
  to authenticated using (public.is_admin());

grant delete on public.orders to authenticated;

create or replace function public.expire_unpaid_orders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.orders
    set status = 'Kedaluwarsa',
        payment_status = 'Kedaluwarsa'
  where payment_status = 'Belum dibayar'
    and created_at < now() - interval '15 minutes';
  return 1;
end;
$$;

grant execute on function public.expire_unpaid_orders() to anon, authenticated;
