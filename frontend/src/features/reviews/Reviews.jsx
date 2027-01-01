import { ReviewResults } from "./ReviewResults.jsx";
import { reviewTimestamp } from "./reviewPresentation.js";
import { StarRating } from "./StarRating.jsx";
import { useState, useEffect, useMemo } from "react";
import { ChevronRight, Check, Star, PenLine } from "lucide-react";
import { ReviewForm } from "./ReviewForm.jsx";
import "./Reviews.css";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";

// ---------- Testimoni ----------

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
          <ReviewResults
            pageMode={pageMode}
            t={t}
            productFilter={productFilter}
            setProductFilter={setProductFilter}
            products={products}
            ratingFilter={ratingFilter}
            setRatingFilter={setRatingFilter}
            sortFilter={sortFilter}
            setSortFilter={setSortFilter}
            filteredReviews={filteredReviews}
            reviewFiltersActive={reviewFiltersActive}
            resetReviewFilters={resetReviewFilters}
            loading={loading}
            loadError={loadError}
            setLoading={setLoading}
            setReload={setReload}
            setShowForm={setShowForm}
            displayedReviews={displayedReviews}
            helpfulReviews={helpfulReviews}
            locale={locale}
            isAdmin={isAdmin}
            hapus={hapus}
            toggleHelpful={toggleHelpful}
            helpfulCounts={helpfulCounts}
            totalPages={totalPages}
            page={page}
            setPage={setPage}
          />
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

export { TestimoniSection };

export { StarRating } from "./StarRating.jsx";
