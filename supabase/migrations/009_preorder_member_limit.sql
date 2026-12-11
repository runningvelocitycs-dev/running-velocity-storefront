-- Satu member hanya bisa membuat satu pre-order per item (produk + ukuran).
-- Jumlah/qty boleh lebih dari 1 pcs.
create unique index if not exists preorders_one_per_member_item
  on public.preorders (member_id, product, size)
  where member_id is not null;
