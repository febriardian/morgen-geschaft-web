# Deployment Production Rumahweb/cPanel

Dokumen ini adalah acuan deployment production Morgen Geschäft. Konfigurasi
aktif menggunakan satu domain:

- Website: `https://morgengeschaft.com`
- Website `www`: `https://www.morgengeschaft.com`
- API: `https://morgengeschaft.com/api`

Konfigurasi di bawah adalah referensi yang tersimpan di repository. Periksa
nilai dan status aktual di hosting saat deployment; audit dokumentasi lokal
tidak memverifikasi dashboard provider atau kesehatan layanan production.

## Arsitektur aktif

```text
Browser
  -> Cloudflare
  -> Rumahweb/cPanel Node.js App
  -> Express
  -> Firestore, Midtrans, Biteship, SMTP, Gemini, Upstash, Sentry, Cloudinary
```

Cloudflare menangani proxy dan SSL publik. cPanel/CloudLinux menjalankan proses
Node.js. PM2 dan Nginx yang ada di folder `infra` hanya untuk localhost atau
opsi VPS; keduanya tidak dipakai untuk menjalankan production Rumahweb.

## Konfigurasi cPanel yang aktif

| Pengaturan               | Nilai                                                      |
| ------------------------ | ---------------------------------------------------------- |
| Application root         | `morgen-app`                                               |
| Path server              | `/home/morq2932/morgen-app`                                |
| Application URL          | `morgengeschaft.com`                                       |
| Application startup file | `app_wrapper.cjs`                                          |
| Port aplikasi            | `8080` melalui environment cPanel                          |
| Frontend production      | `/home/morq2932/morgen-app/public`                         |
| Node.js                  | Node.js 22 atau lebih baru; periksa versi aktif di hosting |

Jangan mengganti application root menjadi `backend` dan jangan mengganti
startup file menjadi `app.js`. `app_wrapper.cjs` diperlukan agar
Passenger/CloudLinux dapat memuat `app.js` yang menggunakan ES module.

Perilaku wrapper yang harus dipertahankan:

```js
(async () => {
  try {
    await import("./app.js");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
```

## Pemetaan source lokal ke cPanel

| Source lokal                | Lokasi production                             |
| --------------------------- | --------------------------------------------- |
| `backend/app.js`            | `/home/morq2932/morgen-app/app.js`            |
| `backend/src`               | `/home/morq2932/morgen-app/src`               |
| `backend/package.json`      | `/home/morq2932/morgen-app/package.json`      |
| `backend/package-lock.json` | `/home/morq2932/morgen-app/package-lock.json` |
| Isi `backend/public`        | `/home/morq2932/morgen-app/public`            |
| `backend/storage/uploads`   | `/home/morq2932/morgen-app/storage/uploads`   |

Isi folder `backend` ditempatkan langsung di application root. Jangan membuat
folder tambahan `/home/morq2932/morgen-app/backend`.

`storage/uploads` adalah fallback saat Cloudinary gagal. Jangan menghapus folder
tersebut ketika deploy atau rollback.

### Struktur application root

Contoh struktur server:

    <application-root>/
    ├── app.js
    ├── package.json
    ├── package-lock.json
    ├── src/
    ├── public/
    └── storage/uploads/

Gunakan lokasi aktif pada tabel pemetaan di atas. Environment minimum mengikuti
[konfigurasi production](#environment-production); prasyarat runtime project
dan daftar variabel ada di [CONFIGURATION.md](../CONFIGURATION.md).

## Environment production

Environment disimpan melalui **cPanel -> Setup Node.js App -> Environment
variables**. Jangan mengunggah `.env`, Firebase service-account JSON, token,
API key, atau secret ke File Manager.

Nilai non-secret yang harus sesuai production:

```env
NODE_ENV=production
PORT=8080
SERVE_FRONTEND=true
FRONTEND_URL=https://morgengeschaft.com
PUBLIC_SITE_URL=https://morgengeschaft.com
MIDTRANS_IS_PRODUCTION=true
TRUST_PROXY=1
ENFORCE_HTTPS=true
RATE_LIMIT_STORE=redis
SENTRY_ENVIRONMENT=production
```

Kelompok secret/kredensial backend yang harus tetap tersedia:

- `MIDTRANS_SERVER_KEY`
- `FIREBASE_SERVICE_ACCOUNT_BASE64`
- `GEMINI_API_KEY`
- `BITESHIP_API_KEY`
- `BITESHIP_WEBHOOK_SECRET`
- `SHIPPING_QUOTE_SECRET`
- `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, dan `SMTP_FROM`
- `VAPID_PUBLIC_KEY` dan `VAPID_PRIVATE_KEY`
- `SENTRY_DSN`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan
  `CLOUDINARY_API_SECRET`

Ketiga nilai Cloudinary harus dipertahankan sebagai satu paket.
`CLOUDINARY_API_SECRET` hanya boleh berada di backend/cPanel, bukan di frontend
atau variable bernama `VITE_*`.

Environment frontend berada di `frontend/.env.local` saat build lokal. Gunakan
`VITE_API_BASE=` agar API memakai domain yang sama. File itu tidak diunggah ke
cPanel. Yang boleh masuk bundle frontend hanya nilai publik, misalnya Firebase
client config, Midtrans client key, dan `VITE_SENTRY_DSN`.
`SENTRY_AUTH_TOKEN` hanya dipakai saat build untuk upload source map dan tidak
boleh ikut ke folder `public`.

## Konfigurasi Cloudflare yang aktif

- Nameserver: `dion.ns.cloudflare.com` dan `jasmine.ns.cloudflare.com`.
- Record root `morgengeschaft.com` dan `www` berstatus **Proxied**.
- Record email, `mail`, `webmail`, `cpanel`, `ftp`, dan layanan cPanel lain
  berstatus **DNS only**.
- SSL/TLS mode: **Full (strict)**.
- Jangan menggunakan mode **Flexible**.
- Jangan memakai aturan **Cache Everything** pada `/api/*`, callback pembayaran,
  webhook, login, atau Admin Panel.
- Biarkan Under Attack Mode dan challenge agresif nonaktif selama belum ada
  pengecualian untuk Midtrans dan Biteship.

Setelah perubahan DNS, pastikan email domain dan website sama-sama tetap aktif.
DNS authoritative sekarang berada di Cloudflare, jadi perubahan SPF, DKIM,
DMARC, atau record domain dilakukan di Cloudflare, bukan di Zone Editor cPanel.

## Memilih jenis deployment

### A. Frontend saja

Gunakan saat perubahan hanya berada di `frontend`.

```powershell
npm run build:hosting
npm run zip:public
```

Upload `public-update.zip` ke:

```text
/home/morq2932/morgen-app/public
```

Extract dan pilih **Overwrite existing files**. Frontend-only tidak memerlukan
**Run NPM Install**, tetapi perlu **Restart App** sekali setelah upload selesai.
Backend membaca `public/index.html` saat startup; tanpa restart, HTML lama
dapat tetap menunjuk aset dari build sebelumnya.

### B. Backend tanpa perubahan dependency

Upload hanya file backend yang berubah ke lokasi yang sama di:

```text
/home/morq2932/morgen-app
```

Extract dengan **Overwrite existing files**, lalu klik **Restart App** satu
kali. Tidak perlu **Run NPM Install** jika `package.json` dan
`package-lock.json` tidak berubah.

### C. Backend dengan perubahan dependency

Upload file backend yang berubah beserta `package.json` dan
`package-lock.json`, lalu:

1. Extract ke `/home/morq2932/morgen-app`.
2. Pilih **Overwrite existing files**.
3. Klik **Run NPM Install**.
4. Setelah selesai, klik **Restart App** satu kali.

Jangan menjalankan `npm install` di `public` dan jangan mengunggah
`node_modules` dari Windows.

### D. Firestore rules atau indexes

Hanya jalankan jika file pada folder `firebase` berubah:

```powershell
npm run firebase:status
npm run firebase:deploy
```

Tunggu index baru berstatus **Enabled** sebelum menguji query production.

## Callback dan webhook

Pertahankan URL berikut:

```text
Midtrans: https://morgengeschaft.com/api/midtrans-notification
Biteship: https://morgengeschaft.com/api/biteship-webhook
```

Webhook Biteship harus menggunakan secret yang sama dengan
`BITESHIP_WEBHOOK_SECRET`. Jangan menerapkan cache atau browser challenge pada
kedua endpoint tersebut.

## Verifikasi setelah setiap rilis

Jalankan dari folder utama project:

```powershell
npm run verify:production
```

Kemudian periksa:

1. `https://morgengeschaft.com/api/health` mengembalikan `status: "ok"`.
2. Website `/id` dan `/en` terbuka tanpa redirect berulang.
3. Admin Panel dapat login dan membaca data.
4. Admin Panel -> Kesehatan Sistem menampilkan dependency aktif sebagai
   `READY`, `OK`, atau `CONFIGURED`.
5. API tidak memiliki `CF-Cache-Status: HIT`.
6. Fitur yang baru diubah diuji langsung.

Untuk Cloudinary, status `READY` membuktikan kredensial dan koneksi. Deployment
baru dianggap teruji penuh setelah satu upload admin menghasilkan URL
`https://res.cloudinary.com/...` dan foto ulasan tetap dapat dikirim.

## Rollback

1. Simpan ZIP/file rilis sebelumnya sebelum overwrite.
2. Upload kembali file versi sebelumnya ke lokasi yang sama.
3. Jika backend atau build frontend dipulihkan, klik **Restart App**.
4. Jika dependency ikut berubah, pulihkan juga kedua file package, klik
   **Run NPM Install**, lalu **Restart App**.
5. Jalankan `npm run verify:production`.

Jangan menghapus environment cPanel, `app_wrapper.cjs`, atau
`storage/uploads` saat rollback. Jangan mengubah data order secara manual
untuk menyamakan kondisi dengan kode lama.

## Masalah umum

| Gejala                                                      | Tindakan                                                                                |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Website/API tetap memakai kode lama                         | Pastikan lokasi file benar, lalu restart setelah backend atau build frontend berubah    |
| Frontend lama masih tampil                                  | Pastikan ZIP diextract di `morgen-app/public`, lalu hard refresh atau buka Incognito    |
| `Run NPM Install` gagal                                     | Pastikan `package.json` dan lockfile ada di application root; periksa log instalasi     |
| cPanel menampilkan pemeriksaan content type setelah install | Restart app lalu nilai hasil dari `/api/health`; root website memang mengembalikan HTML |
| Cloudinary `READY` tetapi upload memakai `/uploads`         | Periksa log Cloudinary dan ketiga ENV, lalu restart                                     |
| `Too many redirects`                                        | Pastikan Cloudflare memakai Full (strict), `TRUST_PROXY=1`, dan `ENFORCE_HTTPS=true`    |
| Email berhenti setelah pindah DNS                           | Periksa MX/SPF/DKIM/DMARC di Cloudflare dan pastikan record email DNS only              |
