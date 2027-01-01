# Strategi SEO — Morgen Geschäft

## Pendekatan saat ini

Aplikasi memakai SPA Vite/React untuk pengguna. Express menyediakan HTML
metadata untuk request crawler pada rute yang didukung. Implementasinya ada di
[`seo.js`](../../backend/src/routes/seo.js), dengan router pengguna di
[`main.jsx`](../../frontend/src/main.jsx).

### Cara kerja

1. Pada deployment satu domain, Express menerima request halaman dan route SEO
   memeriksa User-Agent crawler. Konfigurasi Nginx opsional di
   [`morgen.conf`](../../infra/nginx/morgen.conf) mempunyai jalur penerusan
   crawler tersendiri; ini bukan prasyarat semua deployment.
2. Express mengembalikan metadata:
   `<title>`, `meta description`, `canonical`, `hreflang` (id/en/x-default),
   Open Graph (`og:*`), dan **Twitter Card** (`summary_large_image`) — **per rute**.
3. Pengguna manusia (browser biasa) tetap mendapat SPA React seperti biasa.

### Cakupan metadata per-rute (server-rendered untuk crawler)

- Produk: `/id/produk/:slug`, `/en/product/:slug` (+ `og:type=product`, harga)
- Artikel: `/id/artikel/:slug`, `/en/articles/:slug` (`og:type=article`)
- Kategori katalog & blog (id/en)
- Semua halaman statis (home, katalog, ulasan, FAQ, artikel, privasi, syarat, install)
- `sitemap.xml` bilingual

### Batas pendekatan

Metadata crawler tidak berarti seluruh halaman produk/artikel dirender di
server. Request browser tetap menerima aplikasi SPA. Dukungan crawler dan
hasil indeks perlu diperiksa; kesetaraan hasil dengan SSR penuh tidak dijamin.
Perubahan menuju SSR perlu keputusan arsitektur terpisah.

### Perawatan

- Jika menambah rute publik baru, perbarui router, handler metadata, canonical,
  hreflang, dan sitemap.
- Daftar UA crawler di `seo.js` (`CRAWLER_UA`) dan `morgen.conf` (map) **harus
  tetap sinkron**.

### URL akun, admin, dan checkout

| Tujuan                  | Indonesia      | English        |
| ----------------------- | -------------- | -------------- |
| Akun pelanggan / masuk  | `/id/akun`     | `/en/account`  |
| Checkout                | `/id/checkout` | `/en/checkout` |
| Login / dashboard admin | `/id/admin`    | `/en/admin`    |

Masuk pelanggan dari toko tampil sebagai popup. URL akun yang dibuka langsung
menampilkan halaman masuk; setelah masuk, akun tampil sebagai halaman penuh.
Checkout dan login admin memakai halaman penuh dengan header ringkas. Tombol
kembali/maju browser tetap bekerja, dan tombol kembali ke toko mengembalikan
halaman asal. Checkout memakai satu scroll dokumen, form di kiri dan ringkasan
pesanan di kanan pada desktop, lalu satu kolom pada layar kecil.

Refresh memulai ulang isian checkout; keranjang dan pemulihan sesi pembayaran
mengikuti penyimpanan yang sudah ada. Email, OTP, alamat, dan rincian pembayaran
tidak dimasukkan ke URL.

Admin tetap memakai pemeriksaan sesi, claim, verifikasi email, dan MFA. URL
tidak memberikan akses tambahan. Sesi admin diarahkan ke URL admin dan hanya
memasang workspace admin hingga keluar. Otorisasi API dan rules tetap berlaku;
lihat [arsitektur](../ARCHITECTURE.md#sesi-pelanggan-dan-admin).

Ketiga rute ini diberi `noindex, nofollow` di klien dan tidak dimasukkan ke sitemap
publik. Handler metadata crawler yang sudah ada tidak diubah.
Alias `/akun`, `/account`, `/checkout`, dan `/admin` mengarah ke bahasa tersimpan.
