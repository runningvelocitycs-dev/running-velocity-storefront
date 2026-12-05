import Link from "next/link";
import { CatalogGrid } from "@/components/catalog-grid";
import { products } from "@/lib/products";

const blackProduct = products.find((product) => product.article === "Timeless Stone");
const blackImage = blackProduct?.images[0] ?? "/products/timeless-stone.png";
const blackImageFill = blackProduct?.sleeve === "Lengan Pendek" ? "rv-fill" : "";
const oliveImage =
  products.find((product) => product.article === "Olive Army")?.images[0] ??
  "/products/olive-army.png";

export default function HomePage() {
  return (
    <>
      <section className="y-hero" id="new">
        <div className="container y-hero-grid">
          <div className="y-hero-copy">
            <div className="y-pill">
              <span className="y-pill-dot" /> DROP 01 / 2026
            </div>
            <h1>
              LARI TANPA
              <br />
              <span>DRAMA.</span>
            </h1>
            <p className="y-hero-desc">
              Dua artikel, empat produk. Pilih lengan, pilih ukuran, langsung lari.
              Sisanya biar kaki yang bicara.
            </p>
            <div className="y-hero-actions">
              <Link href="#shop" className="y-btn y-btn-dark">
                Pilih jersey <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link href="#cara" className="y-btn y-btn-ghost">
                Gimana caranya?
              </Link>
            </div>
            <div className="y-hero-stats">
              <div>
                <strong>02</strong>
                <span>artikel</span>
              </div>
              <div>
                <strong>04</strong>
                <span>produk</span>
              </div>
              <div>
                <strong>04</strong>
                <span>ukuran</span>
              </div>
            </div>
          </div>

          <div className="y-hero-media" aria-label="Foto produk Running Velocity">
            <div className="y-photo y-photo-main">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={blackImage} alt="Timeless Stone" className={blackImageFill} />
              <span className="y-photo-tag">TIMELESS STONE</span>
            </div>
            <div className="y-photo y-photo-side">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={oliveImage} alt="Olive Army" />
              <span className="y-photo-tag">OLIVE ARMY</span>
            </div>
            <div className="y-sticker" aria-hidden="true">
              READY
              <br />
              TO RUN
            </div>
          </div>
        </div>
      </section>

      <div className="y-ticker" aria-label="Keunggulan koleksi">
        <div className="y-ticker-track">
          <span>SHORT SLEEVE</span>
          <span>✦</span>
          <span>LONG SLEEVE</span>
          <span>✦</span>
          <span>PRIA &amp; WANITA</span>
          <span>✦</span>
          <span>QUICK DRY</span>
          <span>✦</span>
          <span>SHORT SLEEVE</span>
          <span>✦</span>
          <span>LONG SLEEVE</span>
          <span>✦</span>
          <span>PRIA &amp; WANITA</span>
          <span>✦</span>
          <span>QUICK DRY</span>
          <span>✦</span>
        </div>
      </div>

      <section className="y-spotlight">
        <div className="container">
          <div className="y-section-top">
            <div>
              <p className="y-eyebrow">Kenalan dulu</p>
              <h2>Dua karakter, satu misi.</h2>
            </div>
            <p>Mau yang gelap atau yang earthy? Dua-duanya siap dipakai tiap hari.</p>
          </div>
          <div className="y-spotlight-grid">
            <article className="y-spotlight-card y-spotlight-dark">
              <div className="y-spotlight-copy">
                <span className="y-index">01</span>
                <h3>Timeless Stone</h3>
                <p>Hitam yang nggak pernah salah. Clean, serius, tapi tetap ringan.</p>
                <Link href="#shop" className="y-text-link">
                  Lihat 2 produk <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={blackImage} alt="Timeless Stone" className={blackImageFill} />
            </article>
            <article className="y-spotlight-card y-spotlight-olive">
              <div className="y-spotlight-copy">
                <span className="y-index">02</span>
                <h3>Olive Army</h3>
                <p>Warna olive yang adem di mata. Cocok buat lari pagi sampai sore.</p>
                <Link href="#shop" className="y-text-link">
                  Lihat 2 produk <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={oliveImage} alt="Olive Army" />
            </article>
          </div>
        </div>
      </section>

      <CatalogGrid />

      <section className="y-how" id="cara">
        <div className="container">
          <div className="y-section-top">
            <div>
              <p className="y-eyebrow">Caranya gampang</p>
              <h3>Tiga klik, langsung lari.</h3>
            </div>
          </div>
          <div className="y-how-grid">
            <div className="y-how-card">
              <span>01</span>
              <strong>Pilih artikel</strong>
              <p>Timeless Stone atau Olive Army.</p>
            </div>
            <div className="y-how-card">
              <span>02</span>
              <strong>Pilih lengan</strong>
              <p>Pendek atau panjang, ukuran menyesuaikan gender.</p>
            </div>
            <div className="y-how-card">
              <span>03</span>
              <strong>Checkout</strong>
              <p>Alamat, pengiriman, bayar. Selesai.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="y-about">
        <div className="container y-about-inner">
          <div>
            <p className="y-eyebrow">Tentang Running Velocity</p>
            <h2>Lari itu bukan soal mahal. Soal nyaman.</h2>
          </div>
          <div className="y-about-copy">
            <p>
              Kami bikin pilih jersey jadi simpel: dua artikel, empat produk, lengan
              pendek atau panjang, ukuran jelas, dan harga yang terus terang.
            </p>
            <Link href="#shop" className="y-text-link">
              Mulai dari koleksi <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
