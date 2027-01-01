// ========== LOCAL STORAGE VERSIONING ==========
const STORAGE_VERSION = 2;



// ---------- Design tokens ----------
// Color: #1F2E22 (deep botanical), #4C6354 (sage), #F6F1E7 (clinical cream), #C97B5E (clay accent), #162B45 (ink)
// Type: display "Fraunces" (serif, characterful) / body "Work Sans" / utility "JetBrains Mono" for labels

const FONT_LINK = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Work+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap";



// ---------- Marketplace links ----------
const STORE_WHATSAPP = "6289601725019";


const MARKETPLACE_LINKS = {
  shopee: "https://s.shopee.co.id/3qKoPG98iY",
  telegram: "https://t.me/MorgenGeschaftBot",
  tiktok: "https://www.tiktok.com/@morgengeschaft?_r=1&_t=ZS-97HERmuR66K",
};



// FIX #12: Seed data dipindah ke seedData.js
// Import dari sana jika butuh PRODUCTS_SEED atau BLOG_POSTS.



const CATEGORIES = [
  { id: "semua",    label: "Semua" },
  { id: "facewash", label: "Face Wash" },
  { id: "bodywash", label: "Body Wash" },
  { id: "sunscreen",label: "Sunscreen" },
  { id: "serum",    label: "Serum" },
  { id: "bundle",   label: "Bundle" },
];



const CATEGORY_PATHS = {
  semua: "",
  facewash: "face-wash",
  bodywash: "body-wash",
  sunscreen: "sunscreen",
  serum: "serum",
  bundle: "bundle",
};



const CATEGORY_IDS_BY_PATH = Object.fromEntries(
  Object.entries(CATEGORY_PATHS).map(([id, path]) => [path, id])
);



const BLOG_CATEGORY_OPTIONS = [
  {
    value: "panduan-skincare",
    label: "Panduan Skincare",
    cardLabel: "PANDUAN SKINCARE",
    bg: "linear-gradient(135deg, #F7EFE2 0%, #DCE6D6 100%)",
    ring: "rgba(245,154,26,.20)",
  },
  {
    value: "bahan-aktif",
    label: "Bahan Aktif",
    cardLabel: "BAHAN AKTIF",
    bg: "linear-gradient(135deg, #F8F1E7 0%, rgba(245,154,26,.18) 100%)",
    ring: "rgba(245,154,26,.22)",
  },
  {
    value: "perawatan-harian",
    label: "Perawatan Harian",
    cardLabel: "PERAWATAN HARIAN",
    bg: "linear-gradient(135deg, #F6F1E7 0%, rgba(23,59,94,.16) 100%)",
    ring: "rgba(23,59,94,.15)",
  },
  {
    value: "berita-produk",
    label: "Berita Produk",
    cardLabel: "BERITA PRODUK",
    bg: "linear-gradient(135deg, #F7EFE2 0%, rgba(201,123,94,.18) 100%)",
    ring: "rgba(201,123,94,.20)",
  },
];



// ---------- API base URL ----------
const CONFIGURED_API_BASE = String(import.meta.env.VITE_API_BASE || "").trim().replace(/\/+$/, "");
const LOCAL_API_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const API_BASE = typeof window !== "undefined" && LOCAL_API_HOSTS.has(window.location.hostname)
  ? ""
  : CONFIGURED_API_BASE;



// ---------- FAQ Section ----------

const FAQ_ITEMS = [
  {
    category: "Pesanan",
    q: "Bagaimana cara pesan?",
    a: "Tambahkan produk ke keranjang, lalu checkout. Isi alamat, pilih kurir, dan selesaikan pembayaran melalui Midtrans.",
  },
  {
    category: "Pesanan",
    q: "Apakah pesanan bisa diubah atau dibatalkan?",
    a: "Hubungi kami lewat WhatsApp dan sertakan nomor pesanan. Perubahan atau pembatalan hanya bisa dilakukan sebelum pengemasan.",
  },
  {
    category: "Pengiriman",
    q: "Ongkos kirim berapa?",
    a: "Ongkir dihitung saat checkout berdasarkan alamat tujuan. Pilih kurir dan cek biayanya sebelum membayar.",
  },
  {
    category: "Pengiriman",
    q: "Berapa lama pengiriman?",
    a: "Pesanan diproses dalam 1 hari kerja setelah pembayaran dikonfirmasi. Estimasi pengiriman 2–4 hari kerja di Jawa dan 4–7 hari kerja di luar Jawa, tergantung kurir.",
  },
  {
    category: "Pengiriman",
    q: "Bagaimana cara melacak pesanan?",
    a: "Buka Lacak Pesanan, lalu masukkan ID pesanan dan nomor WhatsApp saat checkout. Resi tersedia setelah pesanan dikirim.",
  },
  {
    category: "Pembayaran",
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "Pilih metode yang tersedia di checkout Midtrans, seperti transfer bank, virtual account, atau QRIS.",
  },
  {
    category: "Pembayaran",
    q: "Bisa COD (bayar di tempat)?",
    a: "Cek opsi COD di Shopee. Ketersediaannya bergantung pada kurir dan alamat tujuan. Untuk pesanan lewat WhatsApp, tanyakan ke admin terlebih dahulu.",
  },
  {
    category: "Pembayaran",
    q: "Pembayaran sudah dilakukan tetapi status belum berubah, bagaimana?",
    a: "Tunggu beberapa menit. Jika status belum berubah setelah 30 menit, kirim ID pesanan dan bukti pembayaran ke WhatsApp kami.",
  },
  {
    category: "Produk",
    q: "Apakah produknya original?",
    a: "Ya, kami menjual produk original dari brand resmi.",
  },
  {
    category: "Produk",
    q: "Bagaimana memilih produk yang cocok untuk kulit saya?",
    a: "Cek bahan aktif, manfaat, dan panduan tipe kulit di detail produk. Kamu juga bisa bertanya ke GESA tentang informasi produknya.",
  },
  {
    category: "Pengembalian",
    q: "Bagaimana jika produk rusak atau salah kirim?",
    a: "Ajukan komplain di Lacak Pesanan maksimal 3×24 jam setelah paket berstatus diterima. Pilih produk, jelaskan masalahnya, dan unggah 1–3 foto bukti. Tunggu persetujuan dan instruksi admin sebelum mengirim barang kembali.",
  },
  {
    category: "Pengembalian",
    q: "Apakah produk yang sudah dibuka bisa dikembalikan?",
    a: "Tidak, kecuali produk terbukti rusak, cacat, atau salah kirim saat diterima. Pengajuan tetap diperiksa oleh tim kami.",
  },
];



// ---------- Lacak Pesanan ----------

const ORDER_STATUS_LABEL = {
  pending: { label: "Menunggu pembayaran", color: "#C97B5E" },
  paid: { label: "Pembayaran berhasil", color: "#4C6354" },
  processing: { label: "Sedang diproses", color: "#6B8A7A" },
  shipped: { label: "Dikirim", color: "#229ED9" },
  delivered: { label: "Sampai tujuan", color: "#1F2E22" },
  cancelled: { label: "Dibatalkan", color: "#999" },
  expired: { label: "Waktu pembayaran habis", color: "#9A6B3F" },
  failed: { label: "Gagal / dibatalkan", color: "#A39E8E" },
};



// ---------- Hero slideshow ----------

const HERO_SLIDES = [
  {
    image: "/photos/Product 6.webp",
    image640: "/hero/product-6-640.webp",
    image960: "/hero/product-6-960.webp",
    width: 960,
    height: 960,
    label: "SALICYLIC ACID & ZINC",
    headline: "Cuci muka dulu.",
    accent: "Baru lanjut skincare.",
    subtext: "Face wash dengan salicylic acid dan zinc. Cek detail produk untuk cara pakainya.",
  },
  {
    image: "/photos/Product 80.webp",
    image640: "/hero/product-80-640.webp",
    image960: "/hero/product-80-960.webp",
    width: 960,
    height: 1280,
    label: "SPF 40 PA++++",
    headline: "Sunscreen dulu,",
    accent: "sebelum beraktivitas.",
    subtext: "SPF 40 PA++++. Lihat kandungan dan cara pakainya di detail produk.",
  },
  {
    image: "/photos/Product 55.webp",
    image640: "/hero/product-55-640.webp",
    image960: "/hero/product-55-960.webp",
    width: 960,
    height: 1280,
    label: "PANTHENOL B5 · ACNE-PRONE",
    headline: "Cari serum?",
    accent: "Kenali bahannya.",
    subtext: "Kenali Panthenol B5, manfaat, dan cara pakainya sebelum membeli.",
  },
];




const PAGE_ROUTE_TRANSITION_DURATION = 560;


const PAGE_ROUTE_NAVIGATE_DELAY = 145;

export { STORAGE_VERSION, FONT_LINK, STORE_WHATSAPP, MARKETPLACE_LINKS, CATEGORIES, CATEGORY_PATHS, CATEGORY_IDS_BY_PATH, BLOG_CATEGORY_OPTIONS, API_BASE, FAQ_ITEMS, ORDER_STATUS_LABEL, HERO_SLIDES, PAGE_ROUTE_TRANSITION_DURATION, PAGE_ROUTE_NAVIGATE_DELAY };
