# Pasang email otomatis (Resend)

> **Status:** sudah aktif. Domain `runningvelocity.com` terdaftar di Resend,
> DNS record sudah ditambahkan, Secret `RESEND_API_KEY` dan
> `NOTIFICATION_FROM_EMAIL` terpasang, function `send-notification` sudah
> di-deploy dan berhasil diuji kirim ke email admin.

Panduan ini untuk mengaktifkan **invoice otomatis** dan **pengingat pre-order via email**.
Sampai selesai, tombol **Kirim invoice** di admin tetap bisa dipakai lewat email client
(fallback `mailto`).

## 1. Resend (perlu akun kamu)

1. Daftar / login di <https://resend.com>.
2. Buka **Domains** → **Add Domain** → masukkan `runningvelocity.com`.
3. Resend akan menampilkan DNS record (TXT/DKIM/CNAME). Tambahkan record tersebut di
   **Hostinger → DNS Zone Editor** untuk domain `runningvelocity.com`.
   **Jangan hapus** 4 A record GitHub Pages (`185.199.108.153`–`185.199.111.153`)
   dan CNAME `www`.
4. Klik **Verify** di Resend. Status harus **Verified** sebelum email bisa dikirim.
5. Buka **API Keys** → **Create API Key**, beri nama mis. `RUNV Production`,
   pilih akses **Sending**, lalu salin key-nya (`re_...`).

> Domain Resend yang terverifikasi dipakai sebagai pengirim, misalnya
> `Running Velocity <no-reply@runningvelocity.com>`.

## 2. Supabase access token

1. Buka <https://supabase.com/dashboard> → **Account** → **Access Tokens**.
2. Buat token baru dan salin. Token ini hanya dipakai untuk login CLI.

## 3. Login CLI

Di folder project:

```powershell
npm run supabase:login
```

Browser akan terbuka untuk login. Alternatif: berikan access token ke asisten agar
menjalankan `supabase login --token <token>`.

## 4. Pasang secret & deploy function

Setelah login, jalankan:

```powershell
npm run supabase:link
npx supabase secrets set RESEND_API_KEY="re_..." NOTIFICATION_FROM_EMAIL="Running Velocity <no-reply@runningvelocity.com>"
npm run email:deploy
```

Project ref sudah ditanam di script `supabase:link`: `qqcrvvlngmixpgldpolm`.

## 5. Uji coba

1. Buka admin → tab **Pembayaran**, tekan **Setujui** pada salah satu pembayaran.
   Status pesanan harus jadi **Dibayar** dan email invoice dikirim ke alamat member.
2. Atau buka tab **Pesanan**, tekan **Kirim invoice** pada baris lunas.
3. Cek inbox **dan folder spam** penerima.

## Catatan

- `RESEND_API_KEY` dan access token jangan disimpan di file yang ter-commit.
- Jika domain belum terverifikasi di Resend, pengiriman akan gagal dengan pesan
  `domain not verified`. Sementara itu fallback email client tetap bisa dipakai.
- Edge Function hanya memproses email; tidak ada WhatsApp Business.
