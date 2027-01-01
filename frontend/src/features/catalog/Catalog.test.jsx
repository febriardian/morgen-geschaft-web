import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { CatalogSection } from "./Catalog.jsx";

const products = [
  { id: "one", name: "Cleanser A", category: "facewash", price: 25000, stock: 4 },
  { id: "two", name: "Serum B", category: "serum", price: 45000, stock: 0 },
  { id: "three", name: "Cleanser C", category: "facewash", price: 55000, stock: 8 },
];

function renderCatalog() {
  const onAdd = vi.fn();
  const onOpen = vi.fn();
  const onToggleWishlist = vi.fn();
  function Catalog() {
    const [category, setCategory] = useState("semua");
    const [sort, setSort] = useState("default");
    return (
      <CatalogSection
        mode="page"
        products={products}
        activeCategory={category}
        onCategoryChange={setCategory}
        sortBy={sort}
        onSortChange={setSort}
        wishlist={[]}
        onAdd={onAdd}
        onOpen={onOpen}
        onToggleWishlist={onToggleWishlist}
      />
    );
  }
  render(
    <MemoryRouter initialEntries={["/id/katalog"]}>
      <LocaleProvider>
        <Catalog />
      </LocaleProvider>
    </MemoryRouter>
  );
  return { onAdd, onOpen, onToggleWishlist };
}

afterEach(cleanup);

describe("Catalog controls", () => {
  it("combines search, price, stock and category filters, then resets them", () => {
    renderCatalog();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole("combobox", { name: "Stok" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Stok" }), {
      target: { value: "available" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Harga" }), {
      target: { value: "under-30" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Cari Produk" }), {
      target: { value: "cleanser" },
    });
    const categories = screen.getByRole("navigation", { name: "Kategori Produk" });
    fireEvent.click(within(categories).getByRole("button", { name: /Face Wash/ }));
    expect(screen.getAllByRole("heading", { level: 3 }).map((node) => node.textContent)).toEqual([
      "Cleanser A",
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Hapus Filter" }));
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    expect(screen.getByRole("textbox", { name: "Cari Produk" }).value).toBe("");
    expect(
      within(categories).getByRole("button", { name: /Semua/ }).getAttribute("aria-pressed")
    ).toBe("true");
  });

  it("sorts products and keeps product, cart and wishlist actions available", () => {
    const { onAdd, onOpen, onToggleWishlist } = renderCatalog();
    fireEvent.change(screen.getByRole("combobox", { name: "Urutkan Produk" }), {
      target: { value: "price-desc" },
    });
    expect(screen.getAllByRole("heading", { level: 3 })[0].textContent).toBe("Cleanser C");
    fireEvent.click(screen.getByRole("button", { name: "Lihat detail Cleanser C" }));
    expect(onOpen).toHaveBeenCalledWith(products[2]);
    fireEvent.click(screen.getAllByRole("button", { name: "Keranjang" })[0]);
    expect(onAdd).toHaveBeenCalledWith(products[2]);
    fireEvent.click(screen.getAllByTitle("Simpan ke wishlist")[0]);
    expect(onToggleWishlist).toHaveBeenCalledWith(products[2]);
  });
});
