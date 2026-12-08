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
