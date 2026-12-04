"use client";

export function QrisImage({ className = "" }: { className?: string }) {
  return (
    <div className={`qris-image ${className}`}>
      <a
        href="/qris-blu.jpeg"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Lihat QRIS Bank Blu ukuran penuh"
        className="qris-image-open"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/qris-blu.jpeg" alt="QRIS Bank Blu" />
        <span className="qris-image-hint">Klik untuk perbesar</span>
      </a>
      <a className="qris-image-download" href="/qris-blu.jpeg" download="qris-blu.jpeg">
        Unduh QR
      </a>
    </div>
  );
}
