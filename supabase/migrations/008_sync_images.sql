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
