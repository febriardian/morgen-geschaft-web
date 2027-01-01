import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Leaf,
  ChevronRight,
  Check,
  Search,
  Share2,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";
import { LabTag, OptimizedImage } from "../../components/shared/Media.jsx";
import { CATEGORIES } from "../../config/constants.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";
import { formatIDR, resolveProductImage } from "../../utils/general.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { BackInStockNotify } from "./BackInStockNotify.jsx";
import { ProductReviews } from "./ProductReviews.jsx";
import { getVerifiedProductDetails } from "./productDetails.js";
import "./ProductDetailPage.css";

function ProductDetailPage({ product, products, onAdd, onBack, onShare, shared, onOpen }) {
  const { locale, t } = useLocale();
  const allImages = (
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : []
  )
    .map((image) => resolveProductImage(image))
    .filter(Boolean);
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lightboxRef = useModalAccessibility({
    open: lightboxOpen,
    onClose: () => setLightboxOpen(false),
  });
  useEffect(() => {
    setActiveImg(0);
    setLightboxOpen(false);
  }, [product.id]);
  const verifiedDetails = getVerifiedProductDetails(product, products, locale);
  const displayBlurb = verifiedDetails?.summary || product.blurb;
  const displayIngredients = verifiedDetails?.keyIngredients || product.ingredients || [];

  usePageMeta(
    product.name,
    displayBlurb,
    product.image ? `${window.location.origin}${resolveProductImage(product.image)}` : null
  );

  const related = products
    .filter(
      (item) =>
        item.id !== product.id && item.category === product.category && item.category !== "bundle"
    )
    .slice(0, 4);

  const complementary = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.category !== product.category &&
        item.category !== "bundle" &&
        item.stock > 0
    )
    .slice(0, 3);

  const categoryLabelRaw =
    CATEGORIES.find((category) => category.id === product.category)?.label || "Produk";
  const categoryLabel =
    locale === "en" && categoryLabelRaw === "Produk" ? "Product" : categoryLabelRaw;
  const stock = Number(product.stock || 0);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  const fallbackPackaging =
    locale === "en"
      ? {
          facewash: "Flip top tube",
          bodywash: "Flip top bottle",
          sunscreen: "Flip top tube",
          serum: "Bottle",
          bundle: "Packed together as one bundle",
        }
      : {
          facewash: "Tube flip-top",
          bodywash: "Botol flip-top",
          sunscreen: "Tube flip-top",
          serum: "Botol",
          bundle: "Dikemas sebagai satu paket",
        };

  const detailRows = [
    {
      label: t("Isi", "Contents"),
      value:
        product.netContent ||
        verifiedDetails?.content ||
        product.content ||
        product.volume ||
        product.isi ||
        (product.category === "bundle"
          ? t(
              `${product.bundleItems?.length || 0} produk`,
              `${product.bundleItems?.length || 0} products`
            )
          : t("Belum dicantumkan", "Not specified")),
    },
    { label: t("Kategori", "Category"), value: verifiedDetails?.category || categoryLabel },
    { label: t("Kondisi", "Condition"), value: t("Baru & tersegel", "New and sealed") },
    ...(product.bpomNumber ? [{ label: "BPOM", value: product.bpomNumber }] : []),
    ...(product.batchInfo ? [{ label: t("Batch", "Batch"), value: product.batchInfo }] : []),
    ...(product.expiryInfo
      ? [{ label: t("Kedaluwarsa", "Expiry"), value: product.expiryInfo }]
      : []),
    {
      label: t("Pengemasan", "Packaging"),
      value:
        verifiedDetails?.packaging ||
        product.packaging ||
        fallbackPackaging[product.category] ||
        t("Kemasan produk", "Product packaging"),
    },
  ];

  const benefitRows = [
    {
      label: t("Cocok Untuk", "Suitable For"),
      value:
        verifiedDetails?.suitableFor ||
        product.suitableFor ||
        product.skinType ||
        t("Ikuti Keterangan Pada Kemasan", "Follow The Product Label"),
    },
    {
      label: t("Ketersediaan", "Availability"),
      value: isOutOfStock
        ? t("Stok Habis", "Out Of Stock")
        : t("Stok " + stock, stock + " In Stock"),
    },
    { label: t("Harga", "Price"), value: formatIDR(product.price) },
  ];

  return (
    <main className="product-detail-page">
      <div className="product-detail-shell">
        <button type="button" onClick={onBack} className="product-detail-back">
          <ChevronRight size={15} aria-hidden="true" /> {t("Kembali Ke Katalog", "Back To Catalog")}
        </button>
        <div className="product-detail-main">
          <div className="product-detail-gallery-card">
            <button
              type="button"
              onClick={() => allImages.length && setLightboxOpen(true)}
              className="product-detail-image-stage"
              disabled={!allImages.length}
              aria-label={t("Perbesar Foto " + product.name, "Enlarge Photo Of " + product.name)}
            >
              {allImages.length > 0 ? (
                <img
                  src={allImages[activeImg] || allImages[0]}
                  alt={product.name}
                  loading="eager"
                  decoding="async"
                  fetchpriority="high"
                  className="product-detail-main-image"
                />
              ) : (
                <span className="product-detail-image-fallback">
                  <Leaf size={52} strokeWidth={1.3} />
                </span>
              )}
              {product.tag && (
                <span className="product-detail-tag">
                  <LabTag text={product.tag} />
                </span>
              )}
              {allImages.length > 0 && (
                <span className="product-detail-zoom">
                  <Search size={15} aria-hidden="true" />
                  {t("Perbesar", "Enlarge")}
                </span>
              )}
            </button>
            {allImages.length > 1 && (
              <div
                className="product-detail-thumbnails"
                aria-label={t("Pilih Foto Produk", "Choose A Product Photo")}
              >
                {allImages.map((image, index) => (
                  <button
                    type="button"
                    key={image + index}
                    onClick={() => setActiveImg(index)}
                    aria-label={t("Foto " + (index + 1), "Photo " + (index + 1))}
                    aria-current={activeImg === index}
                    className={activeImg === index ? "is-active" : ""}
                  >
                    <img src={image} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="product-detail-info-panel">
            <p className="product-detail-kicker">{categoryLabel}</p>
            <h1>{product.name}</h1>
            {displayBlurb && <p className="product-detail-blurb">{displayBlurb}</p>}
            <div className="product-detail-purchase">
              <div className="product-detail-price-row">
                <strong>{formatIDR(product.price)}</strong>
                {product.originalPrice && <del>{formatIDR(product.originalPrice)}</del>}
                {product.originalPrice > product.price && (
                  <span>
                    {t("Hemat", "Save")}{" "}
                    {Math.round((1 - product.price / product.originalPrice) * 100)}%
                  </span>
                )}
                {product.flashSale && (
                  <em className="flash-sale-product-chip">
                    FLASH SALE {product.flashSale.discountPercent}%
                  </em>
                )}
              </div>
              <p
                className={
                  "product-detail-stock " +
                  (isOutOfStock ? "is-empty" : isLowStock ? "is-low" : "is-ready")
                }
              >
                <span aria-hidden="true" />
                {isOutOfStock
                  ? t("Stok Habis", "Out Of Stock")
                  : t("Stok " + stock, stock + " In Stock")}
              </p>
            </div>
            {isOutOfStock && (
              <BackInStockNotify productId={product.id} productName={product.name} />
            )}
            <div className="product-detail-actions">
              <button
                type="button"
                onClick={() => onAdd(product)}
                disabled={isOutOfStock}
                className="product-detail-add-button"
              >
                <Plus size={17} aria-hidden="true" />
                {isOutOfStock
                  ? t("Stok Habis", "Out Of Stock")
                  : t("Tambah Ke Keranjang", "Add To Cart")}
              </button>
              <button
                type="button"
                onClick={onShare}
                title={t("Bagikan Produk", "Share Product")}
                aria-label={t("Bagikan Produk", "Share Product")}
                className={"product-detail-share-button" + (shared ? " is-shared" : "")}
              >
                {shared ? <Check size={17} /> : <Share2 size={17} />}
              </button>
            </div>
            {displayIngredients.length > 0 && (
              <details className="product-detail-disclosure product-detail-ingredients" open>
                <summary>
                  {t("Kandungan", "Ingredients")}
                  <ChevronRight size={16} aria-hidden="true" />
                </summary>
                <ul className="product-detail-ingredients-list">
                  {displayIngredients.map((ingredient) => (
                    <li key={ingredient}>{ingredient}</li>
                  ))}
                </ul>
              </details>
            )}
            {product.bundleItems?.length > 0 && (
              <details className="product-detail-disclosure" open>
                <summary>
                  {t("Isi Paket", "Bundle Contents")}
                  <ChevronRight size={16} aria-hidden="true" />
                </summary>
                <ul className="product-detail-bundle">
                  {product.bundleItems.map((itemId) => {
                    const item = products.find((candidate) => candidate.id === itemId);
                    return item ? <li key={itemId}>{item.name}</li> : null;
                  })}
                </ul>
              </details>
            )}
            {(product.warnings || product.warningsEn) && (
              <section
                className="product-detail-warning"
                aria-label={t("Pemakaian Dan Penyimpanan", "Use And Storage")}
              >
                <h2>{t("Pemakaian Dan Penyimpanan", "Use And Storage")}</h2>
                <p>{locale === "en" ? product.warningsEn || product.warnings : product.warnings}</p>
              </section>
            )}
          </div>
        </div>
        <section className="product-overview-section" aria-labelledby="product-info-title">
          <h2 id="product-info-title">{t("Detail Produk", "Product Details")}</h2>
          <div className="product-overview-grid">
            <article className="product-fact-card">
              <h3>
                <PackageCheck size={19} aria-hidden="true" />
                {t("Informasi Produk", "Product Information")}
              </h3>
              <dl className="product-detail-facts">
                {detailRows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
            <article className="product-fact-card product-benefit-card">
              <h3>
                <ShieldCheck size={19} aria-hidden="true" />
                {t("Keunggulan", "Benefits")}
              </h3>
              <dl className="product-detail-facts">
                {benefitRows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </div>
        </section>
        <ProductReviews key={product.id} productName={product.name} />
        <ProductRecommendations
          title={t("Lihat Juga", "See Also")}
          items={complementary}
          onOpen={onOpen}
        />
        <ProductRecommendations
          title={t("Produk Serupa", "Similar Products")}
          items={related}
          onOpen={onOpen}
        />
      </div>

      {lightboxOpen && allImages.length > 0 && (
        <div
          onClick={() => setLightboxOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setLightboxOpen(false);
            if (event.key === "ArrowRight" && activeImg < allImages.length - 1)
              setActiveImg((current) => current + 1);
            if (event.key === "ArrowLeft" && activeImg > 0) setActiveImg((current) => current - 1);
          }}
          tabIndex={0}
          role="dialog"
          aria-modal="true"
          aria-label={t("Foto Produk Diperbesar", "Enlarged Product Photo")}
          ref={lightboxRef}
          className="product-lightbox"
        >
          <button
            onClick={(event) => {
              event.stopPropagation();
              setLightboxOpen(false);
            }}
            aria-label={t("Tutup", "Close")}
            className="product-lightbox-close"
          >
            <X size={20} />
          </button>
          {allImages.length > 1 && activeImg > 0 && (
            <button
              onClick={(event) => {
                event.stopPropagation();
                setActiveImg((current) => current - 1);
              }}
              aria-label={t("Foto Sebelumnya", "Previous Photo")}
              className="product-lightbox-nav is-prev"
            >
              ‹
            </button>
          )}
          {allImages.length > 1 && activeImg < allImages.length - 1 && (
            <button
              onClick={(event) => {
                event.stopPropagation();
                setActiveImg((current) => current + 1);
              }}
              aria-label={t("Foto Selanjutnya", "Next Photo")}
              className="product-lightbox-nav is-next"
            >
              ›
            </button>
          )}
          <img
            onClick={(event) => event.stopPropagation()}
            src={allImages[activeImg]}
            alt={product.name}
            loading="lazy"
          />
          {allImages.length > 1 && (
            <div className="product-lightbox-dots">
              {allImages.map((image, index) => (
                <button
                  key={`${image}-dot`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setActiveImg(index);
                  }}
                  className={index === activeImg ? "is-active" : ""}
                  aria-label={`Tampilkan foto ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

function ProductRecommendations({ title, items, onOpen }) {
  const { t } = useLocale();
  if (!items.length) return null;
  return (
    <section className="product-recommendation-section" aria-label={title}>
      <h2>{title}</h2>
      <div className="product-recommendation-grid">
        {items.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onOpen(item)}
            className="product-recommendation-card"
          >
            <span className="product-recommendation-image">
              {resolveProductImage(item) ? (
                <OptimizedImage src={resolveProductImage(item)} alt="" sizes="68px" />
              ) : (
                <Leaf size={26} />
              )}
            </span>
            <span className="product-recommendation-copy">
              <strong>{item.name}</strong>
              <small>
                {CATEGORIES.find((category) => category.id === item.category)?.label ||
                  t("Produk", "Product")}
              </small>
              <b>{formatIDR(item.price)}</b>
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}

export { ProductDetailPage };
