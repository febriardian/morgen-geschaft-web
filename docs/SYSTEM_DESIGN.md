# Desain sistem dan alur bisnis

Ditinjau terhadap source workspace pada 1 Januari 2027. Diagram menunjukkan
jalur utama; respons error dan aturan akhir mengikuti handler serta layanan
yang ditautkan. Dokumen ini tidak menyatakan integrasi production sudah diuji.

## Akun pelanggan

```mermaid
sequenceDiagram
    participant U as Pelanggan
    participant F as Frontend
    participant A as Express
    participant D as Firestore
    participant E as SMTP
    participant I as Firebase Auth
    U->>F: Email dan kode referral opsional
    F->>A: POST /api/customer-auth/request-otp
    A->>D: Simpan challenge OTP
    A->>E: Kirim kode
    A-->>F: challengeId dan expiresAt
    U->>F: Kode 6 digit
    F->>A: POST /api/customer-auth/verify-otp
    A->>D: Periksa lalu tandai challenge terpakai
    A->>I: Cari/buat user dan claim pelanggan
    A->>D: Pastikan profil dan relasi referral
    A-->>F: Custom token
    F->>I: Masuk menggunakan custom token
    F->>A: GET /api/customer/account dengan ID token
    A-->>F: Profil, pesanan, reward, aturan
```

OTP berlaku 10 menit, maksimal lima percobaan salah per challenge. Pengiriman
dan verifikasi memiliki rate limiter terpisah. UI memberi jeda kirim ulang
60 detik; jeda UI tidak menggantikan pembatasan backend.

Ringkasan akun menyediakan saldo dan pintasan Pesanan, Alamat, Reward, serta
Lanjut Belanja. Pesanan ditautkan melalui `customerUid` saat checkout masuk;
pesanan tamu tidak otomatis digabung hanya karena alamat emailnya sama.
Pelanggan dapat menyimpan maksimal lima alamat. Alamat pertama dipakai untuk
prefill checkout, lalu pengguna tetap dapat mengubah tujuan dan memilih area.

Sumber: [`customerAuth.js`](../backend/src/routes/customerAuth.js),
[`customerAccount.js`](../backend/src/routes/customerAccount.js),
[`useCheckoutCustomer.js`](../frontend/src/features/checkout/useCheckoutCustomer.js).

## Rencana belanja dari kuis

Lima jawaban menghasilkan profil dengan aturan kuis existing. Planner memakai
skor tersebut untuk memilih maksimal satu pembersih, serum, dan sunscreen dari
produk aktif dengan stok minimal satu serta harga rupiah bulat positif.
Kategori yang sudah dimiliki dikeluarkan dari daftar pembelian tambahan.

Budget membatasi jumlah harga katalog, bukan total keranjang yang sudah ada,
ongkir, atau nilai setelah kupon. Input kosong berarti tanpa batas dan `0`
tetap batas nol. Input invalid menutup rekomendasi sampai diperbaiki.

Pemilihan deterministik mengutamakan jumlah kategori yang dilengkapi, lalu
jumlah skor kuis, kemudian biaya terendah. Produk yang lebih mahal dengan skor
sama/lebih rendah disisihkan sebelum kombinasi dibandingkan. Penghitungan ini
menggunakan aturan lokal; tidak memanggil Gemini dan bukan model diagnosis.

Perubahan budget, kategori, harga, atau stok menghitung ulang rencana. Status
per kategori membedakan produk yang dimiliki, dipilih, di luar budget, dan
belum ada pilihan yang relevan/tersedia. Skor tidak ditampilkan sebagai
persentase kecocokan. Checkout tetap memvalidasi harga dan stok di server.

Jawaban dan preferensi tersimpan di localStorage hanya dengan persetujuan.
Format lama tanpa preferensi tetap dibaca sebagai tanpa batas budget. Detail
produk menerima sesi kuis melalui navigation state agar kembali ke rencana
yang sama tanpa harus menyimpan permanen. Harga dan produk pilihan tidak
disimpan sebagai sumber kebenaran.

Sumber: [`skinRoutinePlanner.js`](../frontend/src/features/skinQuiz/skinRoutinePlanner.js),
[`skinQuizEngine.js`](../frontend/src/features/skinQuiz/skinQuizEngine.js), dan
[`SkinQuizPage.jsx`](../frontend/src/features/skinQuiz/SkinQuizPage.jsx).

## Checkout dan pembayaran

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as Express
    participant D as Firestore
    participant B as Biteship
    participant M as Midtrans
    F->>A: Cari area dan minta tarif
    A->>D: Baca produk dan origin pengiriman
    A->>B: Minta tarif bila diperlukan
    A-->>F: Pilihan layanan dan quote bertanda tangan
    F->>A: Buat transaksi dengan idempotencyKey
    A->>D: Klaim request, validasi harga/stok/promo, reservasi
    A->>M: Buat sesi pembayaran
    A->>D: Simpan sesi pada order
    A-->>F: Snap token, orderId, akses order
    F->>M: Pelanggan membayar melalui Snap
    M->>A: Webhook pembayaran
    A->>D: Perbarui status setelah validasi
    A->>D: Proses benefit reward secara idempoten
    A-->>F: Status melalui lookup/sinkronisasi
```

Backend menghitung harga, flash sale, kupon, penukaran reward, dan ongkir dari
data yang diverifikasi. Quote pengiriman terikat tujuan dan item, dengan masa
berlaku 15 menit. Total yang dikirim browser tidak dijadikan nominal pembayaran.

`checkoutRequests` mengikat idempotency key ke order. Retry pada request yang
sama dapat mengembalikan sesi pending yang sudah dibuat; client tidak boleh
membuat key baru hanya karena respons pertama terputus. `CHECKOUT_IN_PROGRESS`
menandakan pembuatan belum selesai.

Jika pembuatan pembayaran gagal, backend mencoba memastikan pembatalan gateway
sebelum melepas reservasi. Status gateway yang belum pasti ditandai
`paymentSessionStatus: uncertain`; stok tidak dilepas secara spekulatif.
Callback sukses Snap di browser tidak menggantikan konfirmasi backend.

Checkout website saat ini memakai Midtrans. COD belum tersedia pada alur ini.

Sumber: [`checkout.js`](../backend/src/routes/checkout.js),
[`orders.js`](../backend/src/services/orders.js),
[`checkoutTransaction.js`](../frontend/src/features/checkout/checkoutTransaction.js),
[`useCheckoutPayment.js`](../frontend/src/features/checkout/useCheckoutPayment.js).

## Status pesanan dan pengiriman

| Kelompok        | Status yang dipakai                                 | Pemicu utama                                                       |
| --------------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| Pembayaran      | `pending`, `paid`, `expired`, `failed`, `cancelled` | Checkout, webhook, sinkronisasi gateway, pembatalan yang diizinkan |
| Pemenuhan       | `processing`, `shipped`, `delivered`                | Operasi admin dan pembaruan pengiriman                             |
| Sesi pembayaran | `paymentSessionStatus`                              | Detail kesiapan/kegagalan sesi, terpisah dari label status utama   |

Webhook Midtrans memeriksa autentisitas dan nominal sebelum perubahan status.
Transisi dari `expired`, `cancelled`, atau `failed` menjadi `paid` ditolak pada
handler pembayaran. Webhook Biteship memeriksa token dan keterkaitan shipment
sebelum memperbarui order. Daftar status bukan izin untuk mengubah status
secara bebas; periksa transisi di implementasi terkait.

Pelanggan melihat order dengan sesi akun pemilik atau token akses order.
Mengetahui ID order saja tidak memberikan akses. Pembatalan juga memerlukan
bukti akses dan status yang masih mengizinkan.

Sumber: [`orders.js`](../backend/src/routes/orders.js),
[`biteshipWebhook.js`](../backend/src/services/biteshipWebhook.js).

## Poin dan referral

| Aturan            | Nilai pada `LOYALTY_RULES`                                              |
| ----------------- | ----------------------------------------------------------------------- |
| Perolehan         | 1 poin setiap Rp10.000 belanja produk bersih                            |
| Nilai poin        | Rp100                                                                   |
| Minimal penukaran | 10 poin                                                                 |
| Batas diskon poin | 20% subtotal produk                                                     |
| Bonus referral    | Rp10.000 untuk pengundang dan teman                                     |
| Syarat bonus      | Pesanan berbayar pertama teman, belanja produk bersih minimal Rp100.000 |

Relasi referral dibuat sekali saat profil baru dibuat. Profil yang sudah ada
dan referral sendiri tidak menjadi relasi undangan baru. Pesanan berbayar pertama yang tidak
memenuhi batas referral tidak ditunda menjadi bonus pada pesanan berikutnya.

Poin dan saldo yang dipakai dicatat sebagai reservasi serta ledger. Setelah
pembayaran berhasil, proses benefit memperbarui saldo dan transaksi reward.
`loyaltyProcessed` serta ID ledger yang konsisten mencegah pemberian ulang pada
jalur pemrosesan yang sama. Pembatalan/kegagalan memakai mekanisme pelepasan
reservasi. Ongkir tidak menghasilkan poin dan tidak dibayar dengan poin.

Sumber aturan: [`loyalty.js`](../backend/src/services/loyalty.js). Feature flags
dapat menonaktifkan penukaran loyalty atau referral; perubahan flags bukan
penghapusan saldo atau data ledger.

## Akun dan akses admin

1. Admin masuk dengan Firebase email/password dan menyelesaikan verifikasi
   email serta Authenticator sesuai konfigurasi.
2. `AuthSessionProvider` mengarahkan sesi admin ke workspace admin.
3. Menu Akses Admin meminta daftar akun aktif atau mengirim undangan lewat API.
4. Pengirim undangan harus mempunyai claim admin, email terverifikasi, MFA,
   dan akun Firebase yang masih aktif. Pemeriksaan dilakukan ulang di server.
5. Backend mencari/membuat penerima, membuat tautan pengaturan password, lalu
   mengirim email. Setelah email berhasil, registry admin disimpan dan claim
   admin diberikan. Penerima menyelesaikan setup akun sebelum memakai panel.

Undangan memberikan seluruh akses admin yang tersedia saat ini. Belum ada
pembagian izin per menu atau peran owner/operator. Registry `admins` membantu
daftar akun; custom claim Firebase tetap menentukan otorisasi. Pencabutan
claim dan sesi dilakukan melalui prosedur admin yang terdokumentasi di
[konfigurasi akun admin](CONFIGURATION.md#firebase-dan-akun-admin).

Operasi undangan melibatkan email dan Firebase secara terpisah. Jika respons
terputus, client memuat ulang daftar untuk mengetahui hasil sebelum pengguna
mencoba lagi; POST tidak diulang otomatis ke origin lain.

Sumber: [`adminAccess.js`](../backend/src/services/adminAccess.js),
[`AdminAccessTab.jsx`](../frontend/src/features/admin/AdminAccessTab.jsx).

## Komplain, retur, dan layanan pendukung

Pengajuan retur terikat order dan bukti kepemilikan. Backend memeriksa
kelayakan, item/jumlah, persetujuan kebijakan, serta foto bukti sebelum menyimpan
`returnRequests`. Admin meninjau pengajuan dan mencatat langkah penyelesaian.
Pencatatan refund di aplikasi tidak berarti gateway otomatis mengembalikan dana.

GESA mengambil konteks katalog serta pengetahuan tersimpan; lihat
[GESA](integrations/GESA.md). Email dan invoice mengikuti [panduan email](integrations/EMAIL.md).
Kesehatan dependency, backup, deployment, dan rollback berada di
[runbook infrastruktur](infrastructure/SETUP.md).
