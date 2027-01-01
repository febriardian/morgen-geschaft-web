import { useRef } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, X, ChevronRight } from "lucide-react";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";

export function ReviewForm({
  form,
  setForm,
  products,
  ratingInput,
  photoFile,
  setPhotoFile,
  photoPreview,
  submitting,
  error,
  setError,
  onSubmit,
  onClose,
  t,
}) {
  const nameRef = useRef(null);
  const dialogRef = useModalAccessibility({
    open: true,
    onClose,
    canClose: !submitting,
    initialFocusRef: nameRef,
  });
  return createPortal(
    <div
      className="customer-review-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <form
        ref={dialogRef}
        className="customer-review-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-form-title"
        onSubmit={(event) => {
          event.preventDefault();
          if (!submitting) onSubmit();
        }}
      >
        <header>
          <h2 id="review-form-title">{t("Tulis ulasan", "Write a review")}</h2>
          <button
            type="button"
            className="customer-review-close"
            onClick={onClose}
            disabled={submitting}
            aria-label={t("Tutup ulasan", "Close review")}
          >
            <X size={20} />
          </button>
        </header>
        <div className="customer-review-form-body">
          <div className="customer-review-form-fields">
            <label htmlFor="review-name">
              {t("Nama", "Name")}
              <input
                ref={nameRef}
                id="review-name"
                autoComplete="name"
                required
                value={form.nama}
                onChange={(event) => setForm({ ...form, nama: event.target.value })}
                placeholder={t("Nama kamu", "Your name")}
              />
            </label>
            <label htmlFor="review-product">
              {t("Produk", "Product")} <small>{t("Opsional", "Optional")}</small>
              <select
                id="review-product"
                value={form.produk}
                onChange={(event) => setForm({ ...form, produk: event.target.value })}
              >
                <option value="">{t("Pilih produk", "Choose product")}</option>
                {products.map((product) => (
                  <option key={product.id} value={product.name}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="customer-review-form-rating">
            <span>{t("Rating", "Rating")}</span>
            {ratingInput}
            <small>{form.rating} / 5</small>
          </div>
          <label htmlFor="review-comment">
            {t("Ulasan", "Review")}
            <textarea
              id="review-comment"
              required
              minLength={10}
              rows={4}
              value={form.komentar}
              onChange={(event) => setForm({ ...form, komentar: event.target.value })}
              placeholder={t(
                "Bagaimana produk dan pengirimannya?",
                "How were the product and delivery?"
              )}
              aria-describedby="review-comment-hint"
            />
          </label>
          <small id="review-comment-hint">
            {t("Minimal 10 karakter.", "At least 10 characters.")}
          </small>
          <div className="customer-review-upload">
            {photoPreview ? (
              <>
                <img src={photoPreview} alt={t("Pratinjau foto ulasan", "Review photo preview")} />
                <span>
                  {photoFile?.name}
                  <button type="button" onClick={() => setPhotoFile(null)}>
                    {t("Hapus foto", "Remove photo")}
                  </button>
                </span>
              </>
            ) : (
              <>
                <label className="customer-review-upload-button">
                  <ImagePlus size={19} />
                  {t("Tambah foto", "Add photo")}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (
                        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
                        file.size > 2 * 1024 * 1024
                      ) {
                        setError(
                          t(
                            "Pilih JPG, PNG, atau WebP, maksimal 2 MB.",
                            "Choose JPG, PNG, or WebP, up to 2 MB."
                          )
                        );
                        event.target.value = "";
                        return;
                      }
                      setError("");
                      setPhotoFile(file);
                    }}
                  />
                </label>
                <small>
                  {t("Opsional · JPG, PNG, WebP · 2 MB", "Optional · JPG, PNG, WebP · 2 MB")}
                </small>
              </>
            )}
          </div>
          {error && (
            <p className="customer-review-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer>
          <small>{t("Tampil setelah diperiksa admin.", "Published after admin review.")}</small>
          <button
            className="customer-review-primary"
            type="submit"
            disabled={submitting || !form.nama.trim() || !form.komentar.trim()}
          >
            {submitting ? t("Mengirim...", "Submitting...") : t("Kirim ulasan", "Submit review")}
            <ChevronRight size={17} />
          </button>
        </footer>
      </form>
    </div>,
    document.body
  );
}
