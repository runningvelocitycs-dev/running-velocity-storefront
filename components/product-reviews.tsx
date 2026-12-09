"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { getMember, memberCode, type Member } from "@/lib/members";
import {
  hasReviewed,
  listReviews,
  submitReview,
  type Review,
} from "@/lib/reviews";

function Stars({ value }: { value: number }) {
  return (
    <span className="rv-stars" aria-label={`${value} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= value ? "on" : ""}>
          &#9733;
        </span>
      ))}
    </span>
  );
}

export function ProductReviews({
  article,
  gender,
  productName,
}: {
  article: string;
  gender: string;
  productName: string;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [member, setMember] = useState<Member | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listReviews(article).then(setReviews);
    getMember().then((row) => {
      setMember(row);
      if (row) void hasReviewed(article, productName).then(setReviewed);
    });
  }, [article, productName]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const error = await submitReview({
      article,
      gender,
      productName,
      rating,
      comment,
      image,
    });
    setBusy(false);
    if (error) {
      setMessage(error);
      return;
    }
    setComment("");
    setImage(null);
    setRating(5);
    setReviewed(true);
    setMessage(
      "Review terkirim! Admin akan meninjaunya dulu sebelum tampil. Ongkir gratis 100% aktif setelah review disetujui.",
    );
    setReviews(await listReviews(article));
  }

  const average = reviews.length
    ? reviews.reduce((total, item) => total + item.rating, 0) / reviews.length
    : 0;

  return (
    <section className="rv-reviews" id="reviews">
      <div className="rv-reviews-head">
        <div>
          <p className="eyebrow">Review pembeli</p>
          <h2>Kata pelari lain</h2>
        </div>
        <p className="rv-review-summary">
          {reviews.length
            ? `${average.toFixed(1)} / 5 · ${reviews.length} review`
            : "Belum ada review"}
        </p>
      </div>

      {reviews.length ? (
        <div className="rv-review-list">
          {reviews.map((review) => (
            <article key={review.id} className="rv-review-card">
              <div className="rv-review-card-head">
                <div>
                  <strong>{review.author_name}</strong>
                  {review.member_number ? (
                    <span className="rv-review-member">
                      Member {memberCode(review.member_number)}
                    </span>
                  ) : null}
                </div>
                <time dateTime={review.created_at}>
                  {new Date(review.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </div>
              <Stars value={review.rating} />
              <p>{review.comment}</p>
              {review.image_url ? (
                <a
                  href={review.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rv-review-photo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={review.image_url} alt="Foto dari review pembeli" />
                </a>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="rv-review-empty">
          Belum ada review untuk {productName}. Jadi yang pertama berbagi!
        </p>
      )}

      {member ? (
        <form className="rv-review-form" onSubmit={handleSubmit}>
          <div className="rv-review-form-head">
            <h3>Tulis review kamu</h3>
            <p>
              Member {memberCode(member.member_number)} &middot; review disetujui
              admin mendapat <strong>ongkir gratis 100%</strong>.
            </p>
          </div>

          {reviewed ? (
            <p className="rv-review-done">
              Kamu sudah memberi review untuk produk ini. Terima kasih! Satu
              member hanya bisa memberi satu review per produk.
            </p>
          ) : (
            <>
              <div className="rv-review-rating">
            <span>Rating</span>
            <div role="group" aria-label="Pilih rating bintang">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={star <= rating ? "active" : ""}
                  aria-label={`${star} bintang`}
                  aria-pressed={star === rating}
                  onClick={() => setRating(star)}
                >
                  &#9733;
                </button>
              ))}
            </div>
          </div>

          <label>
            Komentar
            <textarea
              rows={4}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Ceritakan kenyamanan, ukuran, atau kualitas produknya..."
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </label>

          <label>
            Foto (opsional)
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
          </label>

          <button className="rv-review-submit" type="submit" disabled={busy}>
            {busy ? "Mengirim..." : "Kirim review"}
          </button>
          <p className="rv-review-note">
            Review akan tampil di web setelah disetujui admin.
          </p>
            </>
          )}
          {message ? <p className="rv-review-message">{message}</p> : null}
        </form>
      ) : (
        <div className="rv-review-join">
          <p>
            Hanya <strong>member</strong> yang bisa memberi review. Review yang
            disetujui admin memberi potongan <strong>100% ongkos kirim</strong>.
          </p>
          <Link href="/member" className="rv-review-join-link">
            Masuk / jadi member &rarr;
          </Link>
        </div>
      )}
    </section>
  );
}
