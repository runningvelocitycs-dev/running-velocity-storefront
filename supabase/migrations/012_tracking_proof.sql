-- Nomor resi pesanan dan bukti pembayaran QRIS
alter table public.orders add column if not exists tracking_code text;
alter table public.payment_confirmations add column if not exists proof_url text;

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
  tracking_code,
  member_number,
  created_at
from public.orders;

grant select on public.orders_public to anon, authenticated;

-- Bucket untuk foto bukti pembayaran (dibaca publik, di-upload member)
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

drop policy if exists "payment_proofs_public_read" on storage.objects;
create policy "payment_proofs_public_read" on storage.objects for select
  to anon, authenticated using (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_member_upload" on storage.objects;
create policy "payment_proofs_member_upload" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'payment-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
