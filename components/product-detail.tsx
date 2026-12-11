"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/format";
import { PREORDER_RULE, savePreorder } from "@/lib/preorders";
import { getMember, memberCode, type Member } from "@/lib/members";
import {
  hasWidePreview,
  usesNaturalGallery,
  type Product,
  type Size,
} from "@/lib/products";
import { useCart } from "./cart-provider";
import { ProductReviews } from "./product-reviews";

export function ProductDetail({
  product,
  variants,
  groupedName,
}: {
  product: Product;
  variants?: Product[];
  groupedName?: string;
}) {
  const { add } = useCart();
  const [variantIndex, setVariantIndex] = useState(0);
  const active = variants?.[variantIndex] ?? product;
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<Size>(active.sizes[0] ?? "M");
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [preorder, setPreorder] = useState(false);
  const [preorderContact, setPreorderContact] = useState("");
  const [preorderError, setPreorderError] = useState("");
  const [preorderSaved, setPreorderSaved] = useState<string | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const galleryImages = variants
    ? variants.flatMap((item) => item.images)
    : product.images;
  const widePreview = hasWidePreview(active);
  const naturalGallery = usesNaturalGallery(active);
  const stock = active.stock[size] ?? 0;

  useEffect(() => {
    getMember().then((row) => {
      setMember(row);
      if (row) setPreorderContact(row.email || row.phone || "");
    });
  }, []);

  function chooseVariant(index: number) {
    const next = variants?.[index];
    if (!next) return;
    const firstImage = variants
      ?.slice(0, index)
      .reduce((count, item) => count + item.images.length, 0);
    setVariantIndex(index);
    setActiveImage(firstImage ?? 0);
    setSize(next.sizes[0] ?? "M");
    setQty(1);
    setPreorder(false);
    setPreorderError("");
    setPreorderSaved(null);
  }
  const needsPreorder = stock === 0;
  const maxQty = needsPreorder ? 10 : Math.max(1, stock);

  async function handleAdd() {
    setPreorderError("");

    if (needsPreorder) {
      if (!member) {
        setPreorderError("Masuk sebagai member dulu untuk pre-order.");
        return;
      }
      if (!preorder) return;
      const contact = preorderContact.trim() || member.email || member.phone || "";
      const isEmail = contact.includes("@");
      const { entry, error } = await savePreorder({
        product: active.name,
        article: active.article,
        size,
        qty,
        contact,
        price: active.price,
        member_number: member.member_number,
        member_name: member.full_name,
        email: isEmail ? contact : member.email,
        phone: isEmail ? member.phone : contact,
      });
      if (error || !entry) {
        setPreorderError(error ?? "Pre-order gagal disimpan.");
        return;
      }
      setPreorderSaved(entry.id);
      return;
    }

    add(active, size, Math.min(qty, stock));
    setPreorderSaved(null);
  }

  useEffect(() => {
    if (!sizeGuideOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSizeGuideOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [sizeGuideOpen]);

  return (
    <div className="container detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/#shop">Shop</Link>
        <span>/</span>
        <span>{groupedName ?? active.name}</span>
      </nav>

      <div className="detail-layout">
        <div className="detail-gallery">
          <div
            className={`detail-main-image ${
              naturalGallery ? "olive-natural" : widePreview ? "wide" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={galleryImages[activeImage]} alt={groupedName ?? active.name} />
          </div>
          <div className="detail-thumbs">
            {galleryImages.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                className={`${index === activeImage ? "active" : ""} ${
                  naturalGallery ? "olive-natural" : widePreview ? "wide" : ""
                }`}
                onClick={() => setActiveImage(index)}
                aria-label={`Lihat foto ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="detail-info">
          <p className="eyebrow">{groupedName ? active.category : product.category}</p>
          <h1>{groupedName ?? active.name}</h1>
          <p className="detail-price">{formatIDR(active.price)}</p>

          <div className="detail-color">
            <span className="color-dot" style={{ backgroundColor: active.colorHex }} />
            Warna: <strong>{active.color}</strong>
          </div>

          {variants && variants.length > 1 && (
            <div className="option-block">
              <div className="option-head">
                <span>Model lengan</span>
              </div>
              <div className="sleeve-options">
                {variants.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={variantIndex === index ? "active" : ""}
                    aria-pressed={variantIndex === index}
                    onClick={() => chooseVariant(index)}
                  >
                    <strong>{item.sleeve}</strong>
                    <small>{formatIDR(item.price)}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="option-block">
            <div className="option-head">
              <span>Ukuran</span>
              <button
                type="button"
                className="size-guide-link"
                aria-haspopup="dialog"
                onClick={() => setSizeGuideOpen(true)}
              >
                Size guide
              </button>
            </div>
            <div className="size-options">
              {active.sizes.map((option) => {
                const optionStock = active.stock[option] ?? 0;
                return (
                  <button
                    key={option}
                    type="button"
                    className={`${size === option ? "active" : ""} ${
                      optionStock === 0 ? "out-of-stock" : ""
                    }`}
                    onClick={() => {
                      setSize(option);
                      setQty(1);
                      setPreorder(false);
                      setPreorderError("");
                      setPreorderSaved(null);
                    }}
                  >
                    {option}
                    {optionStock === 0 && (
                      <span className="size-po">PO</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className={`stock-info ${needsPreorder ? "is-empty" : ""}`}>
              {needsPreorder
                ? "Stok habis · ukuran ini bisa dipesan dengan pre-order"
                : `Stok tersedia: ${stock} pcs`}
            </p>
          </div>

          <div className="option-block">
            <div className="option-head">
              <span>Jumlah</span>
            </div>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                aria-label="Kurangi jumlah"
              >
                -
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
                aria-label="Tambah jumlah"
              >
                +
              </button>
            </div>
          </div>

          {needsPreorder && (
            <div className="preorder-box">
              <strong>Stok habis? Tetap bisa pesan</strong>
              <p>{PREORDER_RULE}</p>
              {member ? (
                <>
                  <p className="preorder-member-hint">
                    Tercatat sebagai member {memberCode(member.member_number)}.
                    Satu member hanya bisa pre-order sekali per item, dengan
                    jumlah bisa lebih dari 1 pcs.
                  </p>
                  <label className="preorder-check">
                    <input
                      type="checkbox"
                      checked={preorder}
                      onChange={(event) => {
                        setPreorder(event.target.checked);
                        setPreorderError("");
                        setPreorderSaved(null);
                      }}
                    />
                    Pesan ukuran ini dengan pre-order
                  </label>
                  {preorder && (
                    <label className="preorder-contact">
                      <span>Email / HP untuk pemberitahuan (opsional)</span>
                      <input
                        type="text"
                        value={preorderContact}
                        onChange={(event) => setPreorderContact(event.target.value)}
                        placeholder={member.email || "Contoh: 0899xxxxxxx"}
                      />
                    </label>
                  )}
                </>
              ) : (
                <p className="preorder-member-hint">
                  Pre-order hanya untuk member.{" "}
                  <Link href="/member">Masuk / daftar member &rarr;</Link>
                </p>
              )}
              {preorderError && (
                <p className="preorder-error">{preorderError}</p>
              )}
            </div>
          )}

          <button
            type="button"
            className="button button-primary button-full detail-add"
            onClick={handleAdd}
            disabled={needsPreorder && (!preorder || !member)}
          >
            {needsPreorder
              ? preorder
                ? "Pre-order sekarang"
                : "Centang pre-order dulu"
              : "Tambah ke keranjang"}
          </button>

          {preorderSaved && (
            <p className="preorder-success" role="status">
              Pre-order {preorderSaved} tersimpan. Belum perlu bayar sampai kuota 12 pembeli tercapai.{" "}
              <Link href={`/preorders/detail?code=${encodeURIComponent(preorderSaved)}`}>
                Lihat detail pre-order &rarr;
              </Link>
            </p>
          )}

          <p className="detail-shipping">
            Dikirim dari Cimahi &middot; Ongkir mengikuti alamat tujuan.
          </p>

          <div className="detail-description">
            <h2>Deskripsi</h2>
            {active.description.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="size-table-wrap">
            {active.gender === "Wanita" ? (
              <div className="size-chart-poster">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/products/size-chart-wanita.webp"
                  alt="Size chart jersey wanita Running Velocity"
                />
              </div>
            ) : (
              <>
                <h2>Size chart</h2>
                <table className="size-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest (cm)</th>
                      <th>Length (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.sizeChart.map((row) => (
                      <tr key={row.size}>
                        <td>{row.size}</td>
                        <td>{row.chest}</td>
                        <td>{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="size-note">
                  Toleransi &plusmn;1&ndash;1,5 cm. Lebar dada diukur pit to pit.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {sizeGuideOpen && (
        <div className="size-guide-layer is-open">
          <button
            type="button"
            className="size-guide-overlay"
            aria-label="Tutup size guide"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div
            className="size-guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
          >
            <div className="size-guide-head">
              <div>
                <p className="eyebrow">Panduan ukuran</p>
                <h2 id="size-guide-title">Size chart</h2>
                <p className="size-guide-sub">
                  {active.gender} &middot; Running Jersey
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Tutup size guide"
                autoFocus
              >
                &times;
              </button>
            </div>

            {active.gender === "Wanita" ? (
              <div className="size-guide-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/products/size-chart-wanita.webp"
                  alt="Size chart jersey wanita Running Velocity"
                />
              </div>
            ) : (
              <>
                <table className="size-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest (cm)</th>
                      <th>Length (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.sizeChart.map((row) => (
                      <tr key={row.size}>
                        <td>{row.size}</td>
                        <td>{row.chest}</td>
                        <td>{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p className="size-note">
                  Toleransi &plusmn;1&ndash;1,5 cm. Lebar dada diukur pit to pit.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <ProductReviews
        article={active.article}
        gender={active.gender}
        productName={groupedName ?? active.name}
      />
    </div>
  );
}
