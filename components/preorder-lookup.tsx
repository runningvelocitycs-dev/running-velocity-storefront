"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function PreorderLookup() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = code.trim();
    if (value) router.push(`/preorders/detail?code=${encodeURIComponent(value)}`);
  }

  return (
    <form className="preorder-lookup" onSubmit={handleSubmit}>
      <label htmlFor="preorder-code">ID pre-order kamu</label>
      <div className="preorder-lookup-row">
        <input
          id="preorder-code"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Contoh: PO-1712345678900-ABCD"
          required
        />
        <button type="submit" className="button button-primary">
          Cek pre-order
        </button>
      </div>
      <p>ID pre-order muncul setelah kamu mengirim form pre-order pada produk.</p>
    </form>
  );
}
