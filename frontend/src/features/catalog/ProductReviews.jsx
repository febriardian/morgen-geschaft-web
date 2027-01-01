import { useState, useEffect } from "react";
import { Star, BadgeCheck } from "lucide-react";
import { API_BASE } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import "./ProductReviews.css";

function reviewDateValue(value) {
  if (!value) return 0;
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (typeof value === "object" && typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function reviewDateLabel(value, locale = "id") {
  const timestamp = reviewDateValue(value);
  if (!timestamp) return locale === "en" ? "No Date" : "Tanpa Tanggal";
  return new Date(timestamp).toLocaleDateString(locale === "en" ? "en-GB" : "id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function reviewerInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function reviewPhoto(review) {
  return review?.photoUrl || review?.photo || review?.image || review?.reviewImage || "";
}

function ProductReviews({ productName }) {
  const { locale, t } = useLocale();
  const [prvReviews, setPrvReviews] = useState([]);
  const [prvLoading, setPrvLoading] = useState(true);
  const [prvError, setPrvError] = useState(false);

  useEffect(() => {
    if (!productName) {
      setPrvLoading(false);
      return undefined;
    }

    setPrvLoading(true);
    setPrvError(false);
    setPrvReviews([]);
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`${API_BASE}/api/testimoni`, {
          headers: { Accept: "application/json" },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Gagal mengambil ulasan.");
        const filtered = (Array.isArray(data.reviews) ? data.reviews : [])
          .filter((review) => review.produk === productName)
          .sort((a, b) => reviewDateValue(b.createdAt) - reviewDateValue(a.createdAt));

        if (!cancelled) {
          setPrvReviews(filtered);
          setPrvLoading(false);
        }
      } catch {
        if (!cancelled) {
          setPrvError(true);
          setPrvLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productName]);

  const totalReviews = prvReviews.length;
  const averageRating = totalReviews
    ? prvReviews.reduce((total, review) => total + Number(review.rating || 5), 0) / totalReviews
    : 0;
  const verifiedCount = prvReviews.filter(
    (review) => review.verifiedPurchase || review.verified || review.orderId
  ).length;
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: prvReviews.filter((review) => Number(review.rating || 5) === rating).length,
  }));

  return (
    <section
      className="product-detail-section product-review-section"
      aria-labelledby="product-review-title"
      aria-busy={prvLoading}
    >
      <div className="product-detail-section-heading">
        <h2 id="product-review-title">{t("Ulasan", "Reviews")}</h2>
        {totalReviews > 0 && (
          <div
            className="product-review-score-head"
            aria-label={t(
              "Rating Rata-rata " + averageRating.toFixed(1) + " Dari 5",
              "Average Rating " + averageRating.toFixed(1) + " Out Of 5"
            )}
          >
            <strong>{averageRating.toFixed(1)}</strong>
            <div>
              <div className="product-star-row" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    fill={star <= Math.round(averageRating) ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <span>
                {t(
                  totalReviews + " Ulasan",
                  totalReviews + (totalReviews === 1 ? " Review" : " Reviews")
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {prvLoading ? (
        <div className="product-review-loading">
          <div />
          <div />
          <div />
        </div>
      ) : prvError ? (
        <p className="product-review-empty" role="status">
          {t("Ulasan Belum Bisa Dimuat.", "Reviews Could Not Be Loaded.")}
        </p>
      ) : totalReviews === 0 ? (
        <div className="product-review-empty">
          <Star size={18} aria-hidden="true" />
          <p>{t("Belum Ada Ulasan.", "No Reviews Yet.")}</p>
        </div>
      ) : (
        <>
          <div className="product-review-summary">
            <div className="product-rating-breakdown">
              {distribution.map(({ rating, count }) => (
                <div className="product-rating-row" key={rating}>
                  <span>
                    {rating}
                    <Star size={11} fill="currentColor" />
                  </span>
                  <div className="product-rating-track" aria-hidden="true">
                    <div style={{ width: `${(count / totalReviews) * 100}%` }} />
                  </div>
                  <small>{count}</small>
                </div>
              ))}
            </div>

            {verifiedCount > 0 && (
              <p className="product-review-verification">
                <BadgeCheck size={16} aria-hidden="true" />
                {t(
                  verifiedCount + " Ulasan Terverifikasi",
                  verifiedCount + (verifiedCount === 1 ? " Verified Review" : " Verified Reviews")
                )}
              </p>
            )}
          </div>

          <div className="product-review-grid">
            {prvReviews.slice(0, 6).map((review) => {
              const verified = Boolean(
                review.verifiedPurchase || review.verified || review.orderId
              );
              const photo = reviewPhoto(review);
              return (
                <article className="product-review-card" key={review.id}>
                  <div className="product-review-card-top">
                    <div
                      className="product-star-row"
                      aria-label={t(
                        (review.rating || 5) + " Dari 5 Bintang",
                        (review.rating || 5) + " Out Of 5 Stars"
                      )}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={15}
                          fill={star <= Number(review.rating || 5) ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                    <time>{reviewDateLabel(review.createdAt, locale)}</time>
                  </div>

                  {photo && (
                    <div className="product-review-photo">
                      <img
                        src={photo}
                        alt={t(
                          "Foto Ulasan Dari " + (review.nama || "Pelanggan"),
                          "Review Photo By " + (review.nama || "Customer")
                        )}
                        loading="lazy"
                      />
                    </div>
                  )}

                  <blockquote>“{review.komentar}”</blockquote>

                  <div className="product-review-author">
                    <div className="product-review-avatar">{reviewerInitials(review.nama)}</div>
                    <div>
                      <div className="product-review-author-line">
                        <strong>{review.nama || t("Pelanggan", "Customer")}</strong>
                        {verified && (
                          <span>
                            <BadgeCheck size={14} /> {t("Terverifikasi", "Verified")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalReviews > 6 && (
            <p className="product-review-more">
              {t("6 Dari " + totalReviews + " Ulasan", "6 Of " + totalReviews + " Reviews")}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export { ProductReviews };
