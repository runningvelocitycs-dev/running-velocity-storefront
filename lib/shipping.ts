/** Perhitungan ongkir yang dipakai checkout dan estimator di halaman produk. */
export const shippingOrigin =
  "Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara, Kota Cimahi, Jawa Barat 40514, Indonesia";

export const couriers = [
  { id: "jne", name: "JNE", etaReguler: "2–4 hari kerja", etaCepat: "1 hari" },
  { id: "tiki", name: "TIKI", etaReguler: "3–5 hari kerja", etaCepat: "1–2 hari" },
  { id: "sicapat", name: "SiCepat", etaReguler: "2–3 hari kerja", etaCepat: "1 hari" },
] as const;

export type CourierId = (typeof couriers)[number]["id"];
export type ServiceId = "reguler" | "cepat";

export const serviceLabel: Record<ServiceId, string> = {
  reguler: "Reguler",
  cepat: "Cepat",
};

export const INSURANCE_COST = 2500;

export const shippingZones = {
  lokal: {
    label: "Cimahi & Bandung",
    prices: { jne: 9000, tiki: 10000, sicapat: 8000 },
  },
  jawa: {
    label: "Pulau Jawa",
    prices: { jne: 12000, tiki: 14000, sicapat: 11000 },
  },
  luar: {
    label: "Luar Jawa",
    prices: { jne: 20000, tiki: 22000, sicapat: 19000 },
  },
} as const;

export type ZoneId = keyof typeof shippingZones;

export function getShippingZone(
  city: string,
  address: string,
  postalCode: string,
): ZoneId {
  const destination = `${city} ${address}`.toLowerCase().trim();
  const postal = postalCode.trim();

  if (/cimahi|bandung/.test(destination) || /^4[01]/.test(postal)) {
    return "lokal";
  }

  if (
    postal === "" ||
    /jakarta|bogor|depok|tangerang|bekasi|semarang|yogyakarta|jogja|surabaya|malang/.test(
      destination,
    ) ||
    /^1[0-9]|^[56][0-9]/.test(postal)
  ) {
    return "jawa";
  }

  return "luar";
}
