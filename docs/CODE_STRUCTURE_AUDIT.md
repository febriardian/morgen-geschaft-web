# Audit struktur kode — 30 Desember 2026

## Cakupan

Audit lokal terhadap struktur workspace npm, batas modul, panjang file, impor, konfigurasi lint/build, dan tes yang tersedia. Inventaris awal mencakup 196 file JS/JSX/MJS/CSS/PowerShell di `frontend/src`, `backend/src`, `backend/tests`, `scripts`, dan `infra/scripts`; 24 file melebihi 500 baris. Dependency, hasil build, aset biner, log, dan data runtime tidak dihitung.

Angka baris menggunakan jumlah hasil pemisahan teks pada newline, termasuk newline terakhir. Panjang file menjadi petunjuk untuk pemeriksaan, bukan batas wajib. Data terjemahan dan stylesheet panjang memiliki kebutuhan berbeda dari komponen dengan banyak state dan efek.

## Penilaian struktur

- `frontend/src/features`: pengelompokan fitur sudah jelas, misalnya katalog, checkout, orders, admin, blog, dan skinQuiz. Komponen bersama, hooks, services, dan utils juga sudah terpisah.
- `backend/src/routes`, `services`, `middleware`, `config`, dan `utils`: pemisahan dasar sudah tersedia. Route checkout dan retur masih memuat banyak orkestrasi bisnis, notifikasi, dan penanganan file.
- `frontend/public` dan `frontend/photos`: sumber aset. `frontend/dist` adalah hasil build; `backend/public` berisi salinan untuk hosting dan sudah diabaikan Git. Edit sumber frontend ketika memperbaiki UI.
- `infra` dan `scripts`: konfigurasi serta operasi lokal/deployment. `PROJECT_TREE.md` dan `.project-tree.json` dikelola oleh `npm run tree`.
- Root menggunakan npm workspaces. Instalasi dan pengujian dari root menjadi jalur utama; audit ini tidak mengubah dependency atau lockfile.

## Refactor yang diterapkan

| File awal                                             | Sebelum | Sesudah | Pemisahan                                                                                      |
| ----------------------------------------------------- | ------: | ------: | ---------------------------------------------------------------------------------------------- |
| `frontend/src/features/catalog/Catalog.jsx`           |   1.536 |     493 | Kartu, detail, ulasan, QR, pencarian, notifikasi stok, data produk, serta hook filter/paginasi |
| `frontend/src/i18n/locale.js`                         |   1.447 |      30 | Routing, lokalisasi record, penerjemahan UI, konten, dan dua kamus terjemahan                  |
| `frontend/src/features/orders/ReturnRequestPanel.jsx` |   1.364 |     836 | CSS menjadi `ReturnRequestPanel.css`                                                           |
| `frontend/src/features/admin/AdminReturnsTab.jsx`     |   1.171 |     793 | CSS menjadi `AdminReturnsTab.css`                                                              |
| `frontend/src/features/checkout/CheckoutModal.jsx`    |   1.151 |     134 | Hook pelanggan/ongkir/diskon/pembayaran, layanan transaksi, komponen per tahap, dan CSS        |

### Katalog

`Catalog.jsx` sekarang menangani susunan bagian katalog. Modul baru di folder yang sama:

- `ProductCard.jsx`, `ProductDetailPage.jsx`, dan `ProductReviews.jsx` menangani tampilan masing-masing.
- `SearchDropdown.jsx`, `ProductQRModal.jsx`, dan `BackInStockNotify.jsx` menangani interaksi terpisah.
- `productDetails.js` menyimpan data dan pemilihan detail produk, termasuk paket dan bahasa.
- `useCatalogProducts.js` mengelola pencarian, filter, urutan, paginasi, dan pilihan beranda.

Ekspor bernama lama dari `Catalog.jsx` tetap tersedia. Pemakai utama di `App.jsx`, `StoreHeader.jsx`, dan `AdminPanel.jsx` memakai impor langsung ke modul yang sesuai. Hook navigasi yang tidak dipakai pada katalog dihapus.

Empat tes baru memeriksa reset halaman saat pencarian berubah; kombinasi kategori/stok/harga/urutan tanpa memutasi produk; reset filter lokal dan filter dari parent; serta prioritas produk beranda dan hasil pencarian produk kosong.

### Bahasa

`locale.js` menjadi pintu ekspor publik dengan 26 ekspor yang sama. Implementasinya berada di `localeRouting.js`, `localeRecords.js`, `localeUiText.js`, dan `localeContent.js`. Kamus berada di `translations/ui.en.js` dan `translations/uiExtra.en.js`; urutan prioritas kamus tambahan tetap dipertahankan. Modul internal mengimpor kebutuhan langsung dari modul routing sehingga tidak bergantung kembali pada pintu ekspor publik.

### Retur

CSS statis dipindahkan ke stylesheet dan diimpor oleh komponen terkait. Tag `<style>` berulang di dalam cabang render dihapus. Selector dan deklarasi CSS dipertahankan, dengan normalisasi format oleh Prettier. Logika API, state pengajuan, keputusan admin, dan autentikasi tidak diubah.

### Checkout

`CheckoutModal.jsx` kini hanya menyusun modal, perpindahan tahap, total pembayaran, dan reset bersama. Empat hook menangani data pelanggan (`useCheckoutCustomer`), pencarian area serta penawaran ongkir (`useCheckoutShipping`), kupon/poin/referral (`useCheckoutDiscounts`), dan sesi Snap/polling/resume pembayaran (`useCheckoutPayment`). `checkoutTransaction.js` menangani pembuatan transaksi, idempotency key, dan penyimpanan alamat. Kontrak request backend dan ekspor bernama `CheckoutModal` dipertahankan.

Tampilan dipisahkan menjadi `CheckoutChannelStep`, `CheckoutShippingStep`, `CheckoutSummaryStep`, dan `CheckoutPaymentStatus`, dengan komponen pendukung untuk kupon/reward, field kontak, pilihan kurir, dan ringkasan sesi pembayaran. CSS modal berada di `CheckoutModal.css`; setiap tahap kini mempunyai judul dialog yang dapat dibaca teknologi bantu.

Respons pencarian area atau tarif dari tujuan lama diabaikan; debounce dibersihkan ketika modal ditutup atau unmount. Prefill akun tidak menimpa input yang sudah diketik saat permintaan masih berjalan dan respons akun lama dibuang. Callback/timer pembayaran dibersihkan saat reset/penutupan, dan respons status dari sesi yang sudah tidak aktif tidak mengubah tahap checkout.

Lima tes alur dasar ditambahkan dan dijalankan pada implementasi lama sebelum pemisahan. Cakupan akhir checkout menjadi 18 tes dalam tiga file: sembilan tes alur modal, enam tes request ongkir, dan tiga tes prefill pelanggan. Pengujian mencakup kupon, validasi form, stok berubah, reward dan feature flag, bukti ongkir gratis, idempotensi saat retry, resume Snap tanpa transaksi kedua, sesi kedaluwarsa, serta respons asinkron yang terlambat. API dan Snap dimock; tes tidak membuat transaksi nyata.

## Prioritas refactor lanjutan

| Prioritas  | File dan panjang saat audit                                                                                                          | Temuan dan arah pemisahan                                                                                                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tinggi     | `frontend/src/App.jsx` — 928 setelah perubahan impor                                                                                 | Orkestrasi data, state modal, navigasi, dan cabang halaman masih berkumpul. Pisahkan pemasangan modal dan tampilan berdasarkan route; pertahankan lazy loading dan pemulihan scroll.                                               |
| Tinggi     | `backend/src/routes/returns.js` — 890                                                                                                | Route pelanggan/admin, upload bukti, notifikasi, dan aturan akses berada di satu modul. Pisahkan layanan bukti/notifikasi dan handler pelanggan/admin. Pertahankan posisi middleware fitur, autentikasi admin, dan cleanup upload. |
| Tinggi     | `backend/src/routes/checkout.js` — 823                                                                                               | Pembuatan transaksi, kompensasi kegagalan, webhook pembayaran, dan validasi stok bercampur. Pisahkan handler webhook dan orkestrasi checkout, dengan pengujian integrasi untuk idempotensi, stok, dan cleanup.                     |
| Sedang     | `frontend/src/features/orders/ReturnRequestPanel.jsx` — 836; `frontend/src/features/admin/AdminReturnsTab.jsx` — 793                 | Setelah CSS keluar, komponen masih menggabungkan formulir, mutasi API, ringkasan, dan riwayat. Berikutnya pisahkan hook pengiriman/pemuatan data dan bagian ringkasan/riwayat yang memiliki props sederhana.                       |
| Sedang     | `frontend/src/features/home/HomeSections.jsx` — 880                                                                                  | FAQ, hero, promo, dan beberapa banner sudah memiliki fungsi terpisah tetapi masih satu file. Pecah per bagian dan pertahankan tes pemulihan hero.                                                                                  |
| Sedang     | `frontend/src/pages/StaticPages.jsx` — 858                                                                                           | Halaman privasi, syarat, dan instalasi layak menjadi file terpisah dengan ekspor kompatibel.                                                                                                                                       |
| Sedang     | `frontend/src/features/orders/TrackOrderSection.jsx` — 829                                                                           | Tinjau pemisahan pencarian pesanan, detail/status, pembayaran, dan retur berdasarkan state masing-masing.                                                                                                                          |
| Berikutnya | `scripts/cleanup-project-structure.mjs` — 712; `frontend/src/features/admin/AdminPanel.jsx` — 658; `backend/src/routes/seo.js` — 624 | Tinjau menurut tanggung jawab dan tingkat perubahan. Script cleanup perlu mempertahankan aturan validasi path dan operasi file.                                                                                                    |

File di atas tetap menjadi pekerjaan lanjutan; audit ini menyelesaikan pemisahan pada lima file utama di tabel refactor. Jumlah total file di atas 500 baris bukan ukuran keberhasilan: CSS dan komponen detail hasil ekstraksi juga dapat melewati angka tersebut setelah diformat.

## Temuan lint dan batas pengujian

Lint awal: **0 error, 18 warning**. Setelah refactor awal: **0 error, 17 warning**; setelah pemisahan checkout: **0 error, 15 warning**. Warning tersisa berasal dari kode yang sudah ada: dependency efek React pada blog, notifikasi dan pemulihan scroll; variabel/state tidak terpakai di `App.jsx`; fungsi tidak terpakai di route admin; serta impor tidak terpakai di halaman statis. Dependency efek perlu diperiksa berdasarkan perilaku, karena menambah semua dependency secara mekanis bisa memicu permintaan atau efek berulang.

Konfigurasi ESLint saat ini berfokus pada impor/variabel tidak terpakai dan hooks, dengan level warning. Hasil lint bukan bukti bahwa seluruh kesalahan runtime terdeteksi. Pemeriksaan tambahan dengan `no-undef` pada file JS/JSX yang diubah juga tidak menemukan error.

Pemeriksaan struktural terhadap salinan sebelum refactor memastikan 57 deklarasi yang dipindahkan tetap sama setelah normalisasi format, kedua blok CSS tetap sama setelah pemformatan, dan seluruh 26 ekspor bahasa dipertahankan. Hook katalog diperiksa melalui tes perilaku tersendiri.

Hasil pemeriksaan akhir:

- Tes backend pada audit awal: **176 lulus**, tanpa kegagalan. Backend tidak diubah pada refactor checkout ini.
- Tes frontend setelah refactor checkout: **91 lulus dalam 22 file**, termasuk 18 tes checkout dan empat tes katalog. Suite akhir dijalankan dengan `npm test -w frontend -- --maxWorkers=2`.
- `npm run build` setelah refactor checkout: **berhasil**, dengan upload Sentry dinonaktifkan selama verifikasi lokal. Vite masih melaporkan beberapa chunk di atas 500 kB; pemisahan modul sumber ini tidak ditujukan untuk mengubah strategi bundling.
- `npm run lint`: **0 error, 15 warning** yang dijelaskan di atas. Modul checkout juga diperiksa dengan `no-undef` dan bersih dari error maupun warning.
- Prettier: pemeriksaan ditargetkan pada modul hasil pemisahan dan laporan ini. File pemakai yang hanya berubah impor tidak diformat ulang seluruhnya.

Audit ini tidak mencakup uji browser end-to-end, pemeriksaan visual langsung, transaksi pembayaran nyata, atau deployment. Tes yang lulus memverifikasi cakupan yang sudah tersedia; tes UI dengan mock belum menggantikan uji end-to-end gateway pembayaran atau pengujian integrasi route backend.

## Salinan pemulihan

Saat audit awal, folder proyek belum memiliki metadata Git. Salinan file asli yang diubah tersedia di `storage/backups/refactor-2026-12-30/`, mengikuti path aslinya dengan tambahan ekstensi `.bak`. `changed-files.json` mencatat file yang dipisahkan/diubah; file baru tidak memiliki salinan sebelum perubahan. Folder backup ini sudah tercakup pola ignore `storage/backups/`.

Hasil build lokal berada di `frontend/dist`; perubahan sumber tidak disalin ke hosting atau dipublikasikan.

## Git lokal

Pada 30 Desember 2026, repository Git diinisialisasi pada branch `main` dengan commit awal sebagai baseline setelah refactor. Repository belum memiliki remote.

Aturan ignore mencakup environment lokal, kredensial service account/private key, dependency, hasil build, backup, upload/log runtime, arsip ZIP/APK, cache Firebase, serta laporan pengujian. Template `.env.example` tetap tersedia untuk setup.

Gunakan `git status` untuk melihat perubahan dan `git diff` untuk meninjau perubahan pada file yang sudah dilacak. Simpan perubahan berikutnya dengan memilih file melalui `git add <path>` lalu `git commit -m "Penjelasan perubahan"`.
