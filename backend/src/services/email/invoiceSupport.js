import fs from "fs";
import { log } from "../logger.js";

export const COLORS = {
  ink: "#162B45",
  green: "#1F2E22",
  sage: "#4C6354",
  cream: "#F6F1E7",
  line: "#E3DCC9",
  orange: "#F59A1A",
  muted: "#6B6558",
  soft: "#FFFEFB",
  softGreen: "#DCE6D6",
  danger: "#C65C4D",
  white: "#FFFFFF",
};

export const STATUS_META = {
  id: {
    pending: { label: "Menunggu pembayaran", color: "#C97B5E" },
    paid: { label: "Pembayaran berhasil", color: "#4C6354" },
    processing: { label: "Sedang diproses", color: "#6B8A7A" },
    shipped: { label: "Dikirim", color: "#229ED9" },
    delivered: { label: "Sampai tujuan", color: "#1F2E22" },
    cancelled: { label: "Dibatalkan", color: "#999999" },
    failed: { label: "Gagal / dibatalkan", color: "#A39E8E" },
  },
  en: {
    pending: { label: "Awaiting payment", color: "#C97B5E" },
    paid: { label: "Payment successful", color: "#4C6354" },
    processing: { label: "Processing", color: "#6B8A7A" },
    shipped: { label: "Shipped", color: "#229ED9" },
    delivered: { label: "Delivered", color: "#1F2E22" },
    cancelled: { label: "Cancelled", color: "#999999" },
    failed: { label: "Failed / cancelled", color: "#A39E8E" },
  },
};

export const INVOICE_COPY = {
  id: {
    official: "Official Invoice",
    tagline: "Skincare original yang lebih mudah dipilih.",
    invoiceNo: "Nomor Invoice",
    billedTo: "Ditagihkan kepada",
    customer: "Pelanggan",
    orderStatus: "Status pesanan",
    unavailable: "Belum tersedia",
    payment: "Pembayaran",
    headers: ["No.", "Produk", "Qty", "Harga", "Jumlah"],
    product: "Produk",
    paymentShipping: "Pembayaran & pengiriman",
    method: "Metode",
    courier: "Kurir",
    tracking: "No. resi",
    coupon: "Kupon",
    subtotal: "Subtotal",
    discount: "Diskon",
    shipping: "Ongkir",
    total: "Total",
    thanks: "Terima kasih sudah berbelanja.",
    keep: "Simpan invoice ini sebagai bukti transaksi. Hubungi Morgen Geschäft apabila ada pertanyaan terkait pesanan.",
    automatic: "Invoice dibuat otomatis oleh sistem.",
    empty: "Tidak ada produk",
    subject: "Bukti pembayaran pesanan",
  },
  en: {
    official: "Official Invoice",
    tagline: "Authentic skincare, made easier to choose.",
    invoiceNo: "Invoice Number",
    billedTo: "Billed to",
    customer: "Customer",
    orderStatus: "Order status",
    unavailable: "Not available",
    payment: "Payment",
    headers: ["No.", "Product", "Qty", "Price", "Amount"],
    product: "Product",
    paymentShipping: "Payment & shipping",
    method: "Method",
    courier: "Courier",
    tracking: "Tracking no.",
    coupon: "Coupon",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    total: "Total",
    thanks: "Thank you for shopping with us.",
    keep: "Keep this invoice as proof of your transaction. Contact Morgen Geschäft if you have any questions about the order.",
    automatic: "This invoice was generated automatically.",
    empty: "No products",
    subject: "Proof of order payment",
  },
};

export function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatIDR(value) {
  return `Rp${Math.round(number(value)).toLocaleString("id-ID")}`;
}

export function dateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value?.toDate === "function") {
    const result = value.toDate();
    return Number.isNaN(result.getTime()) ? null : result;
  }
  const result = new Date(value);
  return Number.isNaN(result.getTime()) ? null : result;
}

export function formatDate(value, locale = "id") {
  const date = dateValue(value) || new Date();
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function cleanText(value, fallback = "-") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

export async function loadLogoBuffer() {
  const localPath = String(process.env.INVOICE_LOGO_PATH || "").trim();
  if (localPath && fs.existsSync(localPath)) {
    try {
      return fs.readFileSync(localPath);
    } catch (error) {
      log("warn", "invoice", "Gagal membaca INVOICE_LOGO_PATH", { error: error.message });
    }
  }

  const url = String(process.env.INVOICE_LOGO_URL || "").trim();
  if (url) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      log("warn", "invoice", "Gagal mengambil INVOICE_LOGO_URL", { error: error.message });
    }
  }

  return null;
}
