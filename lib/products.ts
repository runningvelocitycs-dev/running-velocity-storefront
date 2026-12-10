export type Size = "S" | "M" | "L" | "XL" | "XXL";
export type Article = "Timeless Stone" | "Olive Army";
export type Gender = "Pria" | "Wanita";
export type Sleeve = "Lengan Pendek" | "Lengan Panjang";

export type Product = {
  id: string;
  slug: string;
  name: string;
  article: Article;
  gender: Gender;
  sleeve: Sleeve;
  category: string;
  color: string;
  colorHex: string;
  price: number;
  images: string[];
  sizes: Size[];
  description: string;
  stock: Partial<Record<Size, number>>;
  sizeChart: { size: Size; chest: number; length: number }[];
};

type ArticleConfig = {
  article: Article;
  color: string;
  hex: string;
  image: string;
};

type VariantConfig = {
  gender: Gender;
  sleeve: Sleeve;
  price: number;
  sizes: Size[];
  sizeChart: Product["sizeChart"];
};

const articles: ArticleConfig[] = [
  {
    article: "Timeless Stone",
    color: "Hitam",
    hex: "#1a1a1a",
    image: "/products/timeless-stone.webp",
  },
  {
    article: "Olive Army",
    color: "Olive",
    hex: "#6c7150",
    image: "/products/olive-army.webp",
  },
];

const timelessShortImages: Record<Gender, string[]> = {
  Pria: [
    "/products/timeless-stone-pria-pendek-1.webp",
    "/products/timeless-stone-pria-pendek-2.webp",
    "/products/timeless-stone-pria-pendek-model.webp",
    "/products/timeless-stone-pria-pendek-model-belakang.webp",
  ],
  Wanita: [
    "/products/timeless-stone-wanita-pendek-1.webp",
    "/products/timeless-stone-wanita-pendek-2.webp",
    "/products/timeless-stone-wanita-pendek-model.webp",
    "/products/timeless-stone-wanita-pendek-model-belakang.webp",
  ],
};

const timelessLongImages: Record<string, { front: string; back: string; model?: string; modelBack?: string }> = {
  "Pria|Lengan Panjang": {
    front: "/products/timeless-stone-pria-panjang-depan.webp",
    back: "/products/timeless-stone-pria-panjang-belakang.webp",
    model: "/products/timeless-stone-pria-panjang-model.webp",
    modelBack: "/products/timeless-stone-pria-panjang-model-belakang.webp",
  },
  "Wanita|Lengan Panjang": {
    front: "/products/timeless-stone-wanita-panjang-depan.webp",
    back: "/products/timeless-stone-wanita-panjang-belakang.webp",
    model: "/products/timeless-stone-wanita-model.webp",
    modelBack: "/products/timeless-stone-wanita-panjang-model-belakang.webp",
  },
};

const oliveMenShortImages = [
  "/products/olive-army-pria-pendek-1.webp",
  "/products/olive-army-pria-pendek-2.webp",
  "/products/olive-army-pria-pendek-3.webp",
  "/products/olive-army-pria-pendek-4.webp",
];

const oliveMenLongImages = [
  "/products/olive-army-pria-panjang-1.webp",
  "/products/olive-army-pria-panjang-2.webp",
  "/products/olive-army-pria-panjang-3.webp",
  "/products/olive-army-pria-panjang-4.webp",
];

const oliveWomenShortImages = [
  "/products/olive-army-wanita-pendek-1.webp",
  "/products/olive-army-wanita-pendek-2.webp",
  "/products/olive-army-wanita-pendek-model.webp",
  "/products/olive-army-wanita-pendek-model-belakang.webp",
];

const oliveWomenLongImages = [
  "/products/olive-army-wanita-panjang-1.webp",
  "/products/olive-army-wanita-panjang-2.webp",
  "/products/olive-army-wanita-panjang-model.webp",
  "/products/olive-army-wanita-panjang-model-belakang.webp",
];

const menSizeChart: Product["sizeChart"] = [
  { size: "S", chest: 48, length: 63 },
  { size: "M", chest: 50, length: 65 },
  { size: "L", chest: 52, length: 68 },
  { size: "XL", chest: 54, length: 70 },
  { size: "XXL", chest: 56, length: 72 },
];

const womenSizeChart: Product["sizeChart"] = [
  { size: "S", chest: 44, length: 58 },
  { size: "M", chest: 46, length: 60 },
  { size: "L", chest: 48, length: 62 },
  { size: "XL", chest: 50, length: 64 },
];

const variants: VariantConfig[] = [
  {
    gender: "Pria",
    sleeve: "Lengan Pendek",
    price: 169000,
    sizes: ["S", "M", "L", "XL", "XXL"],
    sizeChart: menSizeChart,
  },
  {
    gender: "Pria",
    sleeve: "Lengan Panjang",
    price: 179000,
    sizes: ["S", "M", "L", "XL", "XXL"],
    sizeChart: menSizeChart,
  },
  {
    gender: "Wanita",
    sleeve: "Lengan Pendek",
    price: 169000,
    sizes: ["S", "M", "L", "XL"],
    sizeChart: womenSizeChart,
  },
  {
    gender: "Wanita",
    sleeve: "Lengan Panjang",
    price: 179000,
    sizes: ["S", "M", "L", "XL"],
    sizeChart: womenSizeChart,
  },
];

const stockByVariant: Record<string, Product["stock"]> = {
  "Timeless Stone|Pria|Lengan Panjang": { M: 2, L: 1 },
  "Timeless Stone|Pria|Lengan Pendek": { M: 1, L: 2 },
  "Timeless Stone|Wanita|Lengan Panjang": { M: 1, L: 2 },
  "Timeless Stone|Wanita|Lengan Pendek": { M: 2, L: 1 },
  "Olive Army|Pria|Lengan Panjang": { M: 1, L: 2 },
  "Olive Army|Pria|Lengan Pendek": { M: 2, L: 1 },
  "Olive Army|Wanita|Lengan Panjang": { M: 2, L: 1 },
  "Olive Army|Wanita|Lengan Pendek": { M: 1, L: 2 },
};

const articleIntro: Record<Article, string> = {
  "Timeless Stone":
    "Terinspirasi dari pelari yang menikmati ketenangan kota sebelum hiruk pikuk dimulai. Saat langkah masih sepi dan trotoar belum penuh, jersey ini menemani setiap ritme tanpa mengurangi rasa nyaman.",
  "Olive Army":
    "Terinspirasi dari pelari yang membawa semangat tangguh di setiap langkah. Warna olive yang membumi menemani sesi pagi maupun lintasan yang penuh tantangan, tetap ringan dan tidak mengganggu fokus.",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeProduct(article: ArticleConfig, variant: VariantConfig): Product {
  const name = `${article.article} - ${variant.gender} ${variant.sleeve}`;
  const isTimeless = article.article === "Timeless Stone";
  const timelessPair = isTimeless
    ? timelessLongImages[`${variant.gender}|${variant.sleeve}`]
    : undefined;
  const isOliveMen =
    article.article === "Olive Army" && variant.gender === "Pria";
  const isOliveWomen =
    article.article === "Olive Army" && variant.gender === "Wanita";
  const images = isTimeless
    ? variant.sleeve === "Lengan Pendek"
      ? timelessShortImages[variant.gender]
      : timelessPair
        ? [
            timelessPair.front,
            timelessPair.back,
            ...(timelessPair.model ? [timelessPair.model] : []),
            ...(timelessPair.modelBack ? [timelessPair.modelBack] : []),
          ]
        : [article.image]
    : isOliveMen
      ? variant.sleeve === "Lengan Pendek"
        ? oliveMenShortImages
        : oliveMenLongImages
      : isOliveWomen
        ? variant.sleeve === "Lengan Pendek"
          ? oliveWomenShortImages
          : oliveWomenLongImages
        : [article.image, "/products/detail-neutral.webp"];
  const description = [
    `Jersey Running Velocity - ${article.article} ${article.color} untuk ${variant.gender.toLowerCase()} dengan model ${variant.sleeve.toLowerCase()}. ${articleIntro[article.article]}`,
    `Bahannya menggunakan kain ringan 110-120 gsm dari perpaduan 90% polyester dan 10% spandex. Sensasi dingin alami terasa di kulit, ventilasi menjaga sirkulasi udara tetap lancar, bau lebih tertahan, dan keringat cepat terserap. Nyaman dipakai berlari maupun saat santai setelahnya.`,
    `Warna pada foto mungkin tidak sepenuhnya sama dengan produk asli karena pengaruh pencahayaan saat pemotretan atau perbedaan kualitas layar perangkat yang digunakan.`,
    `Pengiriman berangkat dari Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara, Kota Cimahi, Jawa Barat 40514, Indonesia. Ongkir disesuaikan dengan alamat tujuan, sedangkan estimasi tiba mengikuti jarak dan kebijakan masing-masing jasa antar. Pesanan yang masuk setelah pukul 14.00 WIB dikirim keesokan harinya, sedangkan pesanan pada hari libur diproses pada hari kerja berikutnya.`,
  ].join("\n\n");

  return {
    id: slugify(name),
    slug: slugify(name),
    name,
    article: article.article,
    gender: variant.gender,
    sleeve: variant.sleeve,
    category: `${variant.gender} · ${variant.sleeve}`,
    color: article.color,
    colorHex: article.hex,
    price: variant.price,
    images,
    sizes: variant.sizes,
    description,
    stock: stockByVariant[`${article.article}|${variant.gender}|${variant.sleeve}`] ?? {},
    sizeChart: variant.sizeChart,
  };
}

export const products: Product[] = articles.flatMap((article) =>
  variants.map((variant) => makeProduct(article, variant)),
);

/** Foto yang menampilkan model diposisikan di bawah, foto jersey saja di atas. */
const modelPhotoFiles = new Set([
  "/products/olive-army-pria-pendek-3.webp",
  "/products/olive-army-pria-pendek-4.webp",
  "/products/olive-army-pria-panjang-3.webp",
  "/products/olive-army-pria-panjang-4.webp",
  "/products/timeless-stone-pria-pendek-model.webp",
  "/products/timeless-stone-pria-panjang-model.webp",
  "/products/timeless-stone-pria-pendek-model-belakang.webp",
  "/products/timeless-stone-pria-panjang-model-belakang.webp",
  "/products/timeless-stone-wanita-model.webp",
  "/products/timeless-stone-wanita-pendek-model.webp",
  "/products/timeless-stone-wanita-pendek-model-belakang.webp",
  "/products/timeless-stone-wanita-panjang-model-belakang.webp",
  "/products/olive-army-wanita-panjang-model.webp",
  "/products/olive-army-wanita-pendek-model.webp",
  "/products/olive-army-wanita-pendek-model-belakang.webp",
  "/products/olive-army-wanita-panjang-model-belakang.webp",
]);

function isModelImage(src: string) {
  return modelPhotoFiles.has(src);
}

/** Satu produk per artikel + gender, dengan lengan pendek & panjang sebagai varian. */
export type GroupedProduct = Product & { variants: Product[] };

export function groupProducts(items: Product[]): GroupedProduct[] {
  const buckets = new Map<string, Product[]>();
  for (const item of items) {
    const key = `${item.article}|${item.gender}`;
    const bucket = buckets.get(key);
    if (bucket) bucket.push(item);
    else buckets.set(key, [item]);
  }

  return [...buckets.values()].map((bucket) => {
    const group = [...bucket].sort((a, b) =>
      a.sleeve === "Lengan Pendek"
        ? -1
        : b.sleeve === "Lengan Pendek"
          ? 1
          : 0,
    );
    const short =
      group.find((item) => item.sleeve === "Lengan Pendek") ?? group[0];
    const long = group.find((item) => item.sleeve === "Lengan Panjang");
    const slug = slugify(`${short.article} ${short.gender}`);
    const galleryImages = [...short.images, ...(long?.images ?? [])];
    // Foto model diletakkan paling bawah, preview kartu tetap memakai foto jersey.
    const productImages = galleryImages.filter((image) => !isModelImage(image));
    const modelImages = galleryImages.filter((image) => isModelImage(image));
    const modelOrder = [
      "/products/olive-army-pria-pendek-3.webp",
      "/products/olive-army-pria-pendek-4.webp",
      "/products/olive-army-pria-panjang-3.webp",
      "/products/olive-army-pria-panjang-4.webp",
      "/products/timeless-stone-pria-pendek-model.webp",
      "/products/timeless-stone-pria-panjang-model.webp",
      "/products/timeless-stone-pria-pendek-model-belakang.webp",
      "/products/timeless-stone-pria-panjang-model-belakang.webp",
      "/products/timeless-stone-wanita-model.webp",
      "/products/timeless-stone-wanita-pendek-model.webp",
      "/products/timeless-stone-wanita-pendek-model-belakang.webp",
      "/products/timeless-stone-wanita-panjang-model-belakang.webp",
      "/products/olive-army-wanita-panjang-model.webp",
      "/products/olive-army-wanita-pendek-model.webp",
      "/products/olive-army-wanita-pendek-model-belakang.webp",
      "/products/olive-army-wanita-panjang-model-belakang.webp",
    ];
    modelImages.sort(
      (a, b) =>
        (modelOrder.indexOf(a) < 0 ? 99 : modelOrder.indexOf(a)) -
        (modelOrder.indexOf(b) < 0 ? 99 : modelOrder.indexOf(b)),
    );
    const orderedVariants = group.map((item) => ({
      ...item,
      images: item.images.filter((image) => !isModelImage(image)),
    }));
    if (modelImages.length && orderedVariants.length) {
      const lastIndex = orderedVariants.length - 1;
      orderedVariants[lastIndex] = {
        ...orderedVariants[lastIndex],
        images: [...orderedVariants[lastIndex].images, ...modelImages],
      };
    }
    return {
      ...short,
      id: slug,
      slug,
      name: `${short.article} - ${short.gender}`,
      category: `${short.gender} · Pendek / Panjang`,
      price: Math.min(...group.map((item) => item.price)),
      images: [...productImages, ...modelImages],
      variants: orderedVariants,
    };
  });
}

export const groupedProducts = groupProducts(products);

export function getGroupedProduct(slug: string) {
  return groupedProducts.find((product) => product.slug === slug);
}

export const articleFilters = articles.map((item) => ({
  name: item.article,
  hex: item.hex,
}));

export const modelFilters = ["Pria", "Wanita"] as const;

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function hasWidePreview(
  product: Pick<Product, "article" | "gender" | "sleeve">,
) {
  return (
    product.article === "Timeless Stone" || product.article === "Olive Army"
  );
}

export function usesNaturalGallery(
  product: Pick<Product, "article" | "gender" | "sleeve">,
) {
  return (
    product.article === "Timeless Stone" || product.article === "Olive Army"
  );
}

export const heroImage = "/products/timeless-stone-pria-pendek-1.webp";
