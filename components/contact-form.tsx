"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("Pertanyaan produk");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `[${topic}] ${name}`;
    const body = `Nama: ${name}\nTopik: ${topic}\n\n${message}\n\nDikirim dari website Running Velocity.`;
    window.location.href = `mailto:runningvelocity.cs@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label>
        Nama kamu
        <input
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nama lengkap"
        />
      </label>
      <label>
        Topik
        <select value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option>Pertanyaan produk</option>
          <option>Ukuran & stok</option>
          <option>Pesanan / pembayaran</option>
          <option>Pre-order</option>
          <option>Work sama</option>
          <option>Lainnya</option>
        </select>
      </label>
      <label>
        Pesan
        <textarea
          rows={5}
          required
          minLength={10}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ceritakan yang ingin kamu tanyakan..."
        />
      </label>
      <button type="submit" className="button button-primary button-full">
        Buka email & kirim pesan
      </button>
      <p className="form-note">
        Form ini membuka aplikasi email kamu dengan pesan yang sudah siap. Kalau
        tidak terbuka, kirim langsung ke runningvelocity.cs@gmail.com.
      </p>
    </form>
  );
}
