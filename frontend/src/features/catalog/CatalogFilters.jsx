import { useId, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { localizedCategoryLabel } from "../../i18n/locale.js";
import "./Catalog.css";

export function CatalogFilters({
  filters,
  products,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
}) {
  const { locale, t } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const extraCount = Number(filters.stockFilter !== "all") + Number(filters.priceFilter !== "all");

  return (
    <div className="catalog-controls">
      <nav className="catalog-categories" aria-label={t("Kategori Produk", "Product Categories")}>
        {CATEGORIES.map((category) => {
          const count =
            category.id === "semua"
              ? products.length
              : products.filter((product) => product.category === category.id).length;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory === category.id}
              onClick={() => onCategoryChange(category.id)}
            >
              {category.id === "semua"
                ? t("Semua", "All")
                : localizedCategoryLabel(category.id, locale) || category.label}
              <span>{count}</span>
            </button>
          );
        })}
      </nav>

      <div className="catalog-search-row">
        <label className="catalog-search">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label={t("Cari Produk", "Search Products")}
            value={filters.catalogSearch}
            onChange={(event) => filters.setCatalogSearch(event.target.value)}
            placeholder={t("Cari Produk Atau Bahan", "Search Products Or Ingredients")}
          />
        </label>
        <button
          className="catalog-filter-toggle"
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((value) => !value)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          {t("Filter", "Filters")}
          {extraCount > 0 && <span>{extraCount}</span>}
        </button>
        <select
          className="catalog-sort"
          aria-label={t("Urutkan Produk", "Sort Products")}
          value={sortBy}
          onChange={(event) => onSortChange(event.target.value)}
        >
          <option value="default">{t("Urutkan", "Sort By")}</option>
          <option value="price-asc">{t("Harga Terendah", "Lowest Price")}</option>
          <option value="price-desc">{t("Harga Tertinggi", "Highest Price")}</option>
          <option value="name-asc">{t("Nama A–Z", "Name A–Z")}</option>
          <option value="stock-desc">{t("Stok Terbanyak", "Most Stock")}</option>
        </select>
      </div>

      <div className="catalog-extra-filters" id={panelId} hidden={!expanded}>
        <label>
          <span>{t("Stok", "Stock")}</span>
          <select
            value={filters.stockFilter}
            onChange={(event) => filters.setStockFilter(event.target.value)}
          >
            <option value="all">{t("Semua Stok", "All Stock")}</option>
            <option value="available">{t("Tersedia", "Available")}</option>
            <option value="empty">{t("Habis", "Sold Out")}</option>
          </select>
        </label>
        <label>
          <span>{t("Harga", "Price")}</span>
          <select
            value={filters.priceFilter}
            onChange={(event) => filters.setPriceFilter(event.target.value)}
          >
            <option value="all">{t("Semua Harga", "All Prices")}</option>
            <option value="under-30">{t("Di Bawah Rp30rb", "Under Rp30k")}</option>
            <option value="30-50">{t("Rp30rb–Rp50rb", "Rp30k–Rp50k")}</option>
            <option value="over-50">{t("Di Atas Rp50rb", "Over Rp50k")}</option>
          </select>
        </label>
      </div>

      {filters.hasActiveFilters && (
        <div className="catalog-active-filters">
          <div>
            {filters.activeFilterLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <button type="button" onClick={filters.resetFilters}>
            <X size={14} aria-hidden="true" />
            {t("Hapus Filter", "Clear Filters")}
          </button>
        </div>
      )}
    </div>
  );
}
