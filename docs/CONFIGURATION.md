# Konfigurasi environment dan layanan

Referensi prasyarat, environment, Firebase, akun admin, dan integrasi layanan.
Langkah instalasi ada di [workflow pengembangan](DEVELOPMENT.md#setup-dan-proses-lokal);
konfigurasi hosting aktif ada di [runbook Rumahweb](infrastructure/RUMAHWEB_DEPLOY.md#environment-production).
Nama konfigurasi tidak membuktikan layanan production sudah siap.

Kembali ke [panduan project](PROJECT_GUIDE.md) atau [indeks dokumentasi](README.md).

## Daftar isi

- [Prasyarat](#prasyarat)
- [Konfigurasi environment](#konfigurasi-environment)
  - [Frontend](#frontend)
  - [Backend inti](#backend-inti)
  - [Pembayaran dan pengiriman](#pembayaran-dan-pengiriman)
  - [AI, email, cache, dan media](#ai-email-cache-dan-media)
  - [Notifikasi dan observability](#notifikasi-dan-observability)
  - [Aturan secret](#aturan-secret)
- [Firebase dan akun admin](#firebase-dan-akun-admin)
  - [Firebase](#firebase)
  - [Membuat admin](#membuat-admin)
  - [MFA/TOTP admin](#mfatotp-admin)
  - [Firestore rules](#firestore-rules)
- [Integrasi layanan](#integrasi-layanan)
  - [Midtrans](#midtrans)
  - [Biteship](#biteship)
  - [GESA dan Gemini](#gesa-dan-gemini)
  - [SMTP](#smtp)
  - [Cloudinary](#cloudinary)
  - [Redis](#redis)
  - [Web Push](#web-push)
  - [Sentry dan analytics](#sentry-dan-analytics)

## Prasyarat

Minimum untuk development:

- Node.js 22 atau lebih baru.
- npm yang kompatibel dengan lockfile.
- Project Firebase dengan Authentication dan Firestore.
- Browser modern.

Untuk menjalankan seluruh integrasi:

- Akun Midtrans.
- Akun Biteship.
- Gemini API key.
- SMTP transaksional.
- Upstash Redis.
- Cloudinary.
- VAPID key.
- Sentry.

Layanan opsional boleh tidak dikonfigurasi ketika mengembangkan bagian yang
tidak bergantung padanya. Gunakan sandbox atau project terpisah untuk test.

## Konfigurasi environment

### Frontend

Variable `VITE_*` dapat masuk ke bundle browser. Jangan pernah menaruh server
key atau secret di sana. Konfigurasi build-only seperti `SENTRY_AUTH_TOKEN`
tetap rahasia dan tidak boleh menjadi bagian artifact publik.

| Variable                          | Kebutuhan   | Fungsi                                      |
| --------------------------------- | ----------- | ------------------------------------------- |
| VITE_API_BASE                     | Opsional    | Base URL API; kosong untuk domain yang sama |
| VITE_MIDTRANS_CLIENT_KEY          | Kondisional | Client key publik Midtrans                  |
| VITE_MIDTRANS_IS_PRODUCTION       | Kondisional | Memilih Snap production/sandbox             |
| VITE_FIREBASE_API_KEY             | Wajib       | Firebase client config                      |
| VITE_FIREBASE_AUTH_DOMAIN         | Wajib       | Firebase Auth domain                        |
| VITE_FIREBASE_PROJECT_ID          | Wajib       | Firebase project ID                         |
| VITE_FIREBASE_STORAGE_BUCKET      | Opsional    | Firebase storage bucket                     |
| VITE_FIREBASE_MESSAGING_SENDER_ID | Opsional    | Firebase messaging sender                   |
| VITE_FIREBASE_APP_ID              | Wajib       | Firebase app ID                             |
| VITE_REQUIRE_ADMIN_MFA            | Kondisional | Menampilkan dan mewajibkan alur MFA admin   |
| VITE_SENTRY_DSN                   | Opsional    | Sentry browser                              |
| VITE_SENTRY_TRACES_SAMPLE_RATE    | Opsional    | Sampling tracing                            |
| SENTRY_AUTH_TOKEN                 | Build-only  | Upload source map; jangan masuk artifact    |
| SENTRY_ORG                        | Build-only  | Organisasi Sentry                           |
| SENTRY_PROJECT                    | Build-only  | Project Sentry                              |
| VITE_GA_ID                        | Opsional    | Google Analytics                            |
| VITE_META_PIXEL_ID                | Opsional    | Meta Pixel                                  |

### Backend inti

| Variable                        | Kebutuhan            | Fungsi                                                                 |
| ------------------------------- | -------------------- | ---------------------------------------------------------------------- |
| NODE_ENV                        | Wajib production     | development atau production                                            |
| PORT                            | Wajib                | Port Express                                                           |
| FRONTEND_URL                    | Wajib                | Origin CORS dan link email                                             |
| PUBLIC_SITE_URL                 | Production           | Canonical, sitemap, dan link publik                                    |
| SERVE_FRONTEND                  | Wajib satu domain    | Melayani folder public                                                 |
| TRUST_PROXY                     | Wajib di balik proxy | Jumlah/lokasi proxy terpercaya                                         |
| ENFORCE_HTTPS                   | Wajib production     | Redirect HTTP ke HTTPS                                                 |
| FIREBASE_SERVICE_ACCOUNT_BASE64 | Wajib                | Firebase Admin SDK                                                     |
| CUSTOMER_AUTH_SECRET            | Wajib production     | OTP, referral, dan token order; minimal 64 karakter acak di production |
| SHIPPING_QUOTE_SECRET           | Wajib production     | Signature quote pengiriman                                             |

### Pembayaran dan pengiriman

| Variable                | Kebutuhan      | Fungsi                                   |
| ----------------------- | -------------- | ---------------------------------------- |
| MIDTRANS_SERVER_KEY     | Wajib checkout | Server key Midtrans                      |
| MIDTRANS_IS_PRODUCTION  | Wajib          | Sandbox atau production                  |
| MIDTRANS_WEBHOOK_IPS    | Opsional       | Allowlist IP/CIDR selain signature       |
| PAYMENT_EXPIRY_MINUTES  | Opsional       | Kedaluwarsa pembayaran, default 15 menit |
| BITESHIP_API_KEY        | Wajib ongkir   | API Biteship                             |
| BITESHIP_WEBHOOK_SECRET | Wajib webhook  | Autentikasi webhook Biteship             |

Startup backend saat ini memeriksa `MIDTRANS_SERVER_KEY`,
`FIREBASE_SERVICE_ACCOUNT_BASE64`, `GEMINI_API_KEY`, dan `BITESHIP_API_KEY`,
termasuk saat development. Label kebutuhan fitur pada tabel tidak berarti
server dapat dimulai tanpa keempat konfigurasi tersebut. Mode production juga
mewajibkan secret akun dan quote pengiriman; lihat
[`server.js`](../backend/src/server.js).

### AI, email, cache, dan media

| Variable                      | Kebutuhan        | Fungsi                               |
| ----------------------------- | ---------------- | ------------------------------------ |
| GEMINI_API_KEY                | Wajib GESA       | Gemini                               |
| SMTP_HOST                     | Wajib email      | Host SMTP                            |
| SMTP_PORT                     | Wajib email      | Port SMTP                            |
| SMTP_USER                     | Wajib email      | Username                             |
| SMTP_PASS                     | Wajib email      | Password/API key SMTP                |
| SMTP_FROM                     | Wajib email      | Identitas pengirim                   |
| ADMIN_NOTIFICATION_EMAIL      | Opsional         | Tujuan email admin                   |
| RATE_LIMIT_STORE              | Production       | redis atau memory                    |
| RATE_LIMIT_CLUSTER_INSTANCES  | Kondisional      | Pembagi fallback memory pada cluster |
| UPSTASH_REDIS_REST_URL        | Wajib mode redis | Endpoint Upstash                     |
| UPSTASH_REDIS_REST_TOKEN      | Wajib mode redis | Token Upstash                        |
| UPSTASH_REDIS_REST_TIMEOUT_MS | Opsional         | Timeout koneksi                      |
| REDIS_RETRY_COOLDOWN_MS       | Opsional         | Jeda retry                           |
| RATE_LIMIT_REDIS_PREFIX       | Opsional         | Prefix key                           |
| CLOUDINARY_CLOUD_NAME         | Opsional         | Cloudinary                           |
| CLOUDINARY_API_KEY            | Opsional         | Cloudinary                           |
| CLOUDINARY_API_SECRET         | Opsional         | Cloudinary secret                    |
| UPLOAD_DIR                    | Opsional         | Fallback upload lokal                |

Ketiga variable Cloudinary harus dianggap satu paket. Jika tidak lengkap,
backend memakai fallback lokal.

### Notifikasi dan observability

| Variable                        | Kebutuhan  | Fungsi                                |
| ------------------------------- | ---------- | ------------------------------------- |
| VAPID_PUBLIC_KEY                | Opsional   | Web Push                              |
| VAPID_PRIVATE_KEY               | Opsional   | Web Push secret                       |
| SENTRY_DSN                      | Opsional   | Sentry backend                        |
| SENTRY_ENVIRONMENT              | Opsional   | Nama environment                      |
| SENTRY_RELEASE                  | Opsional   | Versi release                         |
| SENTRY_TRACES_SAMPLE_RATE       | Opsional   | Sampling tracing                      |
| STORE_WHATSAPP                  | Opsional   | Kontak customer service               |
| FONNTE_TOKEN                    | Opsional   | Notifikasi WhatsApp admin             |
| ADMIN_WHATSAPP                  | Opsional   | Nomor admin                           |
| INVOICE_LOGO_PATH               | Opsional   | Logo invoice lokal                    |
| INVOICE_LOGO_URL                | Opsional   | Logo invoice URL                      |
| FIRESTORE_BACKUP_RETENTION_DAYS | Opsional   | Retensi backup JSON                   |
| ABANDONED_CART_REMINDER_MINUTES | Opsional   | Jeda pengingat keranjang              |
| REQUIRE_ADMIN_MFA               | Production | Menolak sesi admin tanpa faktor kedua |

### Aturan secret

- Commit hanya file .env.example.
- Jangan menaruh service-account JSON di repository.
- Jangan menyalin secret backend ke variable VITE_*.
- Jangan menaruh token dalam screenshot, issue, log, atau ZIP rilis.
- Rotasi secret yang pernah terpublikasi.
- Pisahkan key sandbox dan production.

## Firebase dan akun admin

### Firebase

1. Buat project Firebase.
2. Aktifkan Firestore.
3. Aktifkan Firebase Authentication.
4. Buat Web App dan salin client config ke frontend/.env.local.
5. Buat service account dan simpan sebagai base64 pada backend environment.
6. Deploy rules dan indexes:

       npm run firebase:login
       npm run firebase:status
       npm run firebase:deploy

7. Tunggu index berstatus Enabled sebelum menguji query.

### Membuat admin

Buat user email/password melalui Firebase Authentication, verifikasi emailnya,
lalu berikan custom claim admin:

    npm run admin:grant -- admin@example.com

Mencabut akses:

    npm run admin:revoke -- admin@example.com

Perubahan custom claim biasanya memerlukan login ulang atau refresh token.

### MFA/TOTP admin

Periksa kesiapan:

    npm run admin:mfa -- doctor admin@example.com

Aktifkan REQUIRE_ADMIN_MFA hanya setelah:

1. Identity Platform/TOTP sudah aktif.
2. Admin berhasil enrollment.
3. Login dengan faktor kedua berhasil.
4. Doctor menyatakan akun siap.

Jangan mengaktifkan kewajiban MFA sebelum minimal satu admin dapat login dengan
faktor kedua.

### Firestore rules

Rules menerapkan pola berikut:

- data publik hanya dapat dibaca pada koleksi yang memang dibutuhkan storefront;
- perubahan produk, promo, artikel, order, dan pengaturan dibatasi untuk admin;
- data akun pelanggan dan token sensitif ditangani backend;
- fallback deny digunakan untuk path yang tidak didefinisikan.

Deploy rules dari source, jangan mengedit production tanpa menyimpan perubahan
kembali ke repository.

## Integrasi layanan

### Midtrans

- Frontend memakai client key publik.
- Backend memakai server key rahasia.
- Backend menghitung ulang total.
- Webhook memverifikasi SHA-512 signature.
- Nominal webhook harus cocok dengan nominal order.
- Order terminal tidak boleh “hidup kembali” karena webhook terlambat.

Callback:

    POST /api/midtrans-notification

Jangan menerapkan cache atau browser challenge pada endpoint ini.

### Biteship

Dipakai untuk pencarian area, tarif, tracking, dan status pengiriman.

Webhook:

    POST /api/biteship-webhook

Gunakan BITESHIP_WEBHOOK_SECRET yang panjang dan unik. Quote ongkir juga
ditandatangani agar tujuan atau isi keranjang tidak dapat diubah setelah quote.

### GESA dan Gemini

Panduan pembaruan pengetahuan tersedia pada [GESA](integrations/GESA.md).

Prompt GESA dibangun dari:

1. produk dan kupon aktif di Firestore;
2. pengetahuan statis pada backend/src/services/gesaKnowledge.js;
3. dokumen aktif pada koleksi gesa_knowledge.

Schema pengetahuan dinamis:

| Field      | Wajib | Fungsi               |
| ---------- | ----- | -------------------- |
| question   | Ya    | Pertanyaan Indonesia |
| answer     | Ya    | Jawaban Indonesia    |
| questionEn | Tidak | Pertanyaan English   |
| answerEn   | Tidak | Jawaban English      |
| active     | Tidak | Default aktif        |
| order      | Tidak | Urutan               |

Prompt di-cache sekitar lima menit. Restart backend atau tunggu cache berakhir
setelah perubahan. Jawaban sebaiknya singkat, tidak membuat klaim medis, dan
mengeskalasi refund/komplain sensitif ke customer service.

### SMTP

Detail environment, DNS, dan pemeriksaan pengiriman tersedia pada
[panduan email](integrations/EMAIL.md).

SMTP dipakai untuk OTP, invoice, notifikasi order, permintaan stok, dan pengingat
keranjang.

Konfigurasi email production:

- gunakan provider email transaksional;
- gunakan alamat pengirim pada domain sendiri;
- pasang SPF, DKIM, dan DMARC;
- gunakan satu record SPF yang valid;
- jangan proxy record mail/MX melalui CDN.

### Cloudinary

Upload admin dan foto ulasan mencoba Cloudinary lebih dahulu. Jika koneksi tidak
tersedia, backend dapat memakai storage lokal. Validasi membatasi tipe gambar,
magic bytes, lokasi upload, dan URL yang diizinkan.

### Redis

Production sebaiknya memakai RATE_LIMIT_STORE=redis agar rate limit konsisten
antar instance. Mode memory sesuai untuk development satu proses, tetapi tidak
ideal untuk cluster.

### Web Push

Generate VAPID key:

    npx web-push generate-vapid-keys

Simpan private key hanya di backend. Browser tetap meminta izin pengguna.

### Sentry dan analytics

- Sentry frontend menerima error browser.
- Sentry backend menerima error server dan tracing.
- Source map dapat diunggah saat build memakai token build-only.
- Google Analytics dan Meta Pixel hanya diaktifkan setelah consent sesuai
  implementasi privacy notice.
