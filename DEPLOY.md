# Deploy & Domain — Running Velocity

## Alur deploy saat ini

- Push ke `main` → GitHub Actions `Build static export` berjalan.
- Build `npm run build` menghasilkan folder `out/`.
- Hasil dipublish ke branch `gh-pages` **dan** di-deploy ke Netlify (production).
- Kredensial yang dipakai Actions: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`.

## Pasang domain sendiri

1. Beli domain (mis. `runningvelocity.id`) dan siapkan akses DNS-nya.
2. Di Netlify: **Site configuration → Domain management → Add custom domain**.
3. Ikuti instruksi Netlify untuk menambah record DNS (A/CNAME) di penyedia domain.
4. Centang **HTTPS** / biarkan Netlify membuat sertifikat Let's Encrypt.
5. Tunggu status domain menjadi **Primary domain**.
6. Update URL kanonik di GitHub Secrets:

```bash
gh secret set NEXT_PUBLIC_SITE_URL --body https://domain-kamu.id \
  --repo runningvelocitycs-dev/running-velocity-storefront
```

7. Push commit apa pun ke `main` (atau jalankan ulang workflow) supaya build ulang dengan domain baru.
8. Cek hasil:
   - `https://domain-kamu.id/sitemap.xml` → URL harus pakai domain baru.
   - `https://domain-kamu.id/robots.txt` → baris `Sitemap:` harus pakai domain baru.
   - Lihat source halaman produk, `og:image` dan metadata harus sudah memakai domain baru.

## Catatan

- `NEXT_PUBLIC_*` ditanam saat **build**, jadi ubah secret lalu build ulang — tidak cukup hanya mengubah env di Netlify setelah build.
- Kalau domain belum aktif, nilai default `NEXT_PUBLIC_SITE_URL` di kode adalah URL Netlify saat ini.
- Branch `gh-pages` bisa dipakai sebagai cadangan hosting statis (GitHub Pages).
- Backup database sebelum upgrade besar: lihat `supabase/BACKUP.md`.
