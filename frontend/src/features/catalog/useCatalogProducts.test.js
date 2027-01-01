import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useCatalogProducts } from "./useCatalogProducts.js";

const products = Array.from({ length: 12 }, (_, index) => ({
  id: `p${index}`,
  name: `Product ${index}`,
  category: index % 2 ? "serum" : "facewash",
  price: 20000 + index * 5000,
  stock: index === 0 ? 0 : index,
  featured: index === 1,
  ingredients: index === 2 ? ["Niacinamide"] : [],
}));

function setup(overrides = {}) {
  const options = {
    products,
    isPage: true,
    activeCategory: "semua",
    sortBy: "default",
    onSortChange: vi.fn(),
    onCategoryChange: vi.fn(),
    ...overrides,
  };
  return {
    ...renderHook((props) => useCatalogProducts(props), { initialProps: options }),
    options,
  };
}

describe("catalog filtering and pagination", () => {
  it("resets pagination when a search narrows the catalog", () => {
    const { result } = setup();
    expect(result.current.totalPages).toBe(2);
    expect(result.current.displayedProducts).toHaveLength(8);
    act(() => result.current.setPage(2));
    expect(result.current.displayedProducts).toHaveLength(4);

    act(() => result.current.setCatalogSearch("niacinamide"));
    expect(result.current.page).toBe(1);
    expect(result.current.displayedProducts.map((product) => product.id)).toEqual(["p2"]);
  });

  it("combines category, stock, price, and sorting without mutating products", () => {
    const originalOrder = products.map((product) => product.id);
    const { result } = setup({ activeCategory: "facewash", sortBy: "price-desc" });
    act(() => {
      result.current.setStockFilter("available");
      result.current.setPriceFilter("30-50");
    });
    expect(result.current.displayedProducts.map((product) => product.id)).toEqual([
      "p6",
      "p4",
      "p2",
    ]);
    expect(products.map((product) => product.id)).toEqual(originalOrder);
  });

  it("clears local filters and requests reset of parent-controlled filters", () => {
    const { result, options } = setup({ activeCategory: "serum", sortBy: "price-asc" });
    act(() => {
      result.current.setCatalogSearch("Product");
      result.current.setStockFilter("empty");
      result.current.setPriceFilter("over-50");
    });
    act(() => result.current.resetFilters());
    expect(result.current.catalogSearch).toBe("");
    expect(result.current.stockFilter).toBe("all");
    expect(result.current.priceFilter).toBe("all");
    expect(options.onSortChange).toHaveBeenCalledWith("default");
    expect(options.onCategoryChange).toHaveBeenCalledWith("semua");
  });

  it("prioritizes featured products on home and includes unavailable items in searches", () => {
    const { result } = setup({ isPage: false });
    expect(result.current.displayedProducts).toHaveLength(8);
    expect(result.current.displayedProducts[0].id).toBe("p1");
    expect(result.current.displayedProducts.every((product) => product.stock > 0)).toBe(true);
    act(() => result.current.setCatalogSearch("Product 0"));
    expect(result.current.displayedProducts.map((product) => product.id)).toEqual(["p0"]);
  });
});
