-- Satu member hanya bisa memberi satu review per produk.
create unique index if not exists reviews_one_per_member_product
  on public.reviews (user_id, article, product_name);
