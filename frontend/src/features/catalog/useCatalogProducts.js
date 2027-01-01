import { useState, useMemo, useEffect } from "react";
import { CATEGORIES } from "../../config/constants.js";

export function useCatalogProducts({
  products,
  isPage,
  activeCategory,
  sortBy,
  onSortChange,
  onCategoryChange,
}) {
  const [catalogSearch, setCatalogSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  const filteredProducts = useMemo(() => {
    let next =
      activeCategory === "semua"
        ? [...products]
        : products.filter((product) => product.category === activeCategory);

    if (catalogSearch.trim()) {
      const keyword = catalogSearch.trim().toLowerCase();
      next = next.filter((product) => {
        const ingredientText = Array.isArray(product.ingredients)
          ? product.ingredients.join(" ")
          : "";
        return `${product.name || ""} ${product.tag || ""} ${product.blurb || ""} ${product.category || ""} ${ingredientText}`
          .toLowerCase()
          .includes(keyword);
      });
    }

    if (isPage && stockFilter === "available") {
      next = next.filter((product) => Number(product.stock || 0) > 0);
    } else if (isPage && stockFilter === "empty") {
      next = next.filter((product) => Number(product.stock || 0) <= 0);
    }

    if (isPage && priceFilter === "under-30") {
      next = next.filter((product) => Number(product.price || 0) < 30000);
    } else if (isPage && priceFilter === "30-50") {
      next = next.filter(
        (product) => Number(product.price || 0) >= 30000 && Number(product.price || 0) <= 50000
      );
    } else if (isPage && priceFilter === "over-50") {
      next = next.filter((product) => Number(product.price || 0) > 50000);
    }

    next.sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name, "id");
      if (sortBy === "stock-desc") return b.stock - a.stock;

      if (!isPage) {
        const featuredDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featuredDiff !== 0) return featuredDiff;
        const stockDiff = Number(b.stock || 0) - Number(a.stock || 0);
        if (stockDiff !== 0) return stockDiff;
      }

      return 0;
    });

    return next;
  }, [products, activeCategory, catalogSearch, stockFilter, priceFilter, sortBy, isPage]);

  useEffect(() => {
    setPage(1);
  }, [activeCategory, catalogSearch, stockFilter, priceFilter, sortBy]);

  const isSearching = !isPage && catalogSearch.trim().length > 0;
  const homeProducts = isSearching
    ? filteredProducts.slice(0, 20) // Tampilkan lebih banyak saat user search
    : filteredProducts.filter((product) => Number(product.stock || 0) > 0).slice(0, 8);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PER_PAGE));
  const pageProducts = filteredProducts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const displayedProducts = isPage ? pageProducts : homeProducts;
  const currentCategory = CATEGORIES.find((category) => category.id === activeCategory);
  const hasActiveFilters =
    isPage &&
    Boolean(
      catalogSearch.trim() ||
      stockFilter !== "all" ||
      priceFilter !== "all" ||
      sortBy !== "default" ||
      activeCategory !== "semua"
    );

  const activeFilterLabels = isPage
    ? [
        catalogSearch.trim() ? `Pencarian: “${catalogSearch.trim()}”` : null,
        activeCategory !== "semua" ? currentCategory?.label : null,
        stockFilter === "available"
          ? "Stok tersedia"
          : stockFilter === "empty"
            ? "Stok habis"
            : null,
        priceFilter === "under-30"
          ? "Di bawah Rp30rb"
          : priceFilter === "30-50"
            ? "Rp30rb–Rp50rb"
            : priceFilter === "over-50"
              ? "Di atas Rp50rb"
              : null,
        sortBy === "price-asc"
          ? "Harga termurah"
          : sortBy === "price-desc"
            ? "Harga termahal"
            : sortBy === "name-asc"
              ? "Nama A–Z"
              : sortBy === "stock-desc"
                ? "Stok terbanyak"
                : null,
      ].filter(Boolean)
    : [];

  const resetFilters = () => {
    setCatalogSearch("");
    setStockFilter("all");
    setPriceFilter("all");
    setPage(1);
    if (sortBy !== "default") onSortChange("default");
    if (activeCategory !== "semua") onCategoryChange("semua");
  };

  return {
    catalogSearch,
    setCatalogSearch,
    stockFilter,
    setStockFilter,
    priceFilter,
    setPriceFilter,
    page,
    setPage,
    filteredProducts,
    displayedProducts,
    totalPages,
    currentCategory,
    hasActiveFilters,
    activeFilterLabels,
    resetFilters,
  };
}
