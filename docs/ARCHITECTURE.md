# Arsitektur aplikasi

Ditinjau terhadap source workspace pada 1 Januari 2027. Dokumen ini menjelaskan
susunan implementasi; status layanan production perlu diperiksa melalui runbook.

## Gambaran sistem

Project memakai dua npm workspace: React SPA di `frontend` dan Express di
`backend`. Keduanya dirilis sebagai satu aplikasi web. Source Android berada di
repository lain; repository ini menyediakan halaman instalasi dan tautan APK.

```mermaid
flowchart LR
    Browser[Browser] --> SPA[React SPA]
    SPA --> API[Express API]
    SPA --> Auth[Firebase Authentication]
    Admin[Panel admin] --> API
    Admin --> Auth
    Admin --> Rules[Firestore client SDK dan rules]
    Rules --> DB[(Firestore)]
    API --> SDK[Firebase Admin SDK]
    SDK --> DB
    SDK --> Auth
    API --> Payment[Midtrans]
    API --> Shipping[Biteship]
    API --> Mail[SMTP]
    API --> Other[Gemini / Cloudinary / Web Push]
    API --> Redis[Upstash Redis REST]
    SPA --> Monitor[Sentry]
    API --> Monitor
```

Storefront mengambil katalog, promo, artikel, dan ulasan dari API. Beberapa
operasi admin tetap menggunakan Firestore client SDK secara langsung, misalnya
listener pesanan dan pengelolaan konten. Jalur ini dilindungi Firestore rules.
API menggunakan Admin SDK, sehingga pemeriksaan akses berada di middleware dan
handler backend; Admin SDK tidak mengikuti rules client.

## Batas modul

| Bagian               | Tanggung jawab dan sumber                                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing              | [`main.jsx`](../frontend/src/main.jsx), [`LocaleContext.jsx`](../frontend/src/i18n/LocaleContext.jsx), dan [`localeRouting.js`](../frontend/src/i18n/localeRouting.js) mengatur URL ID/EN serta alias lama |
| Sesi                 | [`AuthSessionProvider.jsx`](../frontend/src/features/auth/AuthSessionProvider.jsx) memilih workspace admin atau tampilan pelanggan                                                                         |
| Storefront           | [`App.jsx`](../frontend/src/App.jsx) menyusun katalog, keranjang, navigasi, dan dialog berbasis URL                                                                                                        |
| Fitur frontend       | [`features`](../frontend/src/features) berisi katalog, checkout, akun, retur, artikel, kuis, dan admin                                                                                                     |
| Akses API            | [`apiClient.js`](../frontend/src/services/apiClient.js) mengatur origin, timeout, dan fallback; layanan fitur mengatur payload dan interpretasi respons                                                    |
| Startup backend      | [`app.js`](../backend/app.js) dan [`server.js`](../backend/src/server.js) memuat environment, middleware, routes, static frontend, dan pekerjaan berkala                                                   |
| HTTP backend         | [`routes`](../backend/src/routes) mengatur request/response, akses, validasi, dan orkestrasi fitur                                                                                                         |
| Layanan backend      | [`services`](../backend/src/services) menangani pembayaran, pengiriman, reward, email, media, dan integrasi                                                                                                |
| Akses dan pembatasan | [`auth.js`](../backend/src/middleware/auth.js), [`rateLimiter.js`](../backend/src/middleware/rateLimiter.js), serta [`firestore.rules`](../firebase/firestore.rules)                                       |

`App` menghubungkan state dari [`useStorefront.js`](../frontend/src/useStorefront.js)
ke [`StorefrontView.jsx`](../frontend/src/components/layout/StorefrontView.jsx).
Penyajian build frontend di Express berada di
[`serveFrontend.js`](../backend/src/config/serveFrontend.js), dipasang dari `server.js`.

Checkout frontend dipisahkan menjadi komponen tahap dan hook pelanggan,
pengiriman, diskon, serta pembayaran. Referensi perilakunya berada di
[desain sistem](SYSTEM_DESIGN.md).

## Sesi pelanggan dan admin

- Pelanggan masuk melalui OTP email. Backend mengeluarkan custom token Firebase
  setelah verifikasi; frontend menukarnya menjadi sesi Firebase.
- Endpoint akun memerlukan ID token dengan email terverifikasi dan claim
  `customer: true`. Data akun dipilih berdasarkan UID dari token.
- Admin memakai email/password Firebase, claim `admin: true`, dan pemeriksaan
  email/MFA pada alur login. Saat sesi admin aktif, provider mengarahkan ke URL
  admin dan memasang `AdminWorkspace` sebagai tampilan utama.
- Pengalihan UI memisahkan pengalaman pengguna. Otorisasi data tetap dilakukan
  oleh backend dan Firestore rules.
- MFA API umum mengikuti `REQUIRE_ADMIN_MFA`; MFA rules mengikuti
  `adminConfig/security.requireMfa`. Pengelolaan akses admin selalu memerlukan
  MFA dan memeriksa ulang akun Firebase yang masih aktif.

Detail akun dan undangan ada di [desain sistem](SYSTEM_DESIGN.md#akun-dan-akses-admin).

## Development dan deployment

```mermaid
flowchart TD
    Dev[Browser development] --> Vite[Vite 127.0.0.1:5173]
    Vite -->|/api dan /uploads| Local[Express 127.0.0.1:3002]
    Build[npm run build:hosting] --> Public[backend/public]
    Prod[Browser deployment] --> Proxy[Cloudflare / hosting proxy]
    Proxy --> Server[Express Node.js App]
    Server --> Public
    Server --> Routes[API dan metadata crawler]
```

- `npm run dev:full` menjalankan Vite dan backend watch. PM2 adalah alternatif
  proses backend lokal; keduanya tidak dijalankan bersamaan pada port yang sama.
- `npm run build` menghasilkan `frontend/dist`. `npm run build:hosting` juga
  menyalinnya ke `backend/public`.
- Express dapat melayani SPA dan API dari satu origin. Template HTML dibaca saat
  startup; deployment perlu memuat ulang proses sesuai runbook.
- Metadata crawler dan sitemap ditangani [`seo.js`](../backend/src/routes/seo.js).
  Render aplikasi pengguna tetap dilakukan oleh React di browser. Lihat
  [SEO](frontend/SEO.md).
- Detail lingkungan ada di [setup lokal](infrastructure/LOCAL_SETUP.md) dan
  [deployment Rumahweb](infrastructure/RUMAHWEB_DEPLOY.md).

## Data, cache, dan pekerjaan berkala

Firestore menyimpan data bisnis. Redis membantu rate limit bersama antarproses,
bukan pengganti database pesanan. Tanpa Redis, fallback limiter lokal tidak
memberikan batas bersama yang sama pada banyak worker.

Cache konten publik, feature flags, dan pengetahuan GESA berada di proses
masing-masing. Feature flags backend di-cache 30 detik. Frontend juga memakai
cache sesi untuk konten; harga dan stok tetap dihitung ulang saat checkout.

Ekspirasi pesanan, pengingat, dan peringatan stok dijadwalkan dari proses Node.
Pemilihan worker utama ada di `server.js`; implementasi ini belum menggunakan
antrean pekerjaan terpisah. Kegagalan email atau layanan luar perlu ditelusuri
melalui log dan health dependency, bukan hanya health proses.

## Keputusan dan batas implementasi

| Pilihan saat ini                                 | Dampak yang perlu dipertahankan                                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Satu repo dan dua workspace                      | Perubahan kontrak frontend/backend dapat direview bersama; instal dependency dari root                                              |
| SPA dan metadata crawler terpisah                | Rute baru perlu diperbarui di router, metadata, dan sitemap                                                                         |
| API serta akses Firestore admin langsung         | Perubahan hak akses harus memeriksa kedua jalur                                                                                     |
| Transaksi Firestore dan idempotency checkout     | Harga, stok, klaim kupon, dan reward tidak boleh bergantung pada state browser                                                      |
| Efek samping layanan luar setelah perubahan data | Email, gateway, dan database tidak berada dalam satu transaksi atomik; periksa status dan kompensasi sebelum mengulang mutasi       |
| CSS per fitur dengan sebagian gaya global/inline | [Panduan desain](frontend/DESIGN_SYSTEM.md) menjadi acuan konsistensi; belum ada library komponen/token tunggal untuk seluruh layar |
