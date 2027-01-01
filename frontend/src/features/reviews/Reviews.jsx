import { useState, useEffect, useMemo } from "react";
import {
  ChevronRight,
  Trash2,
  Check,
  Star,
  BadgeCheck,
  ThumbsUp,
  RotateCcw,
  PenLine,
  MessageSquare,
} from "lucide-react";
import { ReviewForm } from "./ReviewForm.jsx";
import "./Reviews.css";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";
import { API_BASE } from "../../config/constants.js";

// ---------- Testimoni ----------

function StarRating({ value, onChange }) {
  const { t } = useLocale();
  const [hovered, setHovered] = useState(0);
  if (!onChange)
    return (
      <span
        className="customer-review-stars"
        role="img"
        aria-label={t(`${value || 0} dari 5 bintang`, `${value || 0} out of 5 stars`)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={value >= star ? "currentColor" : "none"}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        ))}
      </span>
    );
  return (
    <div className="customer-review-rating-input" role="group" aria-label={t("Rating", "Rating")}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange && onChange(star)}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          aria-label={onChange ? t(`Beri ${star} bintang`, `Give ${star} stars`) : undefined}
          aria-pressed={value === star}
          tabIndex={onChange ? 0 : -1}
          style={{
            background: "none",
            border: "none",
            cursor: onChange ? "pointer" : "default",
            padding: "0",
          }}
        >
          <Star
            size={26}
            fill={(hovered || value) >= star ? "#C97B5E" : "none"}
            color={(hovered || value) >= star ? "#C97B5E" : "#C9C2AD"}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

function reviewTimestamp(value) {
  if (!value) return 0;
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (typeof value?.seconds === "number") return value.seconds * 1000;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function reviewDateLabel(value, locale) {
  const timestamp = reviewTimestamp(value);
  if (!timestamp) return locale === "en" ? "Date unavailable" : "Tanggal tidak tersedia";
  return new Date(timestamp).toLocaleDateString(locale === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function reviewerInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.length ? parts.map((part) => part[0]?.toUpperCase()).join("") : "?";
}

function reviewPhoto(item) {
  const raw =
    item.photoUrl || item.photoDataUrl || item.photo || item.image || item.reviewImage || "";
  if (raw.startsWith("/uploads/") && API_BASE) return `${API_BASE}${raw}`;
  return raw;
}

function TestimoniSection({
  products,
  isAdmin,
  pageMode = false,
  onViewAll,
  openFormOnMount = false,
}) {
  const { locale, t } = useLocale();
  const [testimoni, setTestimoni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(openFormOnMount);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [ratingFilter, setRatingFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [sortFilter, setSortFilter] = useState("newest");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ nama: "", produk: "", rating: 5, komentar: "" });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [helpfulReviews, setHelpfulReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mg_helpful_reviews") || "[]");
    } catch {
      return [];
    }
  });
  const [helpfulCounts, setHelpfulCounts] = useState({});
  const PER_PAGE = 6;

  useEffect(() => {
    if (openFormOnMount) setShowForm(true);
  }, [openFormOnMount]);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return undefined;
    }
    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile]);

  useEffect(() => {
    const openReviewForm = () => {
      setShowForm(true);
      window.requestAnimationFrame(() => {
        document.getElementById("testimoni")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    };

    window.addEventListener("mg:open-review-form", openReviewForm);
    return () => window.removeEventListener("mg:open-review-form", openReviewForm);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await apiFetch(
          "/api/testimoni",
          {},
          { timeoutMs: 12000, expectJson: true }
        );
        const data = await readJsonResponse(response);
        if (!response.ok) throw new Error(data.error || "Gagal memuat ulasan.");
        if (!cancelled) {
          setTestimoni(Array.isArray(data.reviews) ? data.reviews : []);
          setLoadError(false);
        }
      } catch (error) {
        console.error("Gagal memuat testimoni:", error);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const refresh = (event) => {
      const type = event?.detail?.type;
      if (!type || type === "reviews") load();
    };

    load();
    window.addEventListener("mg:public-content-updated", refresh);
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("mg:public-content-updated", refresh);
      window.removeEventListener("focus", load);
    };
  }, [reload]);

  useEffect(() => {
    setHelpfulCounts((current) => {
      const next = { ...current };
      testimoni.forEach((item) => {
        if (next[item.id] === undefined) next[item.id] = Number(item.helpfulCount || 0);
      });
      return next;
    });
  }, [testimoni]);

  useEffect(() => {
    setPage(1);
  }, [ratingFilter, productFilter, sortFilter]);

  const submit = async () => {
    if (!form.nama.trim() || !form.komentar.trim()) return;
    if (form.komentar.trim().length < 10) {
      setFormError(t("Tulis minimal 10 karakter.", "Write at least 10 characters."));
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      let uploadedPhotoUrl = "";
      if (photoFile) {
        const uploadBody = new FormData();
        uploadBody.append("image", photoFile);
        const uploadResponse = await apiFetch(
          "/api/testimoni/photo",
          { method: "POST", body: uploadBody },
          { timeoutMs: 30000, expectJson: true }
        );
        const uploadData = await readJsonResponse(uploadResponse);
        if (!uploadResponse.ok) {
          setFormError(
            uploadData.error ||
              t("Foto gagal diunggah. Coba lagi.", "Photo upload failed. Try again.")
          );
          setSubmitting(false);
          return;
        }
        uploadedPhotoUrl = uploadData.url || "";
      }

      const response = await apiFetch(
        "/api/testimoni",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: form.nama.trim(),
            produk: form.produk,
            rating: form.rating,
            komentar: form.komentar.trim(),
            photoUrl: uploadedPhotoUrl,
            status: "pending",
          }),
        },
        { timeoutMs: 20000, expectJson: true }
      );
      const data = await readJsonResponse(response);
      if (!response.ok) {
        setFormError(
          data.error ||
            t("Ulasan gagal dikirim. Coba lagi.", "Review submission failed. Try again.")
        );
        setSubmitting(false);
        return;
      }

      setForm({ nama: "", produk: "", rating: 5, komentar: "" });
      setPhotoFile(null);
      setShowForm(false);
      setSubmitted(true);
    } catch {
      setFormError(
        t(
          "Ulasan gagal dikirim. Periksa koneksimu.",
          "Review submission failed. Check your connection."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hapus = async (id) => {
    if (!window.confirm(t("Hapus testimoni ini?", "Delete this testimonial?"))) return;
    const [{ deleteDoc, doc }, { db }] = await Promise.all([
      import("firebase/firestore"),
      import("../../services/firebase.js"),
    ]);
    await deleteDoc(doc(db, "testimoni", id));
    setTestimoni((previous) => previous.filter((item) => item.id !== id));
  };

  const toggleHelpful = async (id) => {
    const alreadyHelpful = helpfulReviews.includes(id);
    const nextHelpful = alreadyHelpful
      ? helpfulReviews.filter((reviewId) => reviewId !== id)
      : [...helpfulReviews, id];
    const previousCount = Number(helpfulCounts[id] || 0);
    const optimisticCount = Math.max(0, previousCount + (alreadyHelpful ? -1 : 1));

    setHelpfulReviews(nextHelpful);
    setHelpfulCounts((current) => ({
      ...current,
      [id]: optimisticCount,
    }));

    try {
      localStorage.setItem("mg_helpful_reviews", JSON.stringify(nextHelpful));
    } catch {}

    try {
      const response = await apiFetch(
        `/api/testimoni/${encodeURIComponent(id)}/helpful`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ helpful: !alreadyHelpful }),
        },
        { timeoutMs: 12000, expectJson: true }
      );
      const data = await readJsonResponse(response);
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan respons.");
      setHelpfulCounts((current) => ({
        ...current,
        [id]: Number(data.helpfulCount ?? optimisticCount),
      }));
    } catch {
      setHelpfulReviews(helpfulReviews);
      setHelpfulCounts((current) => ({ ...current, [id]: previousCount }));
      try {
        localStorage.setItem("mg_helpful_reviews", JSON.stringify(helpfulReviews));
      } catch {}
    }
  };

  const avgRating = testimoni.length
    ? (testimoni.reduce((sum, item) => sum + (item.rating || 5), 0) / testimoni.length).toFixed(1)
    : null;

  const filteredReviews = useMemo(() => {
    if (!pageMode) return testimoni;

    const next = testimoni.filter((item) => {
      const ratingMatches =
        ratingFilter === "all" || Number(item.rating || 5) === Number(ratingFilter);
      const productMatches = productFilter === "all" || item.produk === productFilter;
      return ratingMatches && productMatches;
    });

    next.sort((a, b) => {
      if (sortFilter === "rating-desc")
        return (
          Number(b.rating || 5) - Number(a.rating || 5) ||
          reviewTimestamp(b.createdAt) - reviewTimestamp(a.createdAt)
        );
      if (sortFilter === "rating-asc")
        return (
          Number(a.rating || 5) - Number(b.rating || 5) ||
          reviewTimestamp(b.createdAt) - reviewTimestamp(a.createdAt)
        );
      return reviewTimestamp(b.createdAt) - reviewTimestamp(a.createdAt);
    });

    return next;
  }, [pageMode, testimoni, ratingFilter, productFilter, sortFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / PER_PAGE));
  const displayedReviews = pageMode
    ? filteredReviews.slice((page - 1) * PER_PAGE, page * PER_PAGE)
    : filteredReviews.slice(0, 3);
  const reviewFiltersActive =
    pageMode && (ratingFilter !== "all" || productFilter !== "all" || sortFilter !== "newest");

  const resetReviewFilters = () => {
    setRatingFilter("all");
    setProductFilter("all");
    setSortFilter("newest");
  };

  return (
    <section id="testimoni" className={`customer-reviews${pageMode ? " is-page" : ""}`}>
      <div className="customer-reviews-shell">
        <header className="customer-reviews-heading">
          <div>
            {pageMode ? (
              <h1>{t("Ulasan pelanggan", "Customer reviews")}</h1>
            ) : (
              <h2>{t("Ulasan pelanggan", "Customer reviews")}</h2>
            )}
            {!pageMode && avgRating && (
              <div className="customer-reviews-home-score">
                <StarRating value={Math.round(Number(avgRating))} />
                <span>
                  {avgRating} / 5 <span aria-hidden="true">&middot;</span> {testimoni.length}{" "}
                  {t("ulasan", "reviews")}
                </span>
              </div>
            )}
          </div>
          <div className="customer-review-heading-actions">
            {!pageMode && (
              <button type="button" className="customer-review-text-button" onClick={onViewAll}>
                {t("Lihat semua", "View all")}
                <ChevronRight size={16} />
              </button>
            )}
            <button
              type="button"
              className="customer-review-primary"
              onClick={() => {
                setShowForm(true);
                setFormError("");
                setSubmitted(false);
              }}
            >
              <PenLine size={16} />
              {t("Tulis ulasan", "Write a review")}
            </button>
          </div>
        </header>
        {submitted && (
          <p className="customer-review-success" role="status">
            <Check size={18} />
            {t(
              "Ulasan terkirim. Menunggu pemeriksaan admin.",
              "Review submitted. Awaiting admin approval."
            )}
          </p>
        )}
        <div className={pageMode ? "customer-reviews-layout" : undefined}>
          {pageMode && (
            <aside
              className="customer-reviews-summary"
              aria-label={t("Ringkasan rating", "Rating summary")}
            >
              <div className="customer-reviews-score">
                <strong>{loading ? "..." : avgRating || "-"}</strong>
                <span>/ 5</span>
              </div>
              <StarRating value={Math.round(Number(avgRating || 0))} />
              <p>
                {testimoni.length} {t("ulasan", "reviews")}
              </p>
              <div className="customer-reviews-distribution">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = testimoni.filter(
                    (item) => Number(item.rating || 5) === rating
                  ).length;
                  return (
                    <button
                      key={rating}
                      type="button"
                      aria-pressed={ratingFilter === String(rating)}
                      aria-label={t(
                        `Filter ${rating} bintang, ${count} ulasan`,
                        `Filter ${rating} stars, ${count} reviews`
                      )}
                      onClick={() =>
                        setRatingFilter(ratingFilter === String(rating) ? "all" : String(rating))
                      }
                    >
                      <span>
                        {rating}
                        <Star size={11} fill="currentColor" />
                      </span>
                      <span className="customer-reviews-bar">
                        <span
                          style={{
                            width: `${testimoni.length ? (count / testimoni.length) * 100 : 0}%`,
                          }}
                        />
                      </span>
                      <small>{count}</small>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}
          <div className="customer-reviews-results">
            {pageMode && (
              <>
                <div className="customer-reviews-filters">
                  <label>
                    {t("Produk", "Product")}
                    <select
                      value={productFilter}
                      onChange={(event) => setProductFilter(event.target.value)}
                    >
                      <option value="all">{t("Semua produk", "All products")}</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.name}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Rating", "Rating")}
                    <select
                      value={ratingFilter}
                      onChange={(event) => setRatingFilter(event.target.value)}
                    >
                      <option value="all">{t("Semua rating", "All ratings")}</option>
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} {t("bintang", "stars")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Urutkan", "Sort by")}
                    <select
                      value={sortFilter}
                      onChange={(event) => setSortFilter(event.target.value)}
                    >
                      <option value="newest">{t("Terbaru", "Latest")}</option>
                      <option value="rating-desc">{t("Rating tertinggi", "Highest rating")}</option>
                      <option value="rating-asc">{t("Rating terendah", "Lowest rating")}</option>
                    </select>
                  </label>
                </div>
                <div className="customer-reviews-result-count">
                  <span aria-live="polite">
                    {filteredReviews.length} {t("ulasan", "reviews")}
                  </span>
                  {reviewFiltersActive && (
                    <button type="button" onClick={resetReviewFilters}>
                      <RotateCcw size={13} />
                      {t("Hapus filter", "Clear filters")}
                    </button>
                  )}
                </div>
              </>
            )}
            {loading ? (
              <p className="customer-reviews-empty" role="status">
                {t("Memuat ulasan...", "Loading reviews...")}
              </p>
            ) : loadError ? (
              <div className="customer-reviews-empty" role="status">
                <MessageSquare size={24} />
                <h3>{t("Ulasan gagal dimuat", "Reviews could not be loaded")}</h3>
                <button
                  type="button"
                  className="customer-review-text-button"
                  onClick={() => {
                    setLoading(true);
                    setReload((value) => value + 1);
                  }}
                >
                  {t("Coba lagi", "Try again")}
                  <RotateCcw size={14} />
                </button>
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="customer-reviews-empty">
                <MessageSquare size={26} />
                <h3>
                  {reviewFiltersActive
                    ? t("Tidak ada ulasan yang cocok", "No matching reviews")
                    : t("Belum ada ulasan", "No reviews yet")}
                </h3>
                <button
                  type="button"
                  className="customer-review-text-button"
                  onClick={reviewFiltersActive ? resetReviewFilters : () => setShowForm(true)}
                >
                  {reviewFiltersActive
                    ? t("Hapus filter", "Clear filters")
                    : t("Tulis ulasan", "Write a review")}
                  <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="customer-reviews-list">
                  {displayedReviews.map((item) => {
                    const photo = reviewPhoto(item);
                    const verified = Boolean(
                      item.verifiedPurchase || item.verified || item.orderId
                    );
                    const helpful = helpfulReviews.includes(item.id);
                    return (
                      <article key={item.id} className="customer-review-card">
                        <div className="customer-review-card-heading">
                          <div className="customer-review-author">
                            <span className="customer-review-avatar" aria-hidden="true">
                              {reviewerInitials(item.nama)}
                            </span>
                            <div>
                              <strong data-no-translate="true">{item.nama}</strong>
                              <time>{reviewDateLabel(item.createdAt, locale)}</time>
                            </div>
                          </div>
                          <div className="customer-review-card-rating">
                            <StarRating value={item.rating || 5} />
                            {item.featured && <small>{t("Pilihan", "Featured")}</small>}
                          </div>
                          {isAdmin && (
                            <button
                              type="button"
                              className="customer-review-delete"
                              onClick={() => hapus(item.id)}
                              aria-label={t("Hapus ulasan", "Delete review")}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                        <p className="customer-review-comment" data-no-translate="true">
                          {item.komentar}
                        </p>
                        {photo && (
                          <img
                            className="customer-review-photo"
                            src={photo}
                            alt={t(
                              `Foto ulasan dari ${item.nama || "pelanggan"}`,
                              `Review photo from ${item.nama || "customer"}`
                            )}
                            loading="lazy"
                          />
                        )}
                        <footer>
                          <div className="customer-review-product">
                            {item.produk && <span>{item.produk}</span>}
                            {verified && (
                              <small>
                                <BadgeCheck size={14} />
                                {t("Pembelian terverifikasi", "Verified purchase")}
                              </small>
                            )}
                          </div>
                          <button
                            type="button"
                            className="customer-review-helpful"
                            aria-pressed={helpful}
                            onClick={() => toggleHelpful(item.id)}
                          >
                            <ThumbsUp size={14} />
                            {t("Membantu", "Helpful")}
                            {Number(helpfulCounts[item.id] || 0) > 0
                              ? ` (${helpfulCounts[item.id]})`
                              : ""}
                          </button>
                        </footer>
                      </article>
                    );
                  })}
                </div>
                {pageMode && totalPages > 1 && (
                  <nav
                    className="customer-reviews-pagination"
                    aria-label={t("Halaman ulasan", "Review pages")}
                  >
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                      <button
                        key={number}
                        type="button"
                        aria-current={number === page ? "page" : undefined}
                        aria-label={t(`Halaman ${number}`, `Page ${number}`)}
                        onClick={() => {
                          setPage(number);
                          document
                            .getElementById("testimoni")
                            ?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                      >
                        {number}
                      </button>
                    ))}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {showForm && (
        <ReviewForm
          form={form}
          setForm={setForm}
          products={products}
          ratingInput={
            <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
          }
          photoFile={photoFile}
          setPhotoFile={setPhotoFile}
          photoPreview={photoPreview}
          submitting={submitting}
          error={formError}
          setError={setFormError}
          onSubmit={submit}
          onClose={() => setShowForm(false)}
          t={t}
        />
      )}
    </section>
  );
}

export { StarRating, TestimoniSection };
