import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { ProductDetailPage } from "./ProductDetailPage.jsx";

const product = {
  id: "body-test",
  name: "Body Wash Test",
  category: "bodywash",
  price: 28000,
  originalPrice: 35000,
  stock: 3,
  image: "/photos/body.webp",
  images: ["/photos/body.webp", "/photos/body-back.webp"],
  blurb: "Sabun mandi harian.",
  netContent: "200 ml",
  suitableFor: "Kulit tubuh",
  ingredients: ["Panthenol", "Zinc"],
  bpomNumber: "TEST-001",
  batchInfo: "BATCH-TEST",
  expiryInfo: "12/2028",
  warnings: "Simpan di tempat kering.",
};
const other = {
  id: "cleanser-test",
  name: "Cleanser Test",
  category: "facewash",
  price: 26000,
  stock: 5,
};

function tree(props = {}, locale = "id") {
  return (
    <MemoryRouter initialEntries={[`/${locale}/produk/body-test`]}>
      <LocaleProvider>
        <ProductDetailPage product={product} products={[product, other]} {...props} />
      </LocaleProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ reviews: [] }) }))
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("preserves purchase, share, back and recommendation actions with factual price and stock", async () => {
  const onAdd = vi.fn();
  const onShare = vi.fn();
  const onBack = vi.fn();
  const onOpen = vi.fn();
  render(tree({ onAdd, onShare, onBack, onOpen }));
  expect(screen.getAllByText("Rp28.000")).toHaveLength(2);
  expect(screen.getByText("Rp35.000")).toBeTruthy();
  expect(screen.getByText("Hemat 20%")).toBeTruthy();
  expect(screen.getAllByText("Stok 3")).toHaveLength(2);
  fireEvent.click(screen.getByRole("button", { name: "Tambah Ke Keranjang" }));
  expect(onAdd).toHaveBeenCalledWith(product);
  fireEvent.click(screen.getByRole("button", { name: "Bagikan Produk" }));
  expect(onShare).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Kembali Ke Katalog" }));
  expect(onBack).toHaveBeenCalledOnce();
  fireEvent.click(within(screen.getByRole("region", { name: "Lihat Juga" })).getByRole("button"));
  expect(onOpen).toHaveBeenCalledWith(other);
  expect(await screen.findByText("Belum Ada Ulasan.")).toBeTruthy();
});

it("keeps specifications, ingredients and use warnings accessible", async () => {
  render(tree());
  const details = screen.getByRole("region", { name: "Detail Produk" });
  for (const value of ["200 ml", "Kulit tubuh", "TEST-001", "BATCH-TEST", "12/2028"]) {
    expect(within(details).getByText(value).closest("article")).toBeTruthy();
  }
  expect(within(details).getByRole("heading", { name: "Informasi Produk" })).toBeTruthy();
  expect(within(details).getByRole("heading", { name: "Keunggulan" })).toBeTruthy();
  const ingredients = screen.getByText("Kandungan", { selector: "summary" }).closest("details");
  expect(ingredients.open).toBe(true);
  expect(within(ingredients).getByText("Panthenol")).toBeTruthy();
  expect(ingredients.previousElementSibling.className).toBe("product-detail-actions");
  expect(within(details).queryByText("Panthenol")).toBeNull();
  expect(screen.getByText("Simpan di tempat kering.")).toBeTruthy();
  await screen.findByText("Belum Ada Ulasan.");
});

it("opens gallery photos, supports keyboard navigation and resets the gallery for another product", async () => {
  const view = render(tree());
  fireEvent.click(screen.getByRole("button", { name: "Foto 2" }));
  expect(view.container.querySelector(".product-detail-main-image").getAttribute("src")).toBe(
    product.images[1]
  );
  const enlarge = screen.getByRole("button", { name: "Perbesar Foto Body Wash Test" });
  enlarge.focus();
  fireEvent.click(enlarge);
  const dialog = screen.getByRole("dialog", { name: "Foto Produk Diperbesar" });
  await waitFor(() => expect(document.activeElement).toBe(dialog));
  expect(document.body.style.overflow).toBe("hidden");
  fireEvent.keyDown(dialog, { key: "ArrowLeft" });
  expect(within(dialog).getByRole("img").getAttribute("src")).toBe(product.images[0]);
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(enlarge);
  fireEvent.click(screen.getByRole("button", { name: "Foto 2" }));
  view.rerender(
    tree({
      product: {
        ...product,
        id: "another",
        name: "Another Product",
        images: ["/photos/another.webp"],
      },
    })
  );
  expect(view.container.querySelector(".product-detail-main-image").getAttribute("src")).toBe(
    "/photos/another.webp"
  );
  await screen.findByText("Belum Ada Ulasan.");
});

it("disables buying unavailable products and preserves the stock notification field", async () => {
  const onAdd = vi.fn();
  render(tree({ product: { ...product, stock: 0 }, onAdd }));
  const add = screen.getByRole("button", { name: "Stok Habis" });
  expect(add.disabled).toBe(true);
  fireEvent.click(add);
  expect(onAdd).not.toHaveBeenCalled();
  expect(screen.getByPlaceholderText("Email kamu")).toBeTruthy();
  await screen.findByText("Belum Ada Ulasan.");
});

it("shows bundle contents and translated controls", async () => {
  const bundle = {
    ...product,
    id: "bundle-test",
    category: "bundle",
    bundleItems: [product.id, other.id],
    name: "Test Bundle",
  };
  render(tree({ product: bundle }, "en"));
  expect(screen.getByText("Bundle Contents", { selector: "summary" }).closest("details").open).toBe(
    true
  );
  expect(screen.getByRole("button", { name: "Add To Cart" })).toBeTruthy();
  expect(screen.getByRole("region", { name: "Product Details" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Benefits" })).toBeTruthy();
  expect(screen.getByText("Ingredients", { selector: "summary" })).toBeTruthy();
  await screen.findByText("No Reviews Yet.");
});
