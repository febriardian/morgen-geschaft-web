# Sesudah Deploy — Morgen Geschäft

Kerjakan checklist ini setelah update production di
`https://morgengeschaft.com`.

## 1. Selesaikan tindakan cPanel

| Jenis update                        | Run NPM Install | Restart App         |
| ----------------------------------- | --------------- | ------------------- |
| Frontend saja                       | Tidak           | Ya, satu kali       |
| Backend tanpa perubahan dependency  | Tidak           | Ya, satu kali       |
| Backend dengan perubahan dependency | Ya              | Ya, setelah install |
| Firestore rules/indexes saja        | Tidak           | Tidak               |

Pastikan backend diextract ke `/home/morq2932/morgen-app` dan frontend ke
`/home/morq2932/morgen-app/public`.

Pada deployment satu domain, backend membaca `public/index.html` saat startup.
Setelah mengganti build frontend, restart Node.js App sekali agar template
memakai nama aset dari build terbaru. Ini juga berlaku saat rollback frontend.

## 2. Jalankan smoke test otomatis

Dari folder utama project:

```powershell
npm run verify:production
```

Perintah tersebut memeriksa health API, produk, promo, ulasan, halaman `/id`,
manifest, dan sampel gambar produk.

## 3. Periksa akses dasar

- [ ] `https://morgengeschaft.com/id` tampil normal.
- [ ] `https://morgengeschaft.com/en` tampil normal.
- [ ] `https://www.morgengeschaft.com/id` tampil normal.
- [ ] `https://morgengeschaft.com/api/health` mengembalikan
      `{ "status": "ok" }`.
- [ ] `sitemap.xml`, `robots.txt`, dan `manifest.json` dapat diakses.
- [ ] Tidak ada `Too many redirects`, error SSL, atau halaman challenge
      Cloudflare.
- [ ] API tidak memiliki cache `HIT`.

## 4. Periksa Admin Panel

Login sebagai admin, buka **Kesehatan Sistem**, lalu klik **Perbarui**.

- [ ] Firestore: `OK`.
- [ ] Midtrans dan Biteship: `CONFIGURED`.
- [ ] Gemini: `OK`.
- [ ] SMTP: `OK`.
- [ ] Redis: `READY`.
- [ ] Sentry: `READY`.
- [ ] Cloudinary: `READY`.

Endpoint detail `/api/admin/health` memang memerlukan login admin. Endpoint
publik `/api/health` sengaja hanya menampilkan status proses.

## 5. Uji perubahan yang baru dirilis

### Cloudinary

- [ ] Upload satu gambar dari Admin Panel.
- [ ] Pastikan respons/URL gambar diawali
      `https://res.cloudinary.com/`.
- [ ] Kirim satu ulasan percobaan dengan foto.
- [ ] Pastikan ulasan masuk moderasi dan foto tampil setelah dipublikasikan.

Status `READY` hanya membuktikan koneksi. Empat pemeriksaan di atas memastikan
route upload benar-benar memakai Cloudinary.

### Transaksi dan pengiriman

- [ ] Tambah produk ke keranjang dan checkout.
- [ ] Ongkir Biteship muncul sesuai alamat.
- [ ] Midtrans membuka pembayaran production.
- [ ] Callback mengubah status pembayaran.
- [ ] Stok berkurang satu kali.
- [ ] Invoice terkirim melalui SMTP domain.
- [ ] Pelacakan pesanan menampilkan status benar.
- [ ] Event webhook Biteship tidak tertahan Cloudflare.

Gunakan transaksi bernominal kecil ketika update menyentuh checkout, pembayaran,
ongkir, pesanan, kupon, atau webhook.

### Frontend

- [ ] Navigasi ID/EN, katalog, detail produk, ulasan, artikel, FAQ, dan login
      admin normal.
- [ ] Buka Incognito untuk membedakan cache browser/service worker dari error
      deploy.
- [ ] Tidak ada file source map `.map` di `public/assets` setelah upload Sentry
      berhasil.

## 6. Pantau setelah rilis

- [ ] Periksa log Node.js App/cPanel untuk error baru.
- [ ] Periksa dashboard Sentry.
- [ ] Pastikan monitor eksternal `/api/health` tetap aktif.
- [ ] Pantau transaksi pertama setelah perubahan.

## 7. Troubleshooting

| Gejala                             | Kemungkinan                                                     | Tindakan                                                             |
| ---------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| Frontend lama masih tampil         | Template HTML proses lama, cache browser, atau ZIP salah lokasi | Restart App sekali, buka Incognito, dan cek `morgen-app/public`      |
| API 500 setelah backend update     | File/dependency/env tidak lengkap                               | Periksa log, jalankan NPM Install bila package berubah, lalu restart |
| Admin health 503                   | Salah satu dependency gagal                                     | Baca status detail dan perbaiki layanan terkait                      |
| Upload memakai `/uploads/...`      | Cloudinary gagal dan fallback lokal aktif                       | Periksa ketiga ENV serta log Cloudinary                              |
| Callback tidak memperbarui pesanan | URL/secret/webhook terhalang                                    | Periksa dashboard provider dan aturan Cloudflare                     |
| Email tidak masuk                  | SMTP atau DNS domain bermasalah                                 | Periksa SMTP health dan SPF/DKIM/DMARC di Cloudflare                 |
| Redirect berulang                  | Mode SSL/proxy tidak cocok                                      | Gunakan Full (strict), `TRUST_PROXY=1`, `ENFORCE_HTTPS=true`         |

## 8. Rollback jika ada regresi

1. Upload kembali file versi sebelumnya ke lokasi yang sama.
2. Pulihkan `package.json` dan lockfile jika dependency ikut berubah.
3. Jalankan **Run NPM Install** hanya bila package dipulihkan.
4. Restart App jika backend atau build frontend dipulihkan.
5. Jalankan `npm run verify:production` lagi.

Jangan menghapus environment cPanel, `app_wrapper.cjs`, atau
`storage/uploads` saat rollback.
