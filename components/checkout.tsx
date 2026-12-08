"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { formatIDR } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { getMember, memberCode, type Member } from "@/lib/members";
import { hasFreeShippingBenefit } from "@/lib/reviews";
import { hasWidePreview } from "@/lib/products";
import { regions } from "@/lib/regions";
import { useCart } from "./cart-provider";
import { QrisImage } from "./qris-image";

const paymentMethods = [
  { id: "qris", badge: "QRIS", label: "QRIS", hint: "Scan dari aplikasi apa pun" },
] as const;

type PaymentId = (typeof paymentMethods)[number]["id"];

const shippingOrigin =
  "Jl. Gn. Rahayu Regency, Pasirkaliki, Kec. Cimahi Utara, Kota Cimahi, Jawa Barat 40514, Indonesia";

const couriers = [
  { id: "jne", name: "JNE", etaReguler: "2–4 hari kerja", etaCepat: "1 hari" },
  { id: "tiki", name: "TIKI", etaReguler: "3–5 hari kerja", etaCepat: "1–2 hari" },
  { id: "sicapat", name: "SiCepat", etaReguler: "2–3 hari kerja", etaCepat: "1 hari" },
] as const;

type CourierId = (typeof couriers)[number]["id"];
type ServiceId = "reguler" | "cepat";

const serviceLabel: Record<ServiceId, string> = {
  reguler: "Reguler",
  cepat: "Cepat",
};

const INSURANCE_COST = 2500;

const shippingZones = {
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

type ZoneId = keyof typeof shippingZones;

function getShippingZone(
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

export function Checkout() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [courier, setCourier] = useState<CourierId>("jne");
  const [service, setService] = useState<ServiceId>("reguler");
  const [insurance, setInsurance] = useState(false);
  const [voucher, setVoucher] = useState("");
  const [voucherApplied, setVoucherApplied] = useState(false);
  const [voucherNote, setVoucherNote] = useState("");
  const [payment, setPayment] = useState<PaymentId>("qris");
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [freeShipping, setFreeShipping] = useState(false);

  useEffect(() => {
    getMember().then((row) => {
      setMember(row);
      if (row) void hasFreeShippingBenefit().then(setFreeShipping);
    });
  }, []);

  const itemCount = items.reduce((total, item) => total + item.qty, 0);
  const discount = voucherApplied ? Math.round(subtotal * 0.1) : 0;
  const addressReady =
    fullAddress.trim().length > 0 && /^\d{5}$/.test(postalCode.trim());
  const zone = getShippingZone(city, fullAddress, postalCode);
  const baseShipping = shippingZones[zone].prices[courier];
  const memberDiscount = member
    ? freeShipping
      ? baseShipping
      : Math.round(baseShipping / 2)
    : 0;
  const serviceFee = service === "cepat" ? 5000 : 0;
  const insuranceFee = insurance ? INSURANCE_COST : 0;
  const shipping = addressReady
    ? baseShipping - memberDiscount + serviceFee + insuranceFee
    : 0;
  const shippingOptions = couriers.map((item) => {
    const base = shippingZones[zone].prices[item.id];
    return {
      ...item,
      price: base - (member ? (freeShipping ? base : Math.round(base / 2)) : 0) + serviceFee + insuranceFee,
    };
  });
  const total = Math.max(0, subtotal + (addressReady ? shipping : 0) - discount);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);

    const data = new FormData(event.currentTarget);
    const code = `TPIBWV${Math.floor(100000 + Math.random() * 900000)}`;
    const order = {
      code,
      customer_name: String(data.get("name") ?? "").trim(),
      customer_email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      member_id: member?.user_id ?? null,
      member_number: member?.member_number ?? null,
      shipping_discount: memberDiscount,
      address: {
        country: String(data.get("country") ?? ""),
        city,
        postalCode,
        full: fullAddress,
      },
      items: items.map((item) => ({
        name: item.product.name,
        size: item.size,
        qty: item.qty,
        price: item.product.price,
      })),
      subtotal,
      shipping,
      discount,
      total,
      payment_method: "qris",
      status: "Menunggu pembayaran",
      payment_status: "Belum dibayar",
      shipping_courier: couriers.find((item) => item.id === courier)?.name ?? "JNE",
      shipping_service: serviceLabel[service],
      shipping_insurance: insurance,
    };

    if (supabase) {
      const { error } = await supabase.from("orders").insert(order);
      if (error) {
        setSaveError(error.message);
        setSubmitted(true);
        return;
      }
      clear();
      router.push(`/orders/detail?code=${encodeURIComponent(code)}`);
      return;
    }
    setSubmitted(true);
  }

  function applyVoucher() {
    if (voucher.trim().toUpperCase() === "RV10") {
      setVoucherApplied(true);
      setVoucherNote("RV10 aktif — 10% potongan diterapkan.");
    } else {
      setVoucherApplied(false);
      setVoucherNote("Kode belum dikenali. Coba RV10.");
    }
  }

  return (
    <div className="rv-checkout">
      <section className="rv-checkout-band">
        <div className="container rv-band-inner">
          <div>
            <p className="rv-band-kicker">Checkout / 01</p>
            <h2>
              Satu langkah lagi
              <br />
              sebelum lari.
            </h2>
          </div>
          <ol className="rv-steps" aria-label="Progres checkout">
            <li className="active">
              <span>01</span> Pengiriman
            </li>
            <li className="active">
              <span>02</span> Pembayaran
            </li>
            <li>
              <span>03</span> Selesai
            </li>
          </ol>
        </div>
      </section>

      <div className="container rv-checkout-grid">
        <form
          id="checkout-form"
          className="rv-form"
          onSubmit={handleSubmit}
        >
          {submitted && (
            <div className="rv-success" role="status">
              {saveError
                ? `Pesanan dibuat di browser, tetapi gagal dikirim ke database: ${saveError}`
                : "Pesanan tersimpan. Status dapat dilihat dari halaman admin."}
            </div>
          )}

          <section className="rv-block">
            <div className="rv-block-head">
              <span className="rv-num">01</span>
              <div>
                <h3>Kirim ke mana?</h3>
                <p>Pastikan nomor HP aktif agar kurir bisa menghubungi kamu.</p>
              </div>
            </div>

            <p className="rv-origin">Dikirim dari: {shippingOrigin}</p>

            <div className="rv-fields">
              <label className="rv-field wide">
                <span>Nama lengkap penerima</span>
                <input
                  name="name"
                  type="text"
                  placeholder="Nama lengkap sesuai penerima paket"
                  required
                />
              </label>

              <label className="rv-field wide">
                <span>Email untuk struk</span>
                <input name="email" type="email" placeholder="nama@email.com" />
              </label>

              <label className="rv-field">
                <span>Nomor HP</span>
                <input name="phone" type="tel" placeholder="08xxxxxxxxxx" required />
              </label>

              <label className="rv-field">
                <span>Negara</span>
                <select name="country" defaultValue="Indonesia">
                  <option>Indonesia</option>
                  <option>Malaysia</option>
                  <option>Singapura</option>
                </select>
              </label>

              <label className="rv-field">
                <span>Kota dan kecamatan</span>
                <input
                  name="city"
                  type="text"
                  list="rv-regions"
                  placeholder="Cari: Bandung Kidul, Bandung"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  required
                />
                <datalist id="rv-regions">
                  {regions.map((region) => (
                    <option key={region} value={region} />
                  ))}
                </datalist>
              </label>

              <label className="rv-field">
                <span>Kode pos</span>
                <input
                  name="postalCode"
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 40164"
                  value={postalCode}
                  onChange={(event) =>
                    setPostalCode(event.target.value.replace(/\D/g, ""))
                  }
                />
              </label>

              <label className="rv-field wide">
                <span>Alamat lengkap</span>
                <textarea
                  name="address"
                  rows={2}
                  placeholder="Jalan, nomor rumah, RT/RW, patokan"
                  value={fullAddress}
                  onChange={(event) => setFullAddress(event.target.value)}
                  required
                />
              </label>
            </div>
          </section>

          <section className="rv-block">
            <div className="rv-block-head">
              <span className="rv-num">02</span>
              <div>
                <h3>Seberapa cepat?</h3>
                <p>Pilih layanan pengiriman yang paling pas.</p>
              </div>
            </div>

            {member ? (
              <p className="rv-member-hint">
                Member {memberCode(member.member_number)} aktif &middot;{" "}
                {freeShipping
                  ? "ongkir kamu GRATIS 100% berkat review yang kamu kirim."
                  : "ongkir kamu sudah dipotong 50%. Kirim review untuk ongkir gratis 100%."}
              </p>
            ) : (
              <p className="rv-member-hint">
                <Link href="/member">Jadi member Runners Velocity</Link> untuk potongan
                50% ongkos kirim.
              </p>
            )}

            {addressReady ? (
              <>
                <div className="rv-shipping">
                  {shippingOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`rv-ship-card ${courier === option.id ? "active" : ""}`}
                      onClick={() => setCourier(option.id)}
                      aria-pressed={courier === option.id}
                    >
                      <span className="rv-ship-arrow" aria-hidden="true">
                        &rarr;
                      </span>
                      <strong>{option.name}</strong>
                      <small>
                        {service === "reguler" ? option.etaReguler : option.etaCepat}
                      </small>
                      <b>{formatIDR(option.price)}</b>
                    </button>
                  ))}
                </div>

                <div className="rv-service">
                  <p className="rv-service-title">Layanan pengiriman</p>
                  <div className="rv-service-options">
                    {(["reguler", "cepat"] as ServiceId[]).map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={service === option ? "active" : ""}
                        onClick={() => setService(option)}
                        aria-pressed={service === option}
                      >
                        <strong>{serviceLabel[option]}</strong>
                        <small>
                          {option === "reguler"
                            ? "Lebih hemat"
                            : `+ ${formatIDR(5000)} · lebih cepat`}
                        </small>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="rv-insurance">
                  <input
                    type="checkbox"
                    checked={insurance}
                    onChange={(event) => setInsurance(event.target.checked)}
                  />
                  <span>
                    <strong>Pengembalian penuh dengan asuransi</strong>
                    <small>
                      Lindungi pesanan dengan asuransi pengembalian dana penuh
                    </small>
                  </span>
                  <b>+ {formatIDR(INSURANCE_COST)}</b>
                </label>

                <p className="rv-hint rv-ship-note">
                  Ongkir dihitung dari Cimahi ke alamat kamu (
                  {shippingZones[zone].label}).
                </p>
              </>
            ) : (
              <p className="rv-ship-empty">
                Isi <strong>alamat lengkap</strong> dan <strong>kode pos</strong>{" "}
                untuk melihat ongkir dari Cimahi ke alamat kamu.
              </p>
            )}
          </section>

          <section className="rv-block">
            <div className="rv-block-head">
              <span className="rv-num">03</span>
              <div>
                <h3>Bayar dengan apa?</h3>
                <p>Semua transaksi ditampilkan dalam Rupiah.</p>
              </div>
            </div>

            <div className="rv-payments">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  className={`rv-pay ${payment === method.id ? "active" : ""}`}
                  onClick={() => setPayment(method.id)}
                  aria-pressed={payment === method.id}
                >
                  <span className="rv-pay-badge">{method.badge}</span>
                  <span>
                    <strong>{method.label}</strong>
                    <small>{method.hint}</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="rv-qris">
              <QrisImage />
              <div>
                <strong>Bayar dengan QRIS Bank Blu</strong>
                <p>
                  No. rekening: <strong>009327280009</strong>. Scan QR setelah
                  pesanan dibuat, lalu konfirmasi pembayaran dengan ID pesanan kamu.
                </p>
              </div>
            </div>
          </section>

          <label className="rv-field wide rv-message">
            <span>Pesan untuk kurir <em>opsional</em></span>
            <textarea rows={2} placeholder="Contoh: titip ke resepsionis" />
          </label>
        </form>

        <aside className="rv-summary">
          <div className="rv-summary-top">
            <p>Ringkasan</p>
            <h3>Pesanan kamu</h3>
          </div>

          <div className="rv-summary-items">
            {items.length === 0 ? (
              <div className="rv-summary-empty">
                Keranjang masih kosong.
                <br />
                <Link href="/#shop">Cari sepatu dulu</Link>
              </div>
            ) : (
              items.map((item) => (
                <div className="rv-summary-item" key={item.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className={hasWidePreview(item.product) ? "rv-fill" : ""}
                  />
                  <div>
                    <strong>{item.product.name}</strong>
                    <p>
                      {item.product.color} &middot; {item.size} &middot; {item.qty}x
                    </p>
                    <span>{formatIDR(item.product.price * item.qty)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <details className="rv-promo" open>
            <summary>
              Punya kode promo? <span aria-hidden="true">+</span>
            </summary>
            <div className="rv-promo-row">
              <input
                type="text"
                value={voucher}
                onChange={(event) => setVoucher(event.target.value)}
                placeholder="Masukkan kode"
                aria-label="Kode promo"
              />
              <button type="button" onClick={applyVoucher}>
                Pakai
              </button>
            </div>
            {voucherNote && <p className="rv-promo-note">{voucherNote}</p>}
          </details>

          <div className="rv-lines">
            <div className="rv-line">
              <span>Subtotal · {itemCount} barang</span>
              <strong>{formatIDR(subtotal)}</strong>
            </div>
            {voucherApplied && (
              <div className="rv-line">
                <span>Potongan promo</span>
                <strong>-{formatIDR(discount)}</strong>
              </div>
            )}
            {member && memberDiscount > 0 && (
              <div className="rv-line rv-member-line">
                <span>
                  Diskon member {memberCode(member.member_number)} (
                  {freeShipping ? "100% ongkir gratis" : "50% ongkir"})
                </span>
                <strong>-{formatIDR(memberDiscount)}</strong>
              </div>
            )}
            <div className="rv-line">
              <span>
                Pengiriman
                {addressReady &&
                  ` · ${couriers.find((item) => item.id === courier)?.name} ${serviceLabel[service]}${insurance ? " + Asuransi" : ""}`}
              </span>
              <strong>
                {addressReady ? formatIDR(shipping) : "Belum dihitung"}
              </strong>
            </div>
          </div>

          <div className="rv-total">
            <span>Total bayar</span>
            <strong>{formatIDR(total)}</strong>
          </div>

          <button
            type="submit"
            form="checkout-form"
            className="rv-submit"
          >
            Konfirmasi pesanan <span aria-hidden="true">&rarr;</span>
          </button>

          <div className="rv-trust">
            <span>&#9670; Terenkripsi</span>
            <span>&#9670; Tanpa biaya tersembunyi</span>
          </div>
          <p className="rv-legal">
            Dengan melanjutkan, kamu menyetujui Syarat &amp; Ketentuan Running Velocity.
          </p>
        </aside>
      </div>
    </div>
  );
}
