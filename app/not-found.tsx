import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container simple-page not-found">
      <p className="eyebrow">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <Link href="/" className="button button-primary">
        Kembali ke home
      </Link>
    </div>
  );
}
