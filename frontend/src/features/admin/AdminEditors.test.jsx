import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminProductEditor } from "./AdminProductEditor.jsx";
import { AdminCouponEditor } from "./AdminCouponEditor.jsx";
import { AdminPushTab } from "./AdminPushTab.jsx";

vi.mock("../../services/firebaseAuth.js", () => ({ auth: { currentUser: { getIdToken: async () => "test-token" } } }));
vi.mock("../../services/firebase.js", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), getDocs: async () => ({ docs: [] }) }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function ProductForm({ onSave, onClose = () => {} }) {
  const [product, setProduct] = useState({ name: "", ingredients: [], ingredientsEn: [], price: 0, stock: 0, category: "facewash", images: [] });
  return <AdminProductEditor product={product} onChange={setProduct} onSave={onSave} onClose={onClose} />;
}

function CouponForm({ onSave }) {
  const [coupon, setCoupon] = useState({ code: "", label: "", desc: "", type: "percent", value: 0, minOrder: 0, active: true, isPublic: true, singleUse: false });
  return <AdminCouponEditor coupon={coupon} onChange={setCoupon} onSave={onSave} onClose={() => {}} />;
}

describe("Admin editors", () => {
  it("keeps ingredient separators while typing and submits both languages with prices", () => {
    const onSave = vi.fn();
    render(<ProductForm onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Nama produk"), { target: { value: "Pembersih wajah" } });
    fireEvent.change(screen.getByLabelText("Harga (Rp)"), { target: { value: "28000" } });
    fireEvent.change(screen.getByLabelText("Stok"), { target: { value: "12" } });
    const ingredients = screen.getByLabelText(/Bahan aktif/);
    fireEvent.change(ingredients, { target: { value: "Zinc, " } });
    expect(ingredients.value).toBe("Zinc, ");
    fireEvent.change(ingredients, { target: { value: "Zinc, Glycerin" } });
    fireEvent.click(screen.getByText("English", { selector: "summary" }));
    fireEvent.change(screen.getByLabelText("Product name"), { target: { value: "Face cleanser" } });
    fireEvent.change(screen.getByLabelText(/Ingredients/), { target: { value: "Zinc, Glycerin" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: "Pembersih wajah", nameEn: "Face cleanser", price: 28000, stock: 12, ingredients: ["Zinc", "Glycerin"], ingredientsEn: ["Zinc", "Glycerin"] }));
  });

  it("closes with Escape and releases the body scroll lock", () => {
    const onClose = vi.fn();
    const { unmount } = render(<ProductForm onSave={vi.fn()} onClose={onClose} />);
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("keeps uploaded main and additional photos in the saved product", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ url: "https://images.example.test/main.webp" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ url: "https://images.example.test/extra.webp" }) }));
    const onSave = vi.fn();
    render(<ProductForm onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Nama produk"), { target: { value: "Face wash" } });
    fireEvent.change(screen.getByLabelText("Upload"), { target: { files: [new File(["test"], "main.png", { type: "image/png" })] } });
    await waitFor(() => expect(screen.getByLabelText("Foto utama").value).toBe("https://images.example.test/main.webp"));
    fireEvent.change(screen.getByLabelText("Tambah foto"), { target: { files: [new File(["test"], "extra.png", { type: "image/png" })] } });
    await waitFor(() => expect(screen.getByLabelText("URL foto 2").value).toBe("https://images.example.test/extra.webp"));
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ image: "https://images.example.test/main.webp", images: ["https://images.example.test/main.webp", "https://images.example.test/extra.webp"] }));
  });

  it("submits coupon discount, expiry and visibility without losing their values", () => {
    const onSave = vi.fn();
    render(<CouponForm onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Kode kupon"), { target: { value: "hemat20" } });
    expect(screen.getByRole("dialog", { name: "Kupon baru" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Jenis diskon"), { target: { value: "fixed" } });
    fireEvent.change(screen.getByLabelText("Nilai (Rp)"), { target: { value: "15000" } });
    fireEvent.change(screen.getByLabelText("Minimum belanja (Rp)"), { target: { value: "75000" } });
    fireEvent.change(screen.getByLabelText(/Berlaku hingga/), { target: { value: "2027-12-31" } });
    fireEvent.click(screen.getByLabelText("1× per pelanggan"));
    fireEvent.click(screen.getByLabelText("Tampil di promo"));
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ code: "HEMAT20", type: "fixed", value: 15000, minOrder: 75000, expiresAt: "2027-12-31T00:00:00.000Z", active: true, singleUse: true, isPublic: false }));
  });
});

describe("Admin notifications", () => {
  beforeEach(() => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ message: "Notifikasi terkirim." }) })));

  it("keeps the Indonesian draft when switching languages and sends both versions", async () => {
    render(<AdminPushTab />);
    fireEvent.change(screen.getByLabelText("Judul"), { target: { value: "Promo Januari" } });
    fireEvent.change(screen.getByLabelText("Pesan"), { target: { value: "Diskon akhir pekan" } });
    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "January offers" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Weekend sale" } });
    fireEvent.click(screen.getByRole("button", { name: "Indonesia" }));
    expect(screen.getByLabelText("Judul").value).toBe("Promo Januari");
    fireEvent.click(screen.getByRole("button", { name: "Kirim notifikasi" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ title: "Promo Januari", body: "Diskon akhir pekan", url: "/id", titleEn: "January offers", bodyEn: "Weekend sale", urlEn: "/en" });
    await screen.findByRole("status");
    expect(screen.getByLabelText("Judul").value).toBe("");
  });

  it("does not send an English-only message without the required Indonesian content", async () => {
    render(<AdminPushTab />);
    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Sale" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim notifikasi" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Judul")).toBeTruthy();
  });

  it("keeps the draft after a send failure", async () => {
    fetch.mockResolvedValue({ ok: false, json: async () => ({ error: "Gagal mengirim." }) });
    render(<AdminPushTab />);
    fireEvent.change(screen.getByLabelText("Judul"), { target: { value: "Promo" } });
    fireEvent.change(screen.getByLabelText("Pesan"), { target: { value: "Akhir pekan" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim notifikasi" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Judul").value).toBe("Promo");
    expect(screen.getByRole("button", { name: "Kirim notifikasi" }).disabled).toBe(false);
  });
});
