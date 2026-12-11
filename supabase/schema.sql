-- Running Velocity — schema Supabase untuk data internal
-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor > New query.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Daftar email yang boleh mengakses halaman admin
--    Ganti email di bawah dengan email admin kamu, lalu buat user dengan email
--    yang SAMA di Supabase Authentication > Users.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_emails (
  email text primary key
);

insert into public.admin_emails (email)
values
  ('runningvelocity.cs@gmail.com'),
  ('runningvelocuity.cs@gmail.com')
on conflict (email) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Tabel produk (katalog + stok). Baris di sini yang akan diedit admin.
--    `stock` berisi peta ukuran -> jumlah, contoh: {"M": 2, "L": 1}
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  article text not null,
  gender text not null,
  sleeve text not null,
  category text,
  color text,
  color_hex text,
  price integer not null default 0,
  images jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  description text,
  stock jsonb not null default '{}'::jsonb,
  size_chart jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Pesanan checkout
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_name text,
  customer_email text,
  phone text,
  member_id uuid,
  member_number integer,
  shipping_discount integer not null default 0,
  address jsonb not null default '{}'::jsonb,
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0,
  shipping integer not null default 0,
  discount integer not null default 0,
  total integer not null default 0,
  payment_method text not null default 'qris',
  status text not null default 'Menunggu pembayaran',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4. Pre-order (dari pembeli, terkumpul terpusat)
-- ---------------------------------------------------------------------------
create table if not exists public.preorders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  product text not null,
  slug text,
  article text,
  size text not null,
  qty integer not null default 1,
  contact text not null,
  status text not null default 'Menunggu kuota produksi',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. updated_at otomatis
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists trg_preorders_updated_at on public.preorders;
create trigger trg_preorders_updated_at
before update on public.preorders
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Cek admin berdasarkan email user yang login
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_emails
    where lower(email) = lower(coalesce(auth.email(), ''))
  );
$$;

-- ---------------------------------------------------------------------------
-- 7. Row Level Security
--    - products: boleh dibaca semua, ditulis hanya admin
--    - orders/preorders: pembeli boleh mengirim, hanya admin yang boleh baca/ubah
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.preorders enable row level security;
alter table public.admin_emails enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
on public.products for select
to anon, authenticated
using (true);

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
on public.products for insert
to authenticated
with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
on public.products for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
on public.products for delete
to authenticated
using (public.is_admin());

drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
on public.orders for insert
to anon, authenticated
with check (true);

drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_admin_read"
on public.orders for select
to authenticated
using (public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
on public.orders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "preorders_public_insert" on public.preorders;
create policy "preorders_public_insert"
on public.preorders for insert
to anon, authenticated
with check (true);

drop policy if exists "preorders_admin_read" on public.preorders;
create policy "preorders_admin_read"
on public.preorders for select
to authenticated
using (public.is_admin());

drop policy if exists "preorders_admin_update" on public.preorders;
create policy "preorders_admin_update"
on public.preorders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 8. Hak akses
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant insert on public.orders to anon, authenticated;
grant select, update on public.orders to authenticated;

grant insert on public.preorders to anon, authenticated;
grant select, update on public.preorders to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9. Index
-- ---------------------------------------------------------------------------
create index if not exists idx_products_active on public.products (active);
create index if not exists idx_products_article on public.products (article);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_preorders_created_at on public.preorders (created_at desc);
create index if not exists idx_preorders_article on public.preorders (article);

-- ---------------------------------------------------------------------------
-- 10. Member Runners Velocity (lihat juga migrations/002_members.sql)
-- ---------------------------------------------------------------------------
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

create index if not exists idx_members_number on public.members (member_number);
create index if not exists idx_orders_member_number on public.orders (member_number);

-- Pre-order yang bisa dicek pembeli lewat ID (tanpa kontak pribadi)
drop view if exists public.preorders_public;
create view public.preorders_public as
select code, product, article, size, qty, status, created_at
from public.preorders;

grant select on public.preorders_public to anon, authenticated;


-- 11. Review member (lihat juga migrations/004_reviews.sql)
-- Review member: hanya member yang bisa posting, admin menyetujui sebelum tampil.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  member_number integer,
  article text not null,
  gender text,
  product_name text not null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 5 and 1000),
  image_url text,
  status text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak'))
);

alter table public.reviews enable row level security;

drop policy if exists "reviews_self_read" on public.reviews;
create policy "reviews_self_read" on public.reviews for select
  to authenticated using (auth.uid() = user_id);

drop policy if exists "reviews_admin_read" on public.reviews;
create policy "reviews_admin_read" on public.reviews for select
  to authenticated using (public.is_admin());

drop policy if exists "reviews_member_insert" on public.reviews;
create policy "reviews_member_insert" on public.reviews for insert
  to authenticated with check (
    auth.uid() = user_id
    and exists (select 1 from public.members where user_id = auth.uid())
  );

drop policy if exists "reviews_admin_update" on public.reviews;
create policy "reviews_admin_update" on public.reviews for update
  to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete" on public.reviews for delete
  to authenticated using (public.is_admin());

grant select on public.reviews to authenticated;
grant insert on public.reviews to authenticated;
grant update, delete on public.reviews to authenticated;

create index if not exists idx_reviews_article on public.reviews (article, status);
create index if not exists idx_reviews_user on public.reviews (user_id);

-- Tampilan publik hanya review yang sudah disetujui admin
drop view if exists public.reviews_public;
create view public.reviews_public as
select id, created_at, article, gender, product_name, author_name,
       member_number, rating, comment, image_url
from public.reviews
where status = 'disetujui';

grant select on public.reviews_public to anon, authenticated;

-- Foto review: bucket publik, upload hanya oleh member ke folder user_id
insert into storage.buckets (id, name, public)
values ('review-images', 'review-images', true)
on conflict (id) do nothing;

drop policy if exists "review_images_public_read" on storage.objects;
create policy "review_images_public_read" on storage.objects for select
  to anon, authenticated using (bucket_id = 'review-images');

drop policy if exists "review_images_member_upload" on storage.objects;
create policy "review_images_member_upload" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'review-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "review_images_member_delete" on storage.objects;
create policy "review_images_member_delete" on storage.objects for delete
  to authenticated using (
    bucket_id = 'review-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );



-- 12. Batas review member (lihat migrations/005_review_limit.sql)
-- Satu member hanya bisa memberi satu review per produk.
create unique index if not exists reviews_one_per_member_product
  on public.reviews (user_id, article, product_name);



-- 13. Pre-order lanjutan (lihat migrations/006_preorder_full.sql)
-- Pre-order lanjutan: identitas member, kuota 12 entri, pembayaran penuh, notifikasi.
alter table public.preorders
  add column if not exists member_id uuid,
  add column if not exists member_number integer,
  add column if not exists member_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists price integer not null default 0,
  add column if not exists payment_status text not null default 'belum bayar',
  add column if not exists payment_proof text,
  add column if not exists notified boolean not null default false;

-- Tampilan publik: sengaja tidak menampilkan kontak pribadi.
drop view if exists public.preorders_public;
create view public.preorders_public as
select code, product, article, size, qty, status, created_at,
       member_number, price, payment_status
from public.preorders;

grant select on public.preorders_public to anon, authenticated;

-- Member boleh melihat dan mengirim bukti bayar untuk PO miliknya sendiri.
drop policy if exists "preorders_self_read" on public.preorders;
create policy "preorders_self_read" on public.preorders for select
  to authenticated using (auth.uid() = member_id);

drop policy if exists "preorders_self_payment" on public.preorders;
create policy "preorders_self_payment" on public.preorders for update
  to authenticated
  using (auth.uid() = member_id)
  with check (
    auth.uid() = member_id
    and payment_status in ('belum bayar', 'menunggu verifikasi')
  );

-- Saat entri ke-12 masuk untuk satu artikel, semua PO artikel itu wajib bayar penuh.
create or replace function public.mark_preorder_quota_full()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.preorders where article = new.article) >= 12 then
    update public.preorders
      set status = 'Siap bayar penuh'
      where article = new.article
        and status = 'Menunggu kuota produksi';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_preorder_quota_full on public.preorders;
create trigger trg_preorder_quota_full
after insert on public.preorders
for each row execute function public.mark_preorder_quota_full();

-- Bukti pembayaran PO
insert into storage.buckets (id, name, public)
values ('po-proofs', 'po-proofs', true)
on conflict (id) do nothing;

drop policy if exists "po_proofs_public_read" on storage.objects;
create policy "po_proofs_public_read" on storage.objects for select
  to anon, authenticated using (bucket_id = 'po-proofs');

drop policy if exists "po_proofs_member_upload" on storage.objects;
create policy "po_proofs_member_upload" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'po-proofs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );



-- 14. Analitik ringan (lihat migrations/007_analytics.sql)
-- Analitik ringan: pencarian halaman tanpa layanan pihak ketiga.
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null,
  created_at timestamptz not null default now()
);

alter table public.page_views enable row level security;

drop policy if exists "page_views_public_insert" on public.page_views;
create policy "page_views_public_insert" on public.page_views for insert
  to anon, authenticated with check (true);

drop policy if exists "page_views_admin_read" on public.page_views;
create policy "page_views_admin_read" on public.page_views for select
  to authenticated using (public.is_admin());

grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;

-- 15. Samakan galeri produk dengan foto WebP (lihat migrations/008_sync_images.sql)
-- Samakan galeri produk di database dengan daftar foto terbaru (WebP).
update public.products set images = '[
  "/products/timeless-stone-pria-pendek-1.webp",
  "/products/timeless-stone-pria-pendek-2.webp",
  "/products/timeless-stone-pria-pendek-model.webp",
  "/products/timeless-stone-pria-pendek-model-belakang.webp"
]'::jsonb where slug = 'timeless-stone-pria-lengan-pendek';

update public.products set images = '[
  "/products/timeless-stone-pria-panjang-depan.webp",
  "/products/timeless-stone-pria-panjang-belakang.webp",
  "/products/timeless-stone-pria-panjang-model.webp",
  "/products/timeless-stone-pria-panjang-model-belakang.webp"
]'::jsonb where slug = 'timeless-stone-pria-lengan-panjang';

update public.products set images = '[
  "/products/timeless-stone-wanita-pendek-1.webp",
  "/products/timeless-stone-wanita-pendek-2.webp",
  "/products/timeless-stone-wanita-pendek-model.webp",
  "/products/timeless-stone-wanita-pendek-model-belakang.webp"
]'::jsonb where slug = 'timeless-stone-wanita-lengan-pendek';

update public.products set images = '[
  "/products/timeless-stone-wanita-panjang-depan.webp",
  "/products/timeless-stone-wanita-panjang-belakang.webp",
  "/products/timeless-stone-wanita-model.webp",
  "/products/timeless-stone-wanita-panjang-model-belakang.webp"
]'::jsonb where slug = 'timeless-stone-wanita-lengan-panjang';

update public.products set images = '[
  "/products/olive-army-pria-pendek-1.webp",
  "/products/olive-army-pria-pendek-2.webp",
  "/products/olive-army-pria-pendek-3.webp",
  "/products/olive-army-pria-pendek-4.webp"
]'::jsonb where slug = 'olive-army-pria-lengan-pendek';

update public.products set images = '[
  "/products/olive-army-pria-panjang-1.webp",
  "/products/olive-army-pria-panjang-2.webp",
  "/products/olive-army-pria-panjang-3.webp",
  "/products/olive-army-pria-panjang-4.webp"
]'::jsonb where slug = 'olive-army-pria-lengan-panjang';

update public.products set images = '[
  "/products/olive-army-wanita-pendek-1.webp",
  "/products/olive-army-wanita-pendek-2.webp",
  "/products/olive-army-wanita-pendek-model.webp",
  "/products/olive-army-wanita-pendek-model-belakang.webp"
]'::jsonb where slug = 'olive-army-wanita-lengan-pendek';

update public.products set images = '[
  "/products/olive-army-wanita-panjang-1.webp",
  "/products/olive-army-wanita-panjang-2.webp",
  "/products/olive-army-wanita-panjang-model.webp",
  "/products/olive-army-wanita-panjang-model-belakang.webp"
]'::jsonb where slug = 'olive-army-wanita-lengan-panjang';


-- 16. Batas pre-order member (lihat migrations/009_preorder_member_limit.sql)
-- Satu member hanya bisa membuat satu pre-order per item (produk + ukuran).
-- Jumlah/qty boleh lebih dari 1 pcs.
create unique index if not exists preorders_one_per_member_item
  on public.preorders (member_id, product, size)
  where member_id is not null;



-- 17. Hapus pre-order oleh admin (lihat migrations/010_preorder_delete.sql)
-- Admin bisa menghapus pre-order sehingga langsung hilang dari daftar publik.
drop policy if exists "preorders_admin_delete" on public.preorders;
create policy "preorders_admin_delete" on public.preorders for delete
  to authenticated using (public.is_admin());

grant delete on public.preorders to authenticated;



-- 18. Pesanan: hapus admin & kedaluwarsa otomatis (lihat migrations/011_order_expiry.sql)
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

