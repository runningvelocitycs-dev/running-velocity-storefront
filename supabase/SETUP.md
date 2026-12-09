# Persiapan Supabase — Running Velocity

File ini berisi langkah sebelum aplikasi disambungkan ke Supabase.
Belum ada kode aplikasi yang diubah pada tahap ini.

## 1. Buat project Supabase

1. Buka https://supabase.com dan buat project baru.
2. Pilih region yang dekat dengan Indonesia (mis. Singapore) agar lebih cepat.
3. Simpan password database dengan aman.

## 2. Jalankan schema

1. Di dashboard project, buka **SQL Editor**.
2. Klik **New query**.
3. Salin seluruh isi `supabase/schema.sql`, paste, lalu klik **Run**.
4. Jalankan juga isi `supabase/migrations/004_reviews.sql` untuk tabel review & foto review.
5. Pastikan tidak ada error merah.

Schema ini membuat tabel:

| Tabel | Fungsi |
|---|---|
| `admin_emails` | Daftar email yang boleh masuk admin |
| `products` | Katalog + stok (bisa diedit dari admin) |
| `orders` | Pesanan checkout + status |
| `preorders` | Pesanan pre-order + progres kuota |
| `reviews` | Review member (butuh persetujuan admin) |
| `review-images` | Bucket foto review di Supabase Storage |
| `po-proofs` | Bucket bukti bayar pre-order |

## 3. Buat user admin

1. Buka **Authentication → Users → Add user**.
2. Masukkan email yang sama dengan yang ada di `admin_emails`
   (default: `runningvelocity.cs@gmail.com`).
3. Isi password, centang **Auto confirm user**, lalu simpan.
4. Email lain tidak akan bisa mengakses data internal meski punya akun.

> Ganti email default di `schema.sql` sebelum menjalankan kalau email admin kamu berbeda.

## 4. Ambil kredensial

Buka **Project Settings → API**, lalu salin:

- **Project URL**
- **anon / public key**

Keduanya aman ditaruh di browser karena akses tulis diatur oleh RLS.

## 5. Simpan kredensial di project

Buat file `.env.local` di root project (`C:\Users\LENOVO YOGA\Documents\novarun-storefront`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Jangan commit file ini ke repository publik.

Catatan: karena nilai `NEXT_PUBLIC_*` ditanam saat build, kalau kamu pakai **export HTML statis**,
file `.env.local` harus diisi **sebelum** `npm run build`, lalu build ulang setelah kredensial berubah.

## 6. Cek dukungan Node.js di Hostinger

Masuk ke hPanel → kelola website/hosting, lalu cari salah satu:

- menu **Node.js** / **Setup Node.js App**
- pengaturan **Advanced → Node.js version**
- fitur paket yang tertulis **Node.js support**

Kalau ada, hosting bisa menjalankan SSR dan **produk baru langsung aktif tanpa rebuild**.
Kalau tidak ada, hosting hanya static: produk baru tetap perlu build & upload ulang
walaupun datanya sudah masuk Supabase.

Kalau ragu, kirim screenshot menu hPanel kamu — saya bantu baca.

## 7. Langkah berikutnya setelah kredensial tersedia

Saya akan mengerjakan, satu per satu:

1. Koneksi Supabase + fallback ke data demo jika env belum ada.
2. Halaman admin: login, edit stok, kelola produk, lihat order & ubah status, lihat pre-order.
3. Checkout & pre-order disimpan ke Supabase.
4. Katalog membaca produk dari Supabase.
5. Sesuaikan mode hosting (static vs Node.js) untuk halaman produk baru.
