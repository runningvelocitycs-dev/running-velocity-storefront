# Running Velocity — Prototype Toko Brand (Next.js)

Prototype storefront e-commerce dengan tampilan editorial-kekinian: hero bold, spotlight artikel, katalog dengan filter artikel & model,
halaman detail produk dengan varian ukuran & size chart, keranjang (cart drawer), halaman checkout
dengan alamat, pengiriman, voucher, dan metode pembayaran QRIS, serta halaman cek pesanan.

## Katalog

Dua artikel stok, masing-masing empat varian:

- **Timeless Stone** (hitam): pria/wanita × lengan pendek/panjang
- **Olive Army** (olive): pria/wanita × lengan pendek/panjang

Foto produk disimpan lokal di `public/products/` dan tidak memakai CDN demo.

## Logo

Logo asli (`LOGO.jpeg`) sudah dikonversi jadi PNG transparan dengan dua varian:

- `public/logo-dark.png` — logo hitam, dipakai di header/background putih
- `public/logo-light.png` — logo putih, dipakai di hero/footer dengan background gelap

Keduanya berasal dari file `C:\Users\LENOVO YOGA\OneDrive\Pictures\RUNV\LOGO.jpeg`.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Struktur

```
app/
  page.tsx                    -> homepage (hero + katalog)
  products/[slug]/page.tsx    -> detail produk
  checkout/page.tsx           -> alamat, pengiriman, voucher, pembayaran QRIS
  orders/page.tsx             -> cek pesanan (demo)
  layout.tsx                  -> header, cart drawer, footer
  globals.css                 -> seluruh styling
components/                   -> komponen interaktif (client)
lib/products.ts               -> data 8 varian produk
public/products/              -> foto Timeless Stone, Olive Army, detail
```

## Langkah berikutnya untuk jualan sungguhan

1. Ganti data `lib/products.ts` dengan database (atau WooCommerce/Medusa).
2. Sambungkan tombol Checkout ke Midtrans / Xendit / Tripay.
3. Tambahkan auth + order management (atau pakai WooCommerce agar langsung dapat).
4. Pasang domain + hosting (Vercel untuk Next.js, atau shared hosting untuk WooCommerce).
