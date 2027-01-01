import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TestimoniSection } from "./Reviews.jsx";

vi.mock("../../i18n/LocaleContext.jsx", () => ({
  useLocale: () => ({ locale: "id", t: (id) => id }),
}));
const products = [
  { id: "test-1", name: "Pembersih Uji" },
  { id: "test-2", name: "Serum Uji" },
];
const reviews = [
  {
    id: "r1",
    nama: "Pelanggan Uji",
    produk: "Pembersih Uji",
    rating: 5,
    komentar: "Paket sampai sesuai pesanan.",
    createdAt: "2026-12-01",
    verifiedPurchase: true,
  },
  {
    id: "r2",
    nama: "Pelanggan Dua",
    produk: "Serum Uji",
    rating: 3,
    komentar: "Pengiriman perlu tiga hari.",
    createdAt: "2026-11-01",
  },
];
let fetchMock;
beforeEach(() => {
  localStorage.clear();
  fetchMock = vi.fn(async () => ({
    ok: true,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => ({ reviews }),
  }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("filters by product and rating and clears filters without changing the overall score", async () => {
  render(<TestimoniSection products={products} pageMode />);
  expect(await screen.findAllByRole("article")).toHaveLength(2);
  expect(screen.getByText("4.0")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Produk"), { target: { value: "Serum Uji" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Filter 5 bintang, 1 ulasan" }));
  expect(screen.getByText("Tidak ada ulasan yang cocok")).toBeTruthy();
  expect(screen.getByText("4.0")).toBeTruthy();
  fireEvent.click(screen.getAllByRole("button", { name: "Hapus filter" })[0]);
  expect(screen.getAllByRole("article")).toHaveLength(2);
  expect(screen.getByText("Pembelian terverifikasi")).toBeTruthy();
});

it("opens a focused review dialog, validates photos and submits for moderation", async () => {
  render(<TestimoniSection products={products} pageMode />);
  await screen.findAllByRole("article");
  const trigger = screen.getByRole("button", { name: "Tulis ulasan" });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog");
  const name = within(dialog).getByLabelText("Nama");
  await waitFor(() => expect(document.activeElement).toBe(name));
  fireEvent.change(name, { target: { value: "Nama Uji" } });
  fireEvent.change(within(dialog).getByLabelText("Ulasan"), {
    target: { value: "Pesanan diterima dengan baik." },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Beri 4 bintang" }));
  fireEvent.change(within(dialog).getByLabelText(/Tambah foto/), {
    target: { files: [new File(["invalid"], "test.txt", { type: "text/plain" })] },
  });
  expect(within(dialog).getByRole("alert").textContent).toContain("maksimal 2 MB");
  fireEvent.click(within(dialog).getByRole("button", { name: "Kirim ulasan" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const request = fetchMock.mock.calls.find(([, options]) => options?.method === "POST");
  expect(JSON.parse(request[1].body)).toMatchObject({
    nama: "Nama Uji",
    rating: 4,
    status: "pending",
    photoUrl: "",
  });
  expect(screen.getByRole("status").textContent).toContain("Menunggu pemeriksaan admin");
  expect(document.activeElement).toBe(trigger);
});

it("distinguishes loading failures and retries; rolls back a failed helpful vote", async () => {
  fetchMock.mockResolvedValueOnce({
    ok: false,
    status: 400,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => ({ error: "Unavailable" }),
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(<TestimoniSection products={products} pageMode />);
  expect(await screen.findByText("Ulasan gagal dimuat")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
  await screen.findAllByRole("article");
  fetchMock.mockResolvedValueOnce({
    ok: false,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => ({ error: "Unavailable" }),
  });
  const helpful = screen.getAllByRole("button", { name: "Membantu" })[0];
  fireEvent.click(helpful);
  await waitFor(() => expect(helpful.getAttribute("aria-pressed")).toBe("false"));
  expect(JSON.parse(localStorage.getItem("mg_helpful_reviews"))).toEqual([]);
  vi.restoreAllMocks();
});
