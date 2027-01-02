import { Check, ChevronRight, Info, RotateCcw, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { OptimizedImage } from "../../components/shared/Media.jsx";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { formatIDR, resolveProductImage } from "../../utils/general.js";
import { quizText } from "./skinQuizData.js";
import { ROUTINE_CATEGORY_LABELS } from "./skinRoutinePreferences.js";
import { SkinQuizPlanControls } from "./SkinQuizPlanControls.jsx";

export function SkinQuizResult({
  result,
  plan,
  budgetInput,
  ownedCategories,
  onBudgetChange,
  onOwnedChange,
  productsLoading,
  addedProductId,
  onOpen,
  onAdd,
  canAdd,
  hasSavedResult,
  onRemoveSaved,
  onRestart,
  onBrowseCatalog,
}) {
  const { locale, t } = useLocale();
  const allOwned = plan.categories.every((category) => category.status === "owned");
  const unavailable = plan.categories.every((category) =>
    ["owned", "unavailable"].includes(category.status)
  );

  return (
    <section
      className="skin-quiz-panel skin-quiz-result-card"
      aria-labelledby="skin-quiz-result-title"
    >
      <div className="skin-quiz-result-summary">
        <div>
          <span className="skin-quiz-result-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            {t("HASIL KUIS", "QUIZ RESULT")}
          </span>
          <h2 id="skin-quiz-result-title">{quizText(result.profileContent.label, locale)}</h2>
          <div className="skin-quiz-result-tags">
            <span>{quizText(result.concernContent.label, locale)}</span>
            {result.profile.sensitive && (
              <span>{t("Mudah terasa tidak nyaman", "Prone to discomfort")}</span>
            )}
          </div>
        </div>
        <aside className="skin-quiz-result-note">
          <Info size={21} aria-hidden="true" />
          <strong>{t("Hasil ini bukan diagnosis.", "This result is not a diagnosis.")}</strong>
          <small>
            {t("Ikuti petunjuk pada label produk.", "Follow the directions on the product label.")}
          </small>
        </aside>
      </div>

      <SkinQuizPlanControls
        budgetInput={budgetInput}
        ownedCategories={ownedCategories}
        onBudgetChange={onBudgetChange}
        onOwnedChange={onOwnedChange}
        plan={plan}
        loading={productsLoading}
      />

      <div className="skin-quiz-recommendations">
        <div className="skin-quiz-recommendations-head">
          <div>
            <h3>{t("Pilihan Produk", "Product Picks")}</h3>
          </div>
        </div>
        {productsLoading ? (
          <div className="skin-quiz-empty" role="status">
            <strong>
              {t("Memeriksa produk yang tersedia...", "Checking available products...")}
            </strong>
          </div>
        ) : !plan.valid ? (
          <div className="skin-quiz-empty">
            <strong>{t("Periksa budget terlebih dahulu.", "Check your budget first.")}</strong>
          </div>
        ) : plan.recommendations.length ? (
          <div className="skin-quiz-product-grid" data-count={plan.recommendations.length}>
            {plan.recommendations.map(({ product, reason, budgetAdjusted }) => {
              const added = addedProductId === product.id;
              return (
                <article className="skin-quiz-product-card" key={product.id}>
                  <div className="skin-quiz-product-image">
                    <OptimizedImage
                      src={resolveProductImage(product)}
                      alt={product.name}
                      sizes="(max-width: 680px) 112px, (max-width: 900px) 50vw, 33vw"
                    />
                    <span className="skin-quiz-product-step">
                      {quizText(ROUTINE_CATEGORY_LABELS[product.category], locale)}
                    </span>
                  </div>
                  <div className="skin-quiz-product-copy">
                    <h4>{product.name}</h4>
                    <p className="skin-quiz-product-reason">{reason}</p>
                    {budgetAdjusted && (
                      <p className="skin-routine-choice-note">
                        {t("Alternatif sesuai budget.", "Budget-friendly alternative.")}
                      </p>
                    )}
                    <div className="skin-quiz-product-meta">
                      <strong>{formatIDR(product.price)}</strong>
                      <small>{t(`Stok ${product.stock}`, `${product.stock} in stock`)}</small>
                    </div>
                    <div className="skin-quiz-product-actions">
                      <button
                        type="button"
                        className="skin-quiz-product-detail"
                        onClick={() => onOpen(product)}
                      >
                        {t("Lihat detail", "View details")}
                      </button>
                      <button
                        type="button"
                        className={`skin-quiz-product-add${added ? " is-added" : ""}`}
                        disabled={!canAdd}
                        onClick={() => onAdd(product)}
                      >
                        {added ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <ShoppingBag size={13} aria-hidden="true" />
                        )}
                        {added ? t("Ditambahkan", "Added") : t("Tambah", "Add")}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="skin-quiz-empty">
            <strong>
              {allOwned
                ? t(
                    "Tiga kategori ini sudah kamu miliki.",
                    "You already own products in all three categories."
                  )
                : unavailable
                  ? t(
                      "Belum ada pilihan tambahan yang sesuai dan tersedia.",
                      "No matching additional products are available."
                    )
                  : t("Belum ada pilihan dalam budget ini.", "No products fit this budget.")}
            </strong>
            <p>
              {allOwned
                ? t(
                    "Tidak ada produk tambahan dalam rencana ini.",
                    "This plan has no additional products."
                  )
                : t(
                    "Ubah budget atau lihat pilihan lain di katalog.",
                    "Adjust your budget or browse the catalog."
                  )}
            </p>
          </div>
        )}
      </div>
      <div className="skin-quiz-bottom-actions">
        {hasSavedResult && (
          <p className="skin-quiz-saved-status">
            {t("Tersimpan di perangkat ini.", "Saved on this device.")}
          </p>
        )}
        {hasSavedResult && (
          <button type="button" className="skin-quiz-secondary" onClick={onRemoveSaved}>
            <Trash2 size={14} aria-hidden="true" />
            {t("Hapus hasil tersimpan", "Delete saved result")}
          </button>
        )}
        <button type="button" className="skin-quiz-secondary" onClick={onRestart}>
          <RotateCcw size={14} aria-hidden="true" />
          {t("Ulangi kuis", "Retake quiz")}
        </button>
        <button type="button" className="skin-quiz-primary" onClick={onBrowseCatalog}>
          {t("Lihat semua produk", "View all products")}
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
