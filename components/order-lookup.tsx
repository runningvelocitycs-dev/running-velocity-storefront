"use client";

import { useState, type FormEvent } from "react";

const trackingSites = {
  jne: { name: "JNE", url: "https://jne.co.id/tracking-package" },
  tiki: { name: "TIKI", url: "https://www.tiki.id/id/track" },
  sicepat: { name: "SiCepat", url: "https://www.sicepat.com/checkAwb" },
} as const;

type TrackingCourier = keyof typeof trackingSites;

export function OrderLookup() {
  const [resi, setResi] = useState("");
  const [courier, setCourier] = useState<TrackingCourier>("jne");
  const [tracked, setTracked] = useState<{
    resi: string;
    courier: TrackingCourier;
  } | null>(null);

  function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanResi = resi.trim();
    if (!cleanResi) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(cleanResi).catch(() => {});
    }
    window.open(trackingSites[courier].url, "_blank", "noopener,noreferrer");
    setTracked({ resi: cleanResi, courier });
  }

  return (
    <div className="order-layout">
      <form className="order-form" onSubmit={handleTrack}>
        <label>
          Nomor resi
          <input
            type="text"
            placeholder="Contoh: JNE1234567890"
            value={resi}
            onChange={(event) => setResi(event.target.value)}
            required
          />
        </label>
        <label>
          Ekspedisi
          <select
            value={courier}
            onChange={(event) =>
              setCourier(event.target.value as TrackingCourier)
            }
          >
            <option value="jne">JNE</option>
            <option value="tiki">TIKI</option>
            <option value="sicepat">SiCepat</option>
          </select>
        </label>
        <button type="submit" className="button button-primary button-full">
          Lacak
        </button>
        <p className="form-note">
          Membuka halaman pelacakan resmi ekspedisi di tab baru.
        </p>
      </form>

      <div className="order-result">
        <p className="eyebrow">Status pengiriman</p>
        {tracked ? (
          <div className="order-card">
            <div className="order-card-head">
              <div>
                <strong>{tracked.resi}</strong>
                <p>{trackingSites[tracked.courier].name} &middot; tab baru</p>
              </div>
              <span className="status-pill">Dilacak</span>
            </div>
            <p className="order-demo-note">
              Nomor resi sudah disalin. Jika halaman ekspedisi belum terisi
              otomatis, tempel nomor tersebut di kolom pelacakan.
            </p>
            <a
              className="order-track-link"
              href={trackingSites[tracked.courier].url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Buka lagi situs {trackingSites[tracked.courier].name} &rarr;
            </a>
          </div>
        ) : (
          <div className="order-placeholder">
            <span>&#128229;</span>
            <p>Masukkan nomor resi lalu pilih ekspedisi untuk melacak.</p>
          </div>
        )}
      </div>
    </div>
  );
}
