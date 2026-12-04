"use client";

import { useRouter } from "next/navigation";
import { formatIDR } from "@/lib/format";
import { hasWidePreview } from "@/lib/products";
import { useCart } from "./cart-provider";

export function CartDrawer() {
  const router = useRouter();
  const { items, subtotal, isOpen, closeCart, setQty, remove } = useCart();

  return (
    <div
      className={`cart-layer ${isOpen ? "is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        className="cart-overlay"
        aria-label="Tutup keranjang"
        onClick={closeCart}
      />

      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Keranjang belanja">
        <div className="cart-head">
          <div>
            <p className="eyebrow">Keranjang</p>
            <h2>Tas belanja</h2>
          </div>
          <button type="button" className="icon-button" onClick={closeCart} aria-label="Tutup">
            &times;
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon">&#9711;</span>
            <p>Belum ada produk di keranjang.</p>
            <button type="button" className="button button-outline" onClick={closeCart}>
              Lanjut belanja
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <div className="cart-item" key={item.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className={hasWidePreview(item.product) ? "rv-fill" : ""}
                  />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.product.name}</p>
                    <p className="cart-item-meta">
                      {item.product.color} &middot; Ukuran {item.size}
                    </p>
                    <p className="cart-item-price">{formatIDR(item.product.price)}</p>
                    <div className="qty-row">
                      <button
                        type="button"
                        onClick={() => setQty(item.key, item.qty - 1)}
                        aria-label="Kurangi jumlah"
                      >
                        -
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(item.key, item.qty + 1)}
                        aria-label="Tambah jumlah"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="remove-link"
                        onClick={() => remove(item.key)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-foot">
              <div className="cart-total">
                <span>Subtotal</span>
                <strong>{formatIDR(subtotal)}</strong>
              </div>
              <p className="cart-note">Ongkir dihitung saat checkout.</p>
              <button
                type="button"
                className="button button-primary button-full"
                onClick={() => {
                  closeCart();
                  router.push("/checkout");
                }}
              >
                Lanjut checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
