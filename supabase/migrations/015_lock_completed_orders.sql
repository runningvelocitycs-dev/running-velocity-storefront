-- Pesanan yang sudah Selesai tidak bisa diubah lagi, kecuali dihapus.
create or replace function public.lock_completed_order()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'Selesai' then
    raise exception 'Pesanan % sudah selesai dan tidak bisa diubah lagi', old.code;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_lock_completed_order on public.orders;
create trigger trg_lock_completed_order
before update on public.orders
for each row execute function public.lock_completed_order();
