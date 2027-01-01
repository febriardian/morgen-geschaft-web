import { useCatalogProducts } from "./useCatalogProducts.js";
import { X, Leaf, ChevronRight, Search } from "lucide-react";
import { ProductGridSkeleton } from "../../components/shared/Skeletons.jsx";
import { CatalogFilters } from "./CatalogFilters.jsx";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { ProductCard } from "./ProductCard.jsx";

function CatalogSection({
  products,
  productsLoading,
  mode = "home",
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onAdd,
  onOpen,
  wishlist,
  onToggleWishlist,
  onViewAll,
  onBack,
}) {
  const isPage = mode === "page";
  const { t } = useLocale();
  const catalog = useCatalogProducts({
    products,
    isPage,
    activeCategory,
    sortBy,
    onSortChange,
    onCategoryChange,
  });
  const {
    catalogSearch,
    setCatalogSearch,
    page,
    setPage,
    filteredProducts,
    displayedProducts,
    totalPages,
    hasActiveFilters,
    resetFilters,
  } = catalog;

  return (
    <section id="katalog" style={{ borderBottom: "1px solid #E3DCC9", background: "#F6F1E7" }}>
      <div
        className={isPage ? "katalog-section-inner catalog-page-shell" : "katalog-section-inner"}
        style={{ maxWidth: "1280px", margin: "0 auto", padding: isPage ? undefined : "36px 32px" }}
      >
        {isPage ? (
          <header className="catalog-page-heading">
            <h1>{t("Katalog", "Catalog")}</h1>
            <p role="status" aria-live="polite">
              {filteredProducts.length} {t("Produk", "Products")}
            </p>
          </header>
        ) : (
          <div
            className="katalog-header"
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginBottom: "24px",
              gap: "20px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: "28px", color: "#162B45" }}>
                Katalog produk
              </h2>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div style={{ position: "relative", minWidth: "180px" }}>
                <Search
                  size={14}
                  color="#A39E8E"
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                />
                <input
                  value={catalogSearch}
                  onChange={(event) => setCatalogSearch(event.target.value)}
                  placeholder="Cari produk..."
                  style={{
                    width: "100%",
                    height: "36px",
                    border: "1px solid #E3DCC9",
                    background: "#fff",
                    padding: "0 10px 0 32px",
                    color: "#162B45",
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "12px",
                    outline: "none",
                    borderRadius: "8px",
                  }}
                />
              </div>
              <button
                type="button"
                onClick={onViewAll}
                style={{
                  border: "1px solid #E3DCC9",
                  background: "#fff",
                  color: "#162B45",
                  borderRadius: "9px",
                  padding: "10px 15px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                Lihat semua produk
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}

        {isPage && (
          <CatalogFilters
            filters={catalog}
            products={products}
            activeCategory={activeCategory}
            onCategoryChange={onCategoryChange}
            sortBy={sortBy}
            onSortChange={onSortChange}
          />
        )}

        {productsLoading ? (
          <ProductGridSkeleton count={isPage ? 8 : 8} />
        ) : displayedProducts.length > 0 ? (
          <div className="catalog-product-grid">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={onAdd}
                onOpen={onOpen}
                isWishlisted={wishlist.some((item) => item.id === product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Leaf size={32} color="#C9C2AD" strokeWidth={1.2} style={{ marginBottom: "12px" }} />
            <p
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "18px",
                color: "#7B766A",
                marginBottom: "6px",
              }}
            >
              {t("Produk Tidak Ditemukan", "Product Not Found")}
            </p>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#A39E8E",
                marginBottom: isPage && hasActiveFilters ? "16px" : 0,
              }}
            >
              {t("Coba Kata Lain Atau Hapus Filter.", "Try Another Search Or Clear Filters.")}
            </p>
            {isPage && hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                style={{
                  border: "1px solid #1F2E22",
                  background: "#1F2E22",
                  color: "#F6F1E7",
                  borderRadius: "9px",
                  padding: "9px 16px",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <X size={13} /> Hapus semua filter
              </button>
            )}
          </div>
        )}

        {isPage && totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "30px" }}>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => {
                  setPage(pageNumber);
                  document
                    .getElementById("katalog")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                style={{
                  width: 38,
                  height: 38,
                  border: "1px solid #E3DCC9",
                  borderRadius: "9px",
                  background: pageNumber === page ? "#1F2E22" : "#fff",
                  color: pageNumber === page ? "#F6F1E7" : "#162B45",
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {pageNumber}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export { CatalogSection };

export { BackInStockNotify } from "./BackInStockNotify.jsx";

export { ProductReviews } from "./ProductReviews.jsx";

export { ProductQRModal } from "./ProductQRModal.jsx";

export { ProductDetailPage } from "./ProductDetailPage.jsx";

export { ProductCard } from "./ProductCard.jsx";

export { SearchDropdown } from "./SearchDropdown.jsx";
