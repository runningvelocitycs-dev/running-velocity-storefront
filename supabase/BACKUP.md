# Backup Supabase — Running Velocity

Lakukan backup sebelum mengubah schema/data besar (misal sebelum migrasi baru).

## Opsi 1 — Dashboard (paling mudah)

1. Buka Supabase Dashboard → **Project Settings → Database**.
2. Pilih **Backups** → **Create backup** (tersedia di plan berbayar) atau unduh dump manual.
3. Simpan file `.sql` di folder aman di luar repo, misalnya `C:\Users\LENOVO YOGA\Documents\backup-supabase\`.

## Opsi 2 — Export lewat SQL Editor

Jalankan query berikut satu per satu, lalu salin hasilnya ke file teks:

```sql
select * from public.products order by id;
select * from public.orders order by created_at desc;
select * from public.preorders order by created_at desc;
select * from public.members order by member_number;
select * from public.reviews order by created_at desc;
select * from public.payment_confirmations order by created_at desc;
```

Simpan sebagai file `.csv` atau `.json`. File `auth.users` tidak bisa diekspor lewat SQL Editor biasa; gunakan Opsi 1.

## Opsi 3 — pg_dump (jika PostgreSQL client terpasang)

```bash
pg_dump "postgresql://postgres:[PASSWORD]@db.qqcrvvlngmixpgldpolm.supabase.co:5432/postgres" \
  -Fc -f backup-rv.dump
```

Password database ada di Supabase Dashboard → Project Settings → Database → Connection string.

## Migrasi yang sudah dipakai

- `supabase/schema.sql` — schema lengkap (sudah termasuk migration 001–005).
- `supabase/migrations/001_payment_flow.sql`
- `supabase/migrations/002_members.sql`
- `supabase/migrations/003_preorder_public.sql`
- `supabase/migrations/004_reviews.sql`
- `supabase/migrations/005_review_limit.sql`

Setiap kali ada migrasi baru, jalankan di SQL Editor lalu commit file SQL-nya ke repo.
