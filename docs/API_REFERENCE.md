# Referensi API, data, dan keamanan

Kontrak endpoint, contoh payload sintetis, model data Firestore, dan aturan
akses. Detail mengikuti implementasi yang ditautkan; dokumen ini tidak
menyatakan integrasi production sudah diuji. Alur bisnis dijelaskan pada
[desain sistem](SYSTEM_DESIGN.md), sedangkan environment ada pada
[panduan konfigurasi](CONFIGURATION.md).

Kembali ke [panduan project](PROJECT_GUIDE.md) atau [indeks dokumentasi](README.md).

## Daftar isi

- [Model data Firestore](#model-data-firestore)
  - [Prinsip perubahan schema](#prinsip-perubahan-schema)
- [Referensi API](#referensi-api)
  - [Publik dan pelanggan](#publik-dan-pelanggan)
  - [Admin](#admin)
  - [Webhook](#webhook)
  - [Format error](#format-error)
  - [Kontrak akun dan akses admin](#kontrak-akun-dan-akses-admin)
  - [Notifikasi dan respons tanpa body](#notifikasi-dan-respons-tanpa-body)
  - [Contoh checkout](#contoh-checkout)
  - [Contoh komplain dan retur](#contoh-komplain-dan-retur)
- [Keamanan](#keamanan)
  - [Checklist keamanan production](#checklist-keamanan-production)

## Model data Firestore

Koleksi utama yang ditemukan:

| Koleksi                | Isi                                                           |
| ---------------------- | ------------------------------------------------------------- |
| products               | Produk, stok, harga, konten bilingual, kepatuhan, dan urutan  |
| coupons                | Kupon                                                         |
| couponClaims           | Pemakaian kupon single-use                                    |
| orders                 | Order, pelanggan, pembayaran, pengiriman, status, dan histori |
| checkoutRequests       | Idempotency checkout                                          |
| customerProfiles       | Profil, alamat, poin, referral                                |
| customerOtpChallenges  | Challenge OTP sementara                                       |
| referralCodes          | Pemetaan kode referral                                        |
| rewardTransactions     | Ledger poin/reward                                            |
| returnRequests         | Komplain, bukti, keputusan, shipment, dan histori             |
| customerRiskProfiles   | Catatan risiko internal retur                                 |
| testimoni              | Ulasan pelanggan dan moderasi                                 |
| blogs                  | Artikel ID/EN                                                 |
| flashSales             | Jadwal dan produk flash sale                                  |
| notifications          | Inbox notifikasi                                              |
| push_subscriptions     | Subscription Web Push                                         |
| stock_notifications    | Permintaan notifikasi stok                                    |
| settings               | Shipping dan feature flags                                    |
| gesa_knowledge         | Pengetahuan dinamis GESA                                      |
| _analytics             | Agregasi harian eksperimen/funnel                             |
| abuse_logs             | Catatan rate limit/abuse                                      |
| admins dan adminConfig | Registry undangan admin dan konfigurasi keamanan              |
| _meta                  | Metadata proses terjadwal/operasional                         |

### Prinsip perubahan schema

Identitas Firebase Auth disimpan oleh layanan Authentication; `customerProfiles`
menyimpan data bisnis dengan document ID UID. `orders.customerUid` menghubungkan
order akun dan `referralCodes` memetakan kode ke UID. `rewardTransactions`
mencatat perubahan saldo per order/jenis/UID. `returnRequests` memakai ID order
sebagai identitas pengajuan pada alur yang ada.

Firestore tidak menegakkan foreign key. Field uang umumnya angka rupiah dan
waktu pada handler memakai ISO string; beberapa pembaca juga menerima bentuk
timestamp lama. Periksa serializer masing-masing sebelum migrasi. Tabel di atas
adalah inventaris, bukan schema lengkap atau aturan retensi data pelanggan.

- Tambahkan normalisasi dan validasi backend.
- Perbarui Firestore rules.
- Tambahkan index bila query baru membutuhkannya.
- Tambahkan test.
- Dokumentasikan field baru.
- Uji dengan data lama yang mungkin belum mempunyai field tersebut.

## Referensi API

Daftar berikut mengikuti method/path API yang terdaftar di routes dan server.
Ini referensi endpoint, bukan spesifikasi OpenAPI lengkap.

### Publik dan pelanggan

| Method | Endpoint                                  | Fungsi                                            |
| ------ | ----------------------------------------- | ------------------------------------------------- |
| GET    | /api/products                             | Produk publik                                     |
| GET    | /api/testimoni                            | Ulasan publik                                     |
| GET    | /api/promotions                           | Promo publik                                      |
| GET    | /api/blogs                                | Artikel publik                                    |
| GET    | /api/feature-flags                        | Feature flags                                     |
| GET    | /api/flash-sales/current                  | Flash sale aktif                                  |
| POST   | /api/coupons/validate                     | Validasi kupon                                    |
| POST   | /api/validate-stock                       | Validasi stok                                     |
| POST   | /api/create-transaction                   | Membuat order dan pembayaran                      |
| POST   | /api/orders/lookup                        | Lacak order                                       |
| POST   | /api/orders/:orderId/cancel               | Pembatalan order                                  |
| POST   | /api/orders/:orderId/payment-expire-check | Sinkronisasi kedaluwarsa                          |
| GET    | /api/shipping/areas                       | Cari area                                         |
| POST   | /api/shipping/rates                       | Tarif pengiriman                                  |
| GET    | /api/shipping/track                       | Tracking                                          |
| POST   | /api/customer-auth/request-otp            | Minta OTP                                         |
| POST   | /api/customer-auth/verify-otp             | Verifikasi OTP                                    |
| GET    | /api/customer/account                     | Akun pelanggan terautentikasi                     |
| PATCH  | /api/customer/account/addresses           | Simpan alamat                                     |
| GET    | /api/customer/notifications               | Notifikasi akun                                   |
| POST   | /api/notify-stock                         | Permintaan stok                                   |
| POST   | /api/testimoni                            | Kirim ulasan                                      |
| POST   | /api/testimoni/photo                      | Upload foto ulasan                                |
| POST   | /api/testimoni/:id/helpful                | Tandai membantu                                   |
| POST   | /api/chat                                 | GESA                                              |
| POST   | /api/push/subscribe                       | Subscription push                                 |
| GET    | /api/push/vapid-key                       | Public VAPID key                                  |
| GET    | /api/health                               | Health proses publik                              |
| GET    | /api/_version                             | Identitas backend yang sedang melayani request    |
| GET    | /api/notifications                        | Notifikasi publik; order disaring sesuai akses    |
| POST   | /api/notifications/orders                 | Notifikasi order tamu dengan bukti akses          |
| POST   | /api/analytics/hero-impression            | Catat impression varian hero                      |
| POST   | /api/health/client-error                  | Terima laporan error frontend; respons tanpa body |
| POST   | /api/returns                              | Ajukan komplain/retur dengan bukti                |
| POST   | /api/returns/:orderId/response            | Jawaban dan bukti tambahan pelanggan              |
| POST   | /api/returns/:orderId/shipment            | Catat pengiriman retur                            |

Endpoint retur tetap memeriksa kepemilikan order dan kelayakan pengajuan.
Endpoint di tabel publik tidak berarti data order dapat diakses tanpa bukti.

### Admin

Semua endpoint admin memerlukan Firebase bearer token dan custom claim admin.
MFA endpoint umum mengikuti konfigurasi backend; endpoint Akses Admin selalu
memerlukan MFA serta pemeriksaan akun aktif.

| Method | Endpoint                       | Fungsi                                      |
| ------ | ------------------------------ | ------------------------------------------- |
| GET    | /api/orders                    | Daftar order                                |
| PATCH  | /api/orders/:orderId           | Perbarui order                              |
| GET    | /api/orders/:orderId/invoice   | Invoice PDF                                 |
| PATCH  | /api/products/:productId       | Perbarui stok/data tertentu                 |
| GET    | /api/stock-notifications       | Permintaan stok                             |
| POST   | /api/upload                    | Upload gambar                               |
| GET    | /api/admin/returns             | Daftar retur                                |
| PATCH  | /api/admin/returns/:orderId    | Workflow retur                              |
| GET    | /api/shipping/settings         | Pengaturan shipping                         |
| PATCH  | /api/shipping/settings         | Ganti origin                                |
| GET    | /api/admin/flash-sales         | Daftar flash sale                           |
| POST   | /api/admin/flash-sales         | Buat flash sale                             |
| PATCH  | /api/admin/flash-sales/:saleId | Edit/hentikan                               |
| POST   | /api/push/broadcast            | Broadcast                                   |
| DELETE | /api/notifications             | Hapus notifikasi                            |
| GET    | /api/admin/analytics/funnel    | Analitik funnel                             |
| PATCH  | /api/admin/feature-flags       | Feature flags                               |
| GET    | /api/admin/health              | Health seluruh dependency                   |
| GET    | /api/admin/access              | Daftar akses admin aktif                    |
| POST   | /api/admin/access              | Undang dan beri akses admin                 |
| POST   | /api/admin/seed                | Isi data produk/kupon bawaan sesuai handler |

### Webhook

| Method | Endpoint                   | Perlindungan                                           |
| ------ | -------------------------- | ------------------------------------------------------ |
| POST   | /api/midtrans-notification | Signature, amount match, rate limit, status transition |
| POST   | /api/biteship-webhook      | Secret token, payload validation, rate limit           |

### Format error

Client tidak boleh bergantung pada teks error sebagai identifier stabil. Jika
menambah API baru, gunakan status HTTP tepat dan pertimbangkan error code yang
stabil.

### Kontrak akun dan akses admin

Payload JSON memakai `Content-Type: application/json`. Data di bawah adalah
bentuk ringkas; optional field serta validasi akhir mengikuti route terkait.

| Endpoint                                | Input                                    | Respons berhasil dan efek                                                                                          |
| --------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `POST /api/customer-auth/request-otp`   | `{ email, referralCode? }`               | `200 { challengeId, expiresAt, message }`; menyimpan challenge dan mengirim email                                  |
| `POST /api/customer-auth/verify-otp`    | `{ email, challengeId, code }`           | `200 { customToken, referralApplied, referralStatus, customer }`; memakai challenge, memastikan akun/profil        |
| `GET /api/customer/account`             | Bearer ID token pelanggan                | `200 { customer, rules, orders, rewardTransactions }`; order dibatasi 50, riwayat reward hasil respons dibatasi 50 |
| `PATCH /api/customer/account/addresses` | Bearer pelanggan, `{ addresses: [...] }` | `200 { addresses }`; mengganti daftar alamat, maksimal lima setelah normalisasi                                    |
| `GET /api/admin/access`                 | Bearer admin dengan MFA                  | `200 { admins }`; registry aktif diperiksa terhadap akun Firebase                                                  |
| `POST /api/admin/access`                | Bearer admin dengan MFA, `{ email }`     | `201 { admin, message }`; email setup, registry, dan custom claim                                                  |

Kesalahan umum: `400` payload tidak valid, `401` sesi pelanggan tidak valid,
`403` akses admin ditolak, `409` konflik fitur/akun, `429` rate limit, dan
`503` layanan belum tersedia. Endpoint OTP juga memakai `401` untuk kode yang
salah atau kedaluwarsa. Body error umumnya `{ error }`, sebagian menyertakan
`code`. Jangan menganggap semua endpoint sudah mempunyai error envelope seragam.

Proxy Vite mengembalikan JSON `502` dengan code `API_UPSTREAM_UNAVAILABLE` saat
koneksi backend gagal. Itu tidak membuktikan SMTP menolak email. Mutasi seperti
undangan atau checkout dapat sudah berjalan sebelum koneksi putus; periksa
status sebelum mengulang. Checkout memakai idempotency key, sedangkan undangan
tidak boleh diulang otomatis ke origin cadangan.

Implementasi: [`customerAuth.js`](../backend/src/routes/customerAuth.js),
[`customerAccount.js`](../backend/src/routes/customerAccount.js),
[`adminAccess.js`](../backend/src/routes/adminAccess.js), dan
[`apiProxy.js`](../frontend/config/apiProxy.js).

### Notifikasi dan respons tanpa body

- `GET /api/notifications` menyaring notifikasi pesanan untuk pengunjung biasa;
  token admin yang valid dapat membuka cakupan order lebih luas.
- `POST /api/notifications/orders` menerima
  `{ orders: [{ orderId, customerAccessToken }] }`, maksimal sepuluh bukti.
  Hanya notifikasi order dengan bukti valid yang ditambahkan ke hasil publik.
- `GET /api/customer/notifications` memakai Bearer pelanggan dan menghubungkan
  hasil dengan order milik UID pada sesi tersebut.
- `POST /api/analytics/hero-impression` menerima `{ variant: "A" | "B" }`.
  Respons normal `202 { ok: true }`; saat eksperimen dimatikan responsnya `204`.
- `POST /api/health/client-error` menerima
  `{ message, stack, context, url, timestamp }` dan mengembalikan `204` tanpa
  body. Client tidak boleh selalu memanggil parser JSON untuk respons `204`.

Gunakan endpoint health publik untuk memeriksa proses. Status `200` dari health
tidak membuktikan SMTP, gateway, atau database siap; pemeriksaan dependency
berada pada `GET /api/admin/health`.

### Contoh checkout

Contoh memakai data sintetis. Ganti ID produk/area dan token dengan hasil
environment sandbox. Request ini membuat order, reservasi stok/reward, serta
sesi Midtrans; jangan menjalankannya sebagai pemeriksaan health.

Ambil area dari `GET /api/shipping/areas?input=Semarang`, lalu minta quote:

```http
POST /api/shipping/rates
Content-Type: application/json

{
  "destinationAreaId": "area-contoh",
  "destinationAreaName": "Area tujuan contoh",
  "items": [{ "id": "produk-contoh", "qty": 1 }]
}
```

Respons `200` untuk kurir berbayar berbentuk `{ freeShipping: false, pricing }`.
Pilih `pricing[n].quoteToken`; untuk gratis ongkir ambil `quoteToken` pada root
respons. Quote berlaku 15 menit dan mengikat tujuan serta isi keranjang.
Minta quote baru jika barang/jumlah atau tujuan berubah.

```http
POST /api/create-transaction
Content-Type: application/json
Authorization: Bearer <firebase-customer-id-token>

{
  "idempotencyKey": "checkout_example_0123456789abcdef01234567",
  "locale": "id",
  "customerName": "Pelanggan Uji",
  "customerEmail": "pelanggan@example.com",
  "customerPhone": "081234567890",
  "address": "Jalan Contoh Nomor 10, Area Tujuan",
  "items": [{ "id": "produk-contoh", "qty": 1 }],
  "destinationAreaId": "area-contoh",
  "shippingQuoteToken": "<signed-quote-dari-respons-rates>",
  "couponCode": "",
  "loyaltyPointsToRedeem": 0,
  "referralCreditToRedeem": 0
}
```

Bearer opsional untuk guest. Untuk pelanggan masuk, email harus sama dengan
email token. Backend menghitung ulang harga, stok, diskon, reward, dan ongkir;
client tidak menentukan total akhir.

Contoh respons `200`:

```json
{
  "token": "<midtrans-snap-token>",
  "redirect_url": "https://app.sandbox.midtrans.com/snap/v2/vtweb/<session>",
  "orderId": "MG-0123456789ABCDEF0123456789ABCDEF",
  "paymentExpiresAt": "2027-01-01T08:15:00.000Z",
  "paymentExpiryMinutes": 15,
  "cancelToken": "<order-cancel-token>",
  "customerAccessToken": "<order-access-token>"
}
```

Masa pembayaran mengikuti konfigurasi server; 15 menit adalah default.
Simpan bukti akses untuk order tersebut secara aman; jangan masukkan token ke
URL, log, atau analytics. Order belum dianggap dibayar hanya karena sesi dibuat.

`idempotencyKey` berisi 32–128 karakter huruf/angka, `_`, atau `-`; buat satu
key per percobaan checkout dan pertahankan saat memulihkan request yang sama.
Order pending dengan sesi yang sudah tersedia mengembalikan sesi yang sama dan
`idempotent: true`. Jangan membuat key baru hanya karena respons terputus.

| Status                                                 | Penanganan                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| `400`                                                  | Koreksi data atau quote yang tidak valid                      |
| `409`, `code: CHECKOUT_IN_PROGRESS`                    | Request dengan key itu masih diproses; cegah submit ganda     |
| `409`, `code: PRICE_CHANGED`                           | Tampilkan harga terbaru sebelum checkout ulang                |
| `409` konflik lainnya                                  | Baca konflik order/reward; jangan mengulang otomatis          |
| `429`                                                  | Tunggu rate limit sebelum mencoba kembali                     |
| `502` status pembayaran belum pasti / koneksi terputus | Periksa order atau hubungi CS sebelum membuat pembayaran baru |

Implementasi: [`checkout.js`](../backend/src/routes/checkout.js),
[`shipping.js`](../backend/src/routes/shipping.js), dan
[`customerSecurity.js`](../backend/src/utils/customerSecurity.js).

### Contoh komplain dan retur

`POST /api/returns` memakai `multipart/form-data`, satu pengajuan per order.
Order harus berstatus `delivered` dan masih dalam 72 jam sejak penerimaan.
Kepemilikan dibuktikan dengan Bearer pelanggan pemilik order atau
`X-Customer-Access-Token` milik order; nomor WhatsApp saja bukan bukti akses.

Contoh JavaScript berikut mengasumsikan `evidenceFile` adalah `File` yang dipilih
pengguna, dan `orderAccessToken` berasal dari order yang bersangkutan:

```js
const form = new FormData();
form.set("orderId", "MG-0123456789ABCDEF0123456789ABCDEF");
form.set("phone", "081234567890");
form.set("issueType", "damaged_or_leaking");
form.set("requestedResolution", "replacement");
form.set("policyAccepted", "true");
form.set("description", "Kemasan produk bocor saat paket pertama dibuka.");
form.set("selectedItems", JSON.stringify([{ id: "produk-contoh", qty: 1 }]));
form.append("evidence", evidenceFile);

const response = await fetch("/api/returns", {
  method: "POST",
  headers: { "X-Customer-Access-Token": orderAccessToken },
  body: form,
});
const result = await response.json();
if (!response.ok) throw new Error(result.error || "Pengajuan gagal.");
```

Jangan menetapkan `Content-Type` sendiri pada `FormData`; browser mengisi boundary.
Pengajuan menyimpan bukti, record komplain, serta notifikasi; gunakan order/file
sintetis untuk pengujian.

| Field                 | Aturan                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `issueType`           | `damaged_or_leaking`, `wrong_item`, `missing_quantity`, `expired_or_unfit`, atau `seller_error`      |
| `requestedResolution` | `replacement` atau `refund`                                                                          |
| `description`         | 20–1500 karakter                                                                                     |
| `selectedItems`       | JSON array `{ id, qty }`; produk ada dalam order, ID tidak berulang, jumlah tidak melebihi pembelian |
| `evidence`            | 1–3 file JPG/PNG/WebP, maksimal 2 MiB per file; MIME dan isi diperiksa                               |
| `policyAccepted`      | String `"true"`                                                                                      |

Contoh **potongan** respons `201` (field bukti, item, dan riwayat tidak ditampilkan):

```json
{
  "message": "Pengajuan komplain berhasil dikirim.",
  "returnRequest": {
    "id": "RTN-0123456789ABCDEF0123456789ABCDEF",
    "documentId": "MG-0123456789ABCDEF0123456789ABCDEF",
    "orderId": "MG-0123456789ABCDEF0123456789ABCDEF",
    "status": "submitted",
    "issueType": "damaged_or_leaking",
    "requestedResolution": "replacement"
  }
}
```

Validasi umumnya mengembalikan `400 { error, code }`; tanpa bukti memakai
`EVIDENCE_REQUIRED`. Order tanpa bukti kepemilikan valid memakai `404
ORDER_NOT_FOUND`. Konflik kelayakan memakai `409` dengan code seperti
`ALREADY_SUBMITTED`, `NOT_DELIVERED`, `DELIVERY_TIME_MISSING`, atau `WINDOW_EXPIRED`.
Jika fitur retur dimatikan, responsnya `503`. Upload dapat ditolak sebelum masuk
handler, sehingga jangan mengandalkan satu bentuk error untuk seluruh kegagalan.

Admin meninjau pengajuan. Saat status `waiting_customer`, pelanggan dapat
mengirim jawaban melalui `POST /api/returns/:orderId/response`; bila diminta
mengembalikan produk, kirim resi melalui `POST /api/returns/:orderId/shipment`.
Permintaan refund bukan bukti dana sudah dikembalikan; tunggu penyelesaian admin.

Implementasi: [`customerReturns.js`](../backend/src/routes/customerReturns.js),
dipasang melalui [`returns.js`](../backend/src/routes/returns.js), dan
[`returnRequests.js`](../backend/src/services/returnRequests.js).

## Keamanan

Kontrol yang ditemukan pada source:

- Helmet dan Content Security Policy.
- CORS berbasis FRONTEND_URL.
- Redirect HTTPS yang dapat dikontrol environment.
- Trust proxy eksplisit.
- Rate limiter terpisah untuk endpoint sensitif.
- Redis untuk konsistensi multi-instance.
- Firebase Admin lazy initialization.
- Firebase custom claim untuk admin.
- Email verified dan faktor kedua untuk mode MFA.
- OTP pelanggan dengan challenge dan secret backend.
- ID order acak non-sekuensial dan access token berbasis purpose.
- Idempotency checkout.
- Perhitungan harga, stok, promo, flash sale, poin, dan ongkir di backend.
- Signature dan amount verification webhook Midtrans.
- Secret webhook Biteship.
- Signed shipping quote.
- Validasi MIME dan magic bytes upload.
- Sanitasi teks dan pembatasan panjang input.
- Pembatasan URL upload Cloudinary.
- Firestore rules dengan deny fallback.
- Sentry tanpa mengekspos secret.

### Checklist keamanan production

- Gunakan HTTPS end-to-end.
- Pisahkan sandbox dan production.
- Gunakan Redis pada deployment multi-instance.
- Aktifkan MFA admin setelah enrollment diuji.
- Terapkan least privilege pada service account.
- Batasi CORS ke domain resmi.
- Jangan cache /api, webhook, login, atau panel admin.
- Uji restore backup.
- Audit dependency rutin.
- Hapus source map dari public setelah upload ke Sentry.
- Jangan commit artifact yang dapat berisi konfigurasi build.
- Tinjau log tanpa menyimpan OTP, token, alamat lengkap, atau secret.
