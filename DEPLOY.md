# Deploy & Domain — Running Velocity

## Alur deploy saat ini

- Push ke `main` → GitHub Actions `Build static export`.
- Build `npm run build` menghasilkan folder `out/`.
- Hasil dipublish ke branch **`gh-pages`** (GitHub Pages).
- Domain **`runningvelocity.com`** diarahkan ke GitHub Pages lewat DNS di Hostinger.

Tidak ada deploy Netlify lagi, jadi tidak ada kuota credit Netlify yang menghalangi.

## GitHub Pages

- Source: **Deploy from a branch** → `gh-pages` / `(root)`.
- Custom domain: `runningvelocity.com`.
- File `public/CNAME` ikut ter-copy ke `out/` saat build, sehingga GitHub Pages menyimpan konfigurasi domain di branch `gh-pages`.

## DNS di Hostinger (Niagahoster)

Arahkan ke GitHub Pages:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | runningvelocitycs-dev.github.io |

Hapus A record lama ke Netlify (`75.2.60.5`) dan CNAME `www` ke `inspiring-squirrel-35ddd2.netlify.app`.

## Pasang domain baru

1. Beli domain dan ubah DNS seperti tabel di atas.
2. Update `NEXT_PUBLIC_SITE_URL` di GitHub Secrets:

```bash
gh secret set NEXT_PUBLIC_SITE_URL --body https://domain-kamu.id \
  --repo runningvelocitycs-dev/running-velocity-storefront
```

3. Pastikan `public/CNAME` berisi domain baru.
4. Push ke `main` supaya build ulang dan metadata/sitemap memakai domain baru.
5. Cek `https://domain-kamu.id/sitemap.xml` dan `/robots.txt`.

## Notifikasi otomatis (opsional)

Saat ini notifikasi **hanya lewat email** via Resend (WhatsApp Business belum dipakai). Tambahkan Secrets di Supabase → Edge Functions → Secrets:

- `RESEND_API_KEY`
- `NOTIFICATION_FROM_EMAIL` (opsional, default `onboarding@resend.dev`)

Deploy function:

```bash
supabase functions deploy send-notification
```

Tanpa `RESEND_API_KEY`, kirim otomatis belum jalan, tapi tombol **Kirim invoice** di tab Pesanan tetap bisa dipakai: admin akan dimintai persetujuan membuka email client dengan alamat member, subjek, isi, dan link invoice sudah terisi tinggal kirim. Pengingat pre-order juga punya link `mailto`. Saat akun Resend sudah verifikasi domain, isi `NOTIFICATION_FROM_EMAIL` dengan alamat seperti `Running Velocity <no-reply@runningvelocity.com>` agar pengiriman berjalan otomatis tanpa membuka email client.

## Catatan

- `NEXT_PUBLIC_*` ditanam saat **build**, jadi ubah secret lalu build ulang.
- Backup database sebelum migrasi besar: lihat `supabase/BACKUP.md`.
- Branch `gh-pages` adalah cadangan hosting statis jika GitHub Pages bermasalah.
