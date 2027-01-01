# Panduan project Morgen Geschäft

Ringkasan cakupan, fitur, arsitektur, dan struktur repository. Materi teknis
asal ditinjau terhadap source workspace pada 1 Januari 2027; periksa environment
aktual saat menjalankan atau merilis aplikasi.

Gunakan [indeks dokumentasi](README.md) untuk seluruh panduan.

## Daftar isi

- [Panduan per topik](#panduan-per-topik)
- [Tentang project](#tentang-project)
  - [Sasaran pengguna](#sasaran-pengguna)
  - [Teknologi utama](#teknologi-utama)
  - [Bahasa dan URL](#bahasa-dan-url)
- [Cakupan project](#cakupan-project)
  - [Arti status fitur](#arti-status-fitur)
- [Fitur](#fitur)
  - [Fitur pelanggan](#fitur-pelanggan)
  - [Fitur admin](#fitur-admin)
  - [Feature flags](#feature-flags)
- [Arsitektur](#arsitektur)
- [Struktur repository](#struktur-repository)
- [Lisensi](#lisensi)

## Panduan per topik

| Kebutuhan                                                 | Dokumen                                                 |
| --------------------------------------------------------- | ------------------------------------------------------- |
| Cara memakai toko, panel admin, dan APK                   | [Panduan penggunaan](USAGE.md)                          |
| Prasyarat, environment, Firebase, akun admin, dan layanan | [Konfigurasi](CONFIGURATION.md)                         |
| Model data, endpoint, contoh payload, dan aturan akses    | [Referensi API](API_REFERENCE.md)                       |
| Setup lokal, test, build, Git, dan troubleshooting        | [Workflow pengembangan](DEVELOPMENT.md)                 |
| Batas modul dan akses data                                | [Arsitektur](ARCHITECTURE.md)                           |
| Alur OTP, transaksi, reward, dan retur                    | [Desain sistem](SYSTEM_DESIGN.md)                       |
| Deployment, monitoring, dan backup                        | [Infrastruktur](infrastructure/SETUP.md)                |
| Petunjuk rilis Rumahweb dan rollback                      | [Runbook deployment](infrastructure/RUMAHWEB_DEPLOY.md) |

## Tentang project

Morgen Geschäft adalah storefront e-commerce bilingual untuk produk perawatan
diri. Project menyediakan website pelanggan, panel administrasi, API backend,
proses pembayaran, pengiriman, akun pelanggan, loyalty dan referral, konten,
notifikasi, chatbot, retur, serta dukungan distribusi aplikasi Android melalui
website.

### Sasaran pengguna

- Pelanggan yang berbelanja melalui website atau aplikasi Android.
- Admin toko yang mengelola produk, pesanan, promo, konten, pengiriman, dan
  layanan operasional.
- Developer dan contributor yang menjalankan, menguji, atau mengembangkan
  project.
- Operator deployment yang menjalankan aplikasi pada Node.js hosting, cPanel,
  atau VPS.

### Teknologi utama

| Lapisan                  | Teknologi                                                  |
| ------------------------ | ---------------------------------------------------------- |
| Frontend                 | React 18, Vite 7, React Router, Tailwind CSS, Lucide React |
| Backend                  | Node.js, Express 4                                         |
| Database dan autentikasi | Firebase Authentication, Cloud Firestore                   |
| Pembayaran               | Midtrans Snap dan webhook                                  |
| Pengiriman               | Biteship rate, tracking, dan webhook                       |
| AI customer service      | Gemini melalui GESA                                        |
| Cache/rate limit         | Upstash Redis REST dengan fallback memory                  |
| Upload gambar            | Cloudinary dengan fallback storage lokal                   |
| Email dan invoice        | SMTP, Nodemailer, PDFKit                                   |
| Push notification        | Web Push dan VAPID                                         |
| Monitoring               | Sentry frontend/backend dan health endpoint                |
| Test                     | Node Test Runner, Vitest, Testing Library                  |
| CI                       | GitHub Actions                                             |

### Bahasa dan URL

Bahasa yang didukung:

- Indonesia: /id
- English: /en

Rute publik memakai slug yang dilokalkan. Contoh:

| Fungsi               | Indonesia             | English                  |
| -------------------- | --------------------- | ------------------------ |
| Katalog              | /id/katalog           | /en/catalog              |
| Produk               | /id/produk/:id        | /en/product/:id          |
| Ulasan               | /id/ulasan            | /en/reviews              |
| Kuis tipe kulit      | /id/kuis-tipe-kulit   | /en/skin-type-quiz       |
| Artikel              | /id/artikel           | /en/articles             |
| Kebijakan privasi    | /id/kebijakan-privasi | /en/privacy-policy       |
| Syarat dan ketentuan | /id/syarat-ketentuan  | /en/terms-and-conditions |
| Unduh aplikasi       | /id/install           | /en/install              |

## Cakupan project

Repository ini memuat aplikasi web pelanggan, panel administrasi, API backend,
konfigurasi Firebase, quality gate, serta script build dan operasional. Aplikasi
Android didistribusikan melalui website, sedangkan source Expo/React Native
dikelola sebagai project terpisah.

Fitur yang bergantung pada provider eksternal akan aktif setelah environment
layanan terkait tersedia. Data toko seperti produk, artikel, promo, pengiriman,
dan basis pengetahuan GESA dikelola melalui panel admin atau Firestore sesuai
jenis datanya.

### Arti status fitur

| Status            | Arti                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| Tersedia          | Alur dan kode fitur ada dalam source                                   |
| Perlu konfigurasi | Kode ada, tetapi membutuhkan layanan, secret, data, atau DNS eksternal |

## Fitur

### Fitur pelanggan

| Fitur                         | Status            | Catatan                                                                     |
| ----------------------------- | ----------------- | --------------------------------------------------------------------------- |
| Beranda bilingual             | Tersedia          | Navigasi ID/EN dan section yang dilokalkan                                  |
| Katalog dan kategori          | Tersedia          | Face wash, body wash, sunscreen, serum, dan bundle                          |
| Pencarian/filter katalog      | Tersedia          | Mengikuti implementasi katalog frontend                                     |
| Detail produk                 | Tersedia          | Harga, stok, galeri, bahan aktif, deskripsi, dan rekomendasi                |
| Informasi kepatuhan produk    | Tersedia          | BPOM, isi bersih, batch, kedaluwarsa, dan peringatan tampil jika data diisi |
| Keranjang                     | Tersedia          | Ubah jumlah, hapus item, dan lanjut checkout                                |
| Wishlist                      | Tersedia          | Disimpan pada browser                                                       |
| Produk terakhir dilihat       | Tersedia          | Disimpan pada browser                                                       |
| Kupon                         | Tersedia          | Persen/nominal, minimum belanja, kedaluwarsa, dan single-use                |
| Flash sale terjadwal          | Tersedia          | Harga divalidasi kembali oleh backend                                       |
| Checkout tanpa akun           | Tersedia          | Nama, WhatsApp, email opsional, alamat, dan kurir                           |
| Akun pelanggan via OTP email  | Perlu konfigurasi | Memerlukan Firebase dan SMTP                                                |
| Alamat tersimpan              | Tersedia          | Maksimal lima alamat per akun                                               |
| Riwayat pesanan dan beli lagi | Tersedia          | Maksimal 50 pesanan terbaru pada akun                                       |
| Loyalty points                | Tersedia          | Aturan dihitung di backend                                                  |
| Referral                      | Tersedia          | Kode dan tautan undangan                                                    |
| Midtrans payment              | Perlu konfigurasi | Snap popup atau redirect                                                    |
| Ongkir dan tracking Biteship  | Perlu konfigurasi | Memerlukan API key dan pengaturan origin                                    |
| Lacak pesanan                 | Tersedia          | Memakai ID pesanan dan WhatsApp/token akses                                 |
| Pembatalan pesanan            | Tersedia          | Hanya ketika status masih memenuhi syarat                                   |
| Komplain dan retur            | Tersedia          | Form, foto bukti, tindak lanjut, resi retur, dan histori                    |
| Ulasan dan foto               | Tersedia          | Masuk moderasi admin; tombol membantu tersedia                              |
| Permintaan notifikasi stok    | Tersedia          | Email otomatis setelah stok dari 0 menjadi tersedia                         |
| Inbox notifikasi              | Tersedia          | Promo, pesanan, produk, artikel, ulasan, dan broadcast                      |
| Browser push                  | Perlu konfigurasi | Memerlukan VAPID dan izin pengguna                                          |
| Artikel                       | Tersedia          | Kategori, detail, versi ID/EN, dan jadwal terbit                            |
| FAQ                           | Tersedia          | Halaman publik bilingual                                                    |
| Kuis tipe kulit               | Tersedia          | Non-diagnostik, rekomendasi maksimal tiga produk                            |
| GESA chatbot                  | Perlu konfigurasi | Memerlukan Gemini API key                                                   |
| Privacy notice                | Tersedia          | Persetujuan analitik                                                        |
| Unduh APK                     | Tersedia          | Mengarah ke /download/morgen-geschaft-v1.0.0.apk                            |

### Fitur admin

| Modul            | Kemampuan utama                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard        | KPI periode, rentang tanggal khusus, pesanan terbaru, stok menipis, health layanan, dan feature flags                                                                          |
| Produk           | Tambah/edit, bilingual, upload gambar, galeri, harga, stok, kategori, bahan aktif, BPOM, batch, kedaluwarsa, peringatan, urutan, arsip, restore, hapus permanen, dan QR produk |
| Pesanan          | Filter status/tanggal/pembayaran/kurir, pencarian, ekspor CSV, invoice PDF, resi, catatan internal, status, dan histori                                                        |
| Komplain & retur | Review bukti, minta bukti tambahan, setujui/tolak, penggantian/refund, instruksi retur, penerimaan barang, penyelesaian, dan catatan risiko                                    |
| Pengiriman       | Memilih origin aktif dan melihat kurir/free-shipping yang dikonfigurasi                                                                                                        |
| Promo            | Kupon persen/nominal, minimum order, kedaluwarsa, single-use, status aktif, dan visibilitas publik                                                                             |
| Flash sale       | Buat, jadwalkan, edit, hentikan, dan pilih produk                                                                                                                              |
| Artikel          | Draft, preview, bilingual, kategori, tag, jadwal terbit, publish, dan hapus                                                                                                    |
| Ulasan           | Moderasi, filter rating/status, featured, verified purchase, sembunyikan, dan hapus                                                                                            |
| Notifikasi       | Broadcast web push dan inbox dalam bahasa ID/EN                                                                                                                                |
| Permintaan stok  | Daftar pelanggan yang menunggu dan status email terkirim                                                                                                                       |
| Pengaturan       | Backup JSON produk/kupon dan reset produk bawaan dengan konfirmasi                                                                                                             |
| Keamanan admin   | Firebase custom claim dan MFA/TOTP opsional atau wajib                                                                                                                         |

### Feature flags

Feature flags disimpan pada settings/featureFlags dan dapat diubah dari
Dashboard admin tanpa deploy ulang.

| Flag             | Default | Dampak                               |
| ---------------- | ------- | ------------------------------------ |
| customerAccounts | true    | Akun pelanggan berbasis OTP          |
| loyalty          | true    | Poin pelanggan                       |
| referral         | true    | Referral dan reward                  |
| heroExperiment   | true    | Eksperimen hero dan funnel analytics |
| returns          | true    | Komplain dan retur                   |
| flashSale        | true    | Flash sale terjadwal                 |

Feature flag adalah alat rollback fitur, bukan pengganti pengujian atau migrasi
data.

## Arsitektur

Susunan modul, batas akses API/Firestore, cache, dan lingkungan deployment ada
di [ARCHITECTURE.md](ARCHITECTURE.md). Alur transaksi, OTP, referral, serta
undangan admin ada di [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md). Kedua dokumen memuat
diagram dan tautan ke implementasi.

Perubahan rute publik harus memeriksa router frontend, metadata crawler, serta
sitemap. Detailnya ada di [SEO](frontend/SEO.md).

## Struktur repository

| Lokasi                  | Isi                                                                               |
| ----------------------- | --------------------------------------------------------------------------------- |
| Root                    | README, instruksi workspace, kebijakan keamanan, lisensi, dan konfigurasi project |
| `frontend/`             | React SPA, fitur UI, konfigurasi Vite, serta tes frontend                         |
| `backend/`              | Express API, layanan bisnis, middleware, serta tes backend                        |
| `firebase/`             | Firestore rules dan indexes                                                       |
| `docs/`                 | Arsitektur, alur sistem, panduan teknis, UI, integrasi, dan infrastruktur         |
| `scripts/` dan `infra/` | Otomasi pengembangan serta konfigurasi operasional                                |

Struktur lengkap dihasilkan melalui `npm run tree` pada
[PROJECT_TREE.md](../PROJECT_TREE.md). Snapshot hash tersimpan di
`.project-tree.json`; keduanya mengikuti lokasi yang ditetapkan script project.

## Lisensi

Project ini dirilis menggunakan **MIT License**. Source boleh digunakan,
dipelajari, dimodifikasi, dan didistribusikan, termasuk untuk penggunaan
komersial, dengan tetap menyertakan pemberitahuan hak cipta dan lisensi.

Teks lengkap tersedia pada file [LICENSE](../LICENSE).
