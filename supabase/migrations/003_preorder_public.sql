-- Pre-order bisa dilihat pembeli lewat ID pre-order (tanpa data kontak).
drop view if exists public.preorders_public;
create view public.preorders_public as
select
  code,
  product,
  article,
  size,
  qty,
  status,
  created_at
from public.preorders;

grant select on public.preorders_public to anon, authenticated;
