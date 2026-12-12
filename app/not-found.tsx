import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container simple-page not-found">
      <p className="eyebrow">Error 404</p>
      <h1>Halaman ini sedang lari duluan.</h1>
      <p className="not-found-desc">
        Alamat yang kamu buka tidak ditemukan. Coba kembali ke halaman depan
        atau langsung lihat koleksi jersey Running Velocity.
      </p>
      <div className="not-found-actions">
        <Link href="/" className="button button-primary">
          Kembali ke home
        </Link>
        <Link href="/#shop" className="button">
          Lihat koleksi
        </Link>
      </div>
    </div>
  );
}
