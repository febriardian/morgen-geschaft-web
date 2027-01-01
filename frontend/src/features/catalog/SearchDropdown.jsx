import { useMemo, useEffect, useCallback, useRef } from "react";
import { X, Leaf, ChevronRight, Search } from "lucide-react";
import { analytics } from "../../services/analytics.js";
import { formatIDR, resolveProductImage } from "../../utils/general.js";

function SearchDropdown({
  showSearch,
  setShowSearch,
  searchQuery,
  setSearchQuery,
  products,
  openProduct,
}) {
  const ref = useRef(null);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return products.filter((product) => {
      const ingredients = Array.isArray(product.ingredients) ? product.ingredients.join(" ") : "";
      const haystack =
        `${product.name || ""} ${product.blurb || ""} ${product.tag || ""} ${ingredients}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, products]);

  const closeSearch = useCallback(() => {
    setShowSearch(false);
    setSearchQuery("");
  }, [setShowSearch, setSearchQuery]);

  useEffect(() => {
    if (!showSearch) return undefined;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    const handleClickOutside = (event) => {
      if (!isMobile && ref.current && !ref.current.contains(event.target)) {
        setShowSearch(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") closeSearch();
    };

    if (isMobile) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [showSearch, setShowSearch, closeSearch]);

  const handleInputChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    clearTimeout(window.__mgSearchTimer);
    if (value.trim().length >= 2) {
      window.__mgSearchTimer = setTimeout(() => analytics.search(value.trim()), 800);
    }
  };

  return (
    <div ref={ref} className="header-search-wrap" style={{ position: "relative", flexShrink: 0 }}>
      <button
        className="premium-icon-btn"
        onClick={() => setShowSearch((current) => !current)}
        aria-label={showSearch ? "Tutup pencarian" : "Cari produk"}
        aria-expanded={showSearch}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Search size={19} color="#162B45" />
      </button>

      {showSearch && (
        <div className="search-panel" role="dialog" aria-modal="true" aria-label="Pencarian produk">
          <div className="search-mobile-head">
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Kembali"
              className="search-mobile-back"
            >
              <ChevronRight size={19} style={{ transform: "rotate(180deg)" }} />
            </button>
            <div>
              <strong>Cari produk</strong>
              <span>Nama, manfaat, atau bahan aktif</span>
            </div>
          </div>

          <div className="search-panel-inner">
            <div className="search-field-wrap">
              <Search size={17} aria-hidden="true" />
              <input
                autoFocus
                value={searchQuery}
                onChange={handleInputChange}
                placeholder="Cari produk atau bahan aktif..."
                aria-label="Cari produk atau bahan aktif"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="search-clear-btn"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {!normalizedQuery ? (
              <div className="search-empty-state">
                <Search size={26} strokeWidth={1.5} />
                <strong>Temukan produk yang kamu butuhkan</strong>
                <p>Ketik nama produk, manfaat, kategori, atau bahan aktif.</p>
              </div>
            ) : (
              <div className="search-results-wrap">
                <div className="search-results-meta">
                  <span>HASIL PENCARIAN</span>
                  <small>{searchResults.length} produk</small>
                </div>

                <div className="search-results-list">
                  {searchResults.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className="search-result-item"
                      onClick={() => {
                        openProduct(product);
                        closeSearch();
                      }}
                    >
                      <div className="search-result-image">
                        {product.image ? (
                          <img src={resolveProductImage(product)} alt="" loading="lazy" />
                        ) : (
                          <Leaf size={20} color="#4C6354" />
                        )}
                      </div>
                      <div className="search-result-copy">
                        <strong>{product.name}</strong>
                        <span>{formatIDR(product.price)}</span>
                        <small
                          className={Number(product.stock || 0) > 0 ? "is-available" : "is-empty"}
                        >
                          {Number(product.stock || 0) > 0 ? `Stok ${product.stock}` : "Stok habis"}
                        </small>
                      </div>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  ))}

                  {searchResults.length === 0 && (
                    <div className="search-empty-state compact">
                      <Search size={24} strokeWidth={1.5} />
                      <strong>Produk tidak ditemukan</strong>
                      <p>Coba gunakan kata pencarian yang lebih singkat.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export { SearchDropdown };
