# Roadmap Morgen Geschäft

Status diperbarui setelah deployment Cloudinary dan aktivasi Cloudflare pada
29 Juli 2026.

## Infrastruktur selesai

- [x] Firestore rules dan indexes production.
- [x] Sentry backend dan frontend.
- [x] SMTP domain dan autentikasi email.
- [x] Biteship webhook di backend.
- [x] Firebase Auth di-lazy-load dari bundle awal storefront.
- [x] Cloudflare aktif untuk root domain dan `www`; website serta API health
      lulus pengujian.
- [x] Cloudinary terhubung ke upload admin dan foto ulasan dengan fallback
      lokal; Kesehatan Sistem berstatus `READY`.
- [x] Dokumentasi dipisahkan untuk localhost, cPanel Rumahweb, dan opsi VPS.

Pengujian operasional yang tetap dilakukan setelah rilis:

- satu upload admin harus menghasilkan URL `https://res.cloudinary.com/...`;
- satu foto ulasan harus lolos alur upload dan moderasi;
- callback Midtrans dan webhook Biteship tidak boleh terkena cache/challenge;
- `npm run verify:production` harus lulus.

## Pengembangan fitur berikutnya

### 1. COD melalui Biteship

Status: belum dikerjakan.

Keputusan bisnis yang harus ditetapkan sebelum coding:

- akun dan kurir Biteship yang sudah mendukung COD;
- wilayah layanan;
- minimum dan maksimum nilai pesanan;
- biaya COD dan pihak yang menanggungnya;
- aturan konfirmasi untuk mengurangi pesanan palsu.

Ruang lingkup teknis:

- pisahkan `paymentStatus` dari `orderStatus`;
- backend tidak membuat transaksi Midtrans untuk metode COD;
- nilai COD dihitung dan divalidasi ulang di backend;
- frontend hanya menampilkan COD ketika quote/kurir mendukung;
- stok, pembatalan, webhook, invoice, dan rekonsiliasi diuji terpisah.

### 2. Kuis tipe kulit

Status: belum dikerjakan.

Ruang lingkup:

- pertanyaan singkat dan nonmedis;
- rekomendasi hanya memakai produk katalog yang tersedia;
- hasil maksimal tiga produk beserta alasan singkat;
- tombol detail dan tambah ke keranjang;
- tidak menyimpan jawaban tanpa persetujuan;
- hasil bukan diagnosis atau pengganti saran tenaga kesehatan.

### 3. Flash sale terjadwal

Status: belum dikerjakan.

Ruang lingkup:

- `startAt` dan `endAt` disimpan dalam waktu server;
- backend menjadi sumber kebenaran status dan harga;
- Admin Panel dapat membuat, menjadwalkan, mengubah, dan menghentikan flash
  sale;
- frontend menampilkan countdown hanya saat jadwal aktif;
- checkout memvalidasi ulang harga agar manipulasi client tidak berlaku;
- promo otomatis berhenti dan harga normal kembali setelah `endAt`.

## Urutan pengerjaan

1. Tetapkan aturan bisnis COD dan verifikasi dukungan akun Biteship.
2. Implementasi serta uji COD.
3. Implementasi kuis tipe kulit.
4. Implementasi flash sale terjadwal.
5. Jalankan regresi penuh dan deployment checklist setiap tahap.

Panduan deployment:

- [`SEBELUM_DEPLOY.md`](./SEBELUM_DEPLOY.md)
- [`infrastructure/RUMAHWEB_DEPLOY.md`](./infrastructure/RUMAHWEB_DEPLOY.md)
- [`SESUDAH_DEPLOY.md`](./SESUDAH_DEPLOY.md)
