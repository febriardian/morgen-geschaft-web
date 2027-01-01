import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminProductEditor } from "./AdminProductEditor.jsx";
import { AdminCouponEditor } from "./AdminCouponEditor.jsx";
import { AdminPushTab } from "./AdminPushTab.jsx";
import { AdminArticleEditor } from "./AdminArticleEditor.jsx";
import { AdminQRDialog } from "./AdminQRDialog.jsx";
import * as general from "../../utils/general.js";
import QRCode from "qrcode";

vi.mock("../../services/firebaseAuth.js", () => ({ auth: { currentUser: { getIdToken: async () => "test-token" } } }));
vi.mock("../../services/firebase.js", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), getDocs: async () => ({ docs: [] }) }));
vi.mock("qrcode", () => ({ default: { toDataURL: vi.fn(async () => "data:image/png;base64,dGVzdA==") } }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function ProductForm({ onSave, onClose = () => {} }) {
  const [product, setProduct] = useState({ name: "", ingredients: [], ingredientsEn: [], price: 0, stock: 0, category: "facewash", images: [] });
  return <AdminProductEditor product={product} onChange={setProduct} onSave={onSave} onClose={onClose} />;
}

function CouponForm({ onSave }) {
  const [coupon, setCoupon] = useState({ code: "", label: "", desc: "", type: "percent", value: 0, minOrder: 0, active: true, isPublic: true, singleUse: false });
  return <AdminCouponEditor coupon={coupon} onChange={setCoupon} onSave={onSave} onClose={() => {}} />;
}

function ArticleForm({ onSave }) {
  const [post, setPost] = useState({ title: "", excerpt: "", content: "", status: "draft", date: "2027-01-01", category: "panduan-skincare", tags: [] });
  return <AdminArticleEditor post={post} onChange={setPost} onSave={onSave} onClose={() => {}} />;
}

describe("Admin article editor", () => {
  it("preserves both languages when previewing and saving a draft", () => {
    const onSave = vi.fn();
    render(<ArticleForm onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Judul artikel"), { target: { value: "Rutinitas pagi" } });
    fireEvent.change(screen.getByLabelText(/Isi artikel/), { target: { value: "# Pagi\nGunakan sunscreen." } });
    fireEvent.click(screen.getByText("English", { selector: "summary" }));
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Morning routine" } });
    fireEvent.change(screen.getByLabelText(/Content/), { target: { value: "Use sunscreen." } });
    fireEvent.click(screen.getByRole("button", { name: "Pratinjau" }));
    expect(screen.getByRole("heading", { name: "Rutinitas pagi", level: 1 })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke editor" }));
    expect(screen.getByLabelText("Judul artikel").value).toBe("Rutinitas pagi");
    expect(screen.getByLabelText("Title").value).toBe("Morning routine");
    fireEvent.click(screen.getByRole("button", { name: "Simpan draft" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: "Rutinitas pagi", titleEn: "Morning routine", contentEn: "Use sunscreen." }), "draft");
  });

  it("publishes with a future schedule and keeps the date in the submission", () => {
    const onSave = vi.fn();
    render(<ArticleForm onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Judul artikel"), { target: { value: "Panduan" } });
    fireEvent.change(screen.getByLabelText(/Waktu terbit/), { target: { value: "2099-01-02T10:30" } });
    fireEvent.click(screen.getByRole("button", { name: "Jadwalkan" }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: "Panduan", publishedAt: "2099-01-02T10:30" }), "published");
  });

  it("requires the article title before publishing", () => {
    const onSave = vi.fn();
    render(<ArticleForm onSave={onSave} />);
    fireEvent.click(screen.getByRole("button", { name: "Terbitkan" }));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("Admin QR dialog", () => {
  it("copies the exact destination and reports success", async () => {
    const copy = vi.spyOn(general, "copyTextWithFallback").mockResolvedValue(true);
    render(<AdminQRDialog title="QR Website" url="https://store.example.test/id" filename="website.png" onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Salin tautan" }));
    await screen.findByRole("status");
    expect(copy).toHaveBeenCalledWith("https://store.example.test/id");
  });

  it("shows a download error and lets the admin retry", async () => {
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => { throw new Error("Download failed"); });
    render(<AdminQRDialog title="QR Website" url="https://store.example.test/id" filename="website.png" onClose={() => {}} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Download PNG" }).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Download PNG" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download PNG" }).disabled).toBe(false);
  });

  it("generates a local image for the exact URL and downloads it with the requested filename", async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      expect(this.download).toBe("website.png");
      expect(this.href).toBe("data:image/png;base64,dGVzdA==");
    });
    render(<AdminQRDialog title="QR Website" url="https://store.example.test/id" filename="website.png" onClose={() => {}} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Download PNG" }).disabled).toBe(false));
    expect(QRCode.toDataURL).toHaveBeenCalledWith("https://store.example.test/id", expect.objectContaining({ width: 400, errorCorrectionLevel: "M" }));
    fireEvent.click(screen.getByRole("button", { name: "Download PNG" }));
    expect(click).toHaveBeenCalledTimes(1);
  });
});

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
