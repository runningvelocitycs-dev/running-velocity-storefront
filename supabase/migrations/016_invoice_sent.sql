-- Penanda invoice sudah dikirim ke pembeli
alter table public.orders add column if not exists invoice_sent_at timestamptz;
alter table public.orders add column if not exists invoice_sent_to text;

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
