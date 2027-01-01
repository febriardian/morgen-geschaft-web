# Strategi SEO — Morgen Geschäft

## Pendekatan: crawler-routing (bukan SSR)

Aplikasi ini adalah SPA (Vite + React) yang di-render di klien. Untuk SEO &
pratinjau sosial, kami **tidak** memakai Server-Side Rendering penuh. Sebagai
gantinya, permintaan dari **crawler** dialihkan ke backend Express yang
mengembalikan HTML metadata per-rute.

### Cara kerja
1. Nginx mendeteksi User-Agent crawler (lihat `map $http_user_agent` di
   `infra/nginx/morgen.conf`) dan mengarahkannya ke Express (`@morgen_seo`).
2. Express (`backend/src/routes/seo.js`) mengembalikan `<head>` lengkap:
   `<title>`, `meta description`, `canonical`, `hreflang` (id/en/x-default),
   Open Graph (`og:*`), dan **Twitter Card** (`summary_large_image`) — **per rute**.
3. Pengguna manusia (browser biasa) tetap mendapat SPA React seperti biasa.

### Cakupan metadata per-rute (server-rendered untuk crawler)
- Produk: `/id/produk/:slug`, `/en/product/:slug` (+ `og:type=product`, harga)
- Artikel: `/id/artikel/:slug`, `/en/articles/:slug` (`og:type=article`)
- Kategori katalog & blog (id/en)
- Semua halaman statis (home, katalog, ulasan, FAQ, artikel, privasi, syarat, install)
- `sitemap.xml` bilingual

### Kenapa bukan SSR penuh?
- Untuk tujuan SEO, crawler-routing sudah memberi metadata per-rute yang identik
  dengan yang akan dihasilkan SSR — tanpa mengubah arsitektur SPA.
- SSR penuh pada aplikasi yang sarat `window`/`document` dan data Firestore
  sisi-klien akan berisiko besar dengan manfaat SEO ~nol di atas pendekatan ini.

### Perawatan
- Jika menambah rute publik baru, tambahkan handler-nya di `seo.js`.
- Daftar UA crawler di `seo.js` (`CRAWLER_UA`) dan `morgen.conf` (map) **harus
  tetap sinkron**.

### URL akun, admin, dan checkout

| Tujuan | Indonesia | English |
| --- | --- | --- |
| Akun pelanggan / masuk | `/id/akun` | `/en/account` |
| Checkout | `/id/checkout` | `/en/checkout` |
| Login / dashboard admin | `/id/admin` | `/en/admin` |

Masuk pelanggan dari toko tampil sebagai popup. URL akun yang dibuka langsung
menampilkan halaman masuk; setelah masuk, akun tampil sebagai halaman penuh.
Checkout dan login admin memakai halaman penuh dengan header ringkas. Tombol
kembali/maju browser tetap bekerja, dan tombol kembali ke toko mengembalikan
halaman asal. Checkout memakai satu scroll dokumen, form di kiri dan ringkasan
pesanan di kanan pada desktop, lalu satu kolom pada layar kecil.

Refresh memulai ulang isian checkout; keranjang dan pemulihan sesi pembayaran
mengikuti penyimpanan yang sudah ada. Email, OTP, alamat, dan rincian pembayaran
tidak dimasukkan ke URL.

Admin tetap memakai pemeriksaan sesi, role, verifikasi email, dan MFA yang sudah
ada. URL tidak memberikan akses tambahan. Setelah login berhasil, dashboard memakai URL admin yang sama.

Ketiga rute ini diberi `noindex, nofollow` di klien dan tidak dimasukkan ke sitemap
publik. Handler metadata crawler yang sudah ada tidak diubah.
Alias `/akun`, `/account`, `/checkout`, dan `/admin` mengarah ke bahasa tersimpan.
