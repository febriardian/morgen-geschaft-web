import { normalizeLocale } from "./localeRouting.js";
import { EXACT_EN } from "./translations/ui.en.js";
import { EXACT_EN_EXTRA } from "./translations/uiExtra.en.js";

export const UI_COPY = {
  id: {
    routeLoading: "Memuat halaman...",
    adminLoading: "Memuat dashboard admin...",
    skipCatalog: "Langsung ke katalog",
    switchLanguage: "Pilih bahasa",
  },
  en: {
    routeLoading: "Loading page...",
    adminLoading: "Loading admin dashboard...",
    skipCatalog: "Skip to catalog",
    switchLanguage: "Choose language",
  },
};

const REGEX_EN = [
  [/^Menyiapkan\s+(.+)$/i, "Preparing $1"],
  [/^(\d+)\s+pertanyaan$/i, "$1 questions"],
  [/^Rating rata-rata\s+(.+)\s+dari 5$/i, "Average rating $1 out of 5"],
  [/^(\d+(?:[.,]\d+)?)\s+dari 5 bintang$/i, "$1 out of 5 stars"],
  [/^Foto ulasan dari\s+(.+)$/i, "Review photo from $1"],
  [/^Foto\s+(.+)$/i, "Image $1"],
  [/^Perbesar foto\s+(.+)$/i, "Enlarge image $1"],
  [/^Tampilkan foto\s+(.+)$/i, "Show image $1"],
  [/^Lihat detail\s+(.+)$/i, "View details for $1"],
  [/^Hapus\s+(.+)\s+dari wishlist$/i, "Remove $1 from wishlist"],
  [/^Baca artikel\s+(.+)$/i, "Read article $1"],

  [/^Berlaku s\/d\s+(.+)$/i, "Valid until $1"],
  [/^Menampilkan\s+(\d+)\s+dari\s+(\d+)\s+produk$/i, "Showing $1 of $2 products"],
  [/^Menampilkan\s+(\d+)\s+dari$/i, "Showing $1 of"],
  [/^Lihat semua FAQ \((\d+)\)$/i, "View all FAQs ($1)"],
  [/^Lihat semua \((\d+)\)$/i, "View all ($1)"],
  [/^Tambah semua ke keranjang \((\d+)\)$/i, "Add all to cart ($1)"],
  [/^Sisa\s+(\d+)\s+—\s+segera habis$/i, "Only $1 left. Selling out soon"],
  [/^Sisa\s+(\d+)$/i, "Only $1 left"],
  [/^Berlaku untuk\s+(.+)$/i, "Applies to $1"],
  [/^Min\. belanja\s+(.+)$/i, "Minimum spend $1"],
  [/^Diskon \((.+)\)$/i, "Discount ($1)"],
  [/^Ongkir \((.+)\)$/i, "Shipping ($1)"],
  [/^(\d+)\s+ulasan untuk\s+(.+)$/i, "$1 reviews for $2"],
  [/^Belum ada ulasan untuk\s+(.+)$/i, "No reviews yet for $1"],
  [/^(\d+)\s+ulasan telah terverifikasi$/i, "$1 verified reviews"],
  [/^(\d+)\s+ulasan terbaru\.$/i, "$1 latest reviews."],
  [/^(\d+)\s+ulasan ditemukan$/i, "$1 reviews found"],
  [/^(\d+)\s+produk tersedia$/i, "$1 products available"],
  [/^(\d+)\s+produk tersimpan$/i, "$1 saved products"],
  [/^Dari\s+(\d+)\s+ulasan$/i, "From $1 reviews"],
  [/^\/ 5 dari\s+(\d+)\s+ulasan$/i, "/ 5 from $1 reviews"],
  [/^Konfirmasi dan invoice dikirim ke\s+(.+)$/i, "Confirmation and invoice sent to $1"],
  [/^Sesi berakhir pada\s+(.+)$/i, "Session ends at $1"],
  [/^(\d+) produk ditemukan$/i, "$1 products found"],
  [/^(\d+) produk$/i, "$1 products"],
  [/^(\d+) ulasan$/i, "$1 reviews"],
  [/^(\d+) artikel$/i, "$1 articles"],
  [/^Lihat semua \((\d+)\) →$/i, "View all ($1) →"],
  [/^Semua FAQ \((\d+)\)$/i, "All FAQs ($1)"],
  [/^Hai,\s*(.+)$/i, "Hi, $1"],
  [/^Stok\s+(\d+)$/i, "Stock: $1"],
  [/^Stok tersisa\s+(\d+)$/i, "$1 left in stock"],
  [/^Stok tersedia:\s*(\d+)$/i, "Available stock: $1"],
  [/^Keranjang,\s*(\d+) item$/i, "Cart, $1 items"],
  [/^Wishlist,\s*(\d+) produk tersimpan$/i, "Wishlist, $1 saved products"],
  [/^Min\. belanja\s+(.+)\s+untuk kupon ini\.$/i, "Minimum spend is $1 for this coupon."],
  [/^Diskon\s+(\d+)%\s+—\s+(.+)$/i, "$1% off. $2"],
  [/^(\d+) menit$/i, "$1 min read"],
  [/^Pesanan\s+(.+)$/i, "Order $1"],
  [/^Produk:\s*(.+)$/i, "Product: $1"],
  [/^Kurir:\s*(.+)$/i, "Courier: $1"],
  [/^Resi:\s*(.+)$/i, "Tracking number: $1"],
];

export function translateUiText(value, locale) {
  if (normalizeLocale(locale) !== "en" || value === null || value === undefined) return value;
  const source = String(value);
  const leading = source.match(/^\s*/)?.[0] || "";
  const trailing = source.match(/\s*$/)?.[0] || "";
  const trimmed = source.trim();
  if (!trimmed) return source;
  const compact = trimmed.replace(/\s+/g, " ");

  const exact =
    EXACT_EN_EXTRA.get(trimmed) ||
    EXACT_EN.get(trimmed) ||
    EXACT_EN_EXTRA.get(compact) ||
    EXACT_EN.get(compact);
  if (exact) return `${leading}${exact}${trailing}`;

  for (const [pattern, replacement] of REGEX_EN) {
    if (pattern.test(trimmed))
      return `${leading}${trimmed.replace(pattern, replacement)}${trailing}`;
    if (compact !== trimmed && pattern.test(compact))
      return `${leading}${compact.replace(pattern, replacement)}${trailing}`;
  }
  return source;
}
