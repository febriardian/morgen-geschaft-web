import { reviewDateLabel, reviewerInitials, reviewPhoto } from "./reviewPresentation.js";
import { StarRating } from "./StarRating.jsx";
import { ChevronRight, Trash2, BadgeCheck, ThumbsUp, RotateCcw, MessageSquare } from "lucide-react";

export function ReviewResults({
  pageMode,
  t,
  productFilter,
  setProductFilter,
  products,
  ratingFilter,
  setRatingFilter,
  sortFilter,
  setSortFilter,
  filteredReviews,
  reviewFiltersActive,
  resetReviewFilters,
  loading,
  loadError,
  setLoading,
  setReload,
  setShowForm,
  displayedReviews,
  helpfulReviews,
  locale,
  isAdmin,
  hapus,
  toggleHelpful,
  helpfulCounts,
  totalPages,
  page,
  setPage,
}) {
  return (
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
              <select value={sortFilter} onChange={(event) => setSortFilter(event.target.value)}>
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
              const verified = Boolean(item.verifiedPurchase || item.verified || item.orderId);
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
  );
}
