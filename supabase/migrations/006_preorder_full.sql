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
