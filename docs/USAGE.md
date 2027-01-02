# Panduan penggunaan pelanggan dan admin

Cara menggunakan toko, panel admin, dan distribusi aplikasi Android. Aturan
akhir mengikuti backend dan konfigurasi fitur yang aktif. Untuk menyiapkan
akun admin, lihat [konfigurasi Firebase](CONFIGURATION.md#firebase-dan-akun-admin).

Kembali ke [panduan project](PROJECT_GUIDE.md) atau [indeks dokumentasi](README.md).

## Daftar isi

- [Panduan penggunaan pelanggan](#panduan-penggunaan-pelanggan)
  - [Belanja](#belanja)
  - [Akun pelanggan](#akun-pelanggan)
  - [Lacak pesanan](#lacak-pesanan)
  - [Komplain dan retur](#komplain-dan-retur)
  - [Loyalty dan referral](#loyalty-dan-referral)
  - [Ulasan dan notifikasi stok](#ulasan-dan-notifikasi-stok)
  - [Kuis tipe kulit](#kuis-tipe-kulit)
- [Panduan penggunaan admin](#panduan-penggunaan-admin)
  - [Masuk](#masuk)
  - [Dashboard](#dashboard)
  - [Produk](#produk)
  - [Pesanan](#pesanan)
  - [Komplain dan retur](#komplain-dan-retur-1)
  - [Pengiriman](#pengiriman)
  - [Promo dan flash sale](#promo-dan-flash-sale)
  - [Artikel](#artikel)
  - [Ulasan, notifikasi, dan stok](#ulasan-notifikasi-dan-stok)
  - [Pengaturan](#pengaturan)
  - [Akses admin](#akses-admin)
- [Distribusi APK](#distribusi-apk)

## Panduan penggunaan pelanggan

### Belanja

1. Buka katalog.
2. Pilih kategori atau produk.
3. Periksa deskripsi, stok, harga, bahan aktif, dan informasi kepatuhan.
4. Tambahkan produk ke keranjang.
5. Atur jumlah produk.
6. Pilih Checkout.
7. Masukkan kupon atau poin bila tersedia.
8. Masukkan data penerima dan alamat.
9. Cari kecamatan/kota dan pilih layanan kurir.
10. Periksa ringkasan.
11. Lanjutkan ke pembayaran Midtrans.

Harga, stok, kupon, flash sale, reward, dan ongkir divalidasi lagi oleh backend.
Nilai di browser bukan sumber kebenaran pembayaran.

### Akun pelanggan

1. Buka menu akun.
2. Masukkan email.
3. Minta OTP.
4. Masukkan kode yang dikirim ke email.
5. Gunakan Ringkasan, Pesanan, Alamat, atau Reward.

Akun pelanggan tidak memakai password aplikasi. OTP harus dijaga seperti kode
login lain dan tidak boleh diberikan kepada pihak lain.

### Lacak pesanan

1. Buka bagian Lacak Pesanan.
2. Masukkan ID order.
3. Gunakan sesi akun pemilik atau bukti akses order yang disimpan saat checkout.
4. Lihat status pembayaran, proses toko, pengiriman, dan detail produk.
5. Gunakan pembatalan hanya jika tombol masih tersedia.

### Komplain dan retur

1. Cari order yang telah diterima.
2. Buka Komplain & Retur dalam batas waktu yang ditampilkan.
3. Pilih produk dan jumlah bermasalah.
4. Pilih jenis masalah dan solusi yang diharapkan.
5. Tulis penjelasan.
6. Unggah 1–3 foto bukti.
7. Setujui kebijakan dan kirim.
8. Ikuti pesan admin.
9. Jangan mengirim barang sebelum pengajuan disetujui dan instruksi muncul.
10. Jika diminta, masukkan kurir serta resi retur.

Refund tidak otomatis. Admin tetap meninjau bukti dan mencatat referensi
penyelesaian.

### Loyalty dan referral

Aturan default yang ditemukan pada source:

- memperoleh 1 poin per Rp10.000 belanja yang memenuhi syarat;
- nilai 1 poin adalah Rp100;
- minimum penukaran 10 poin;
- diskon poin dibatasi maksimal 20% subtotal produk;
- reward referral Rp10.000;
- minimum order referral Rp100.000.

Backend adalah sumber kebenaran. Admin dapat menonaktifkan loyalty atau referral
melalui feature flags.

Bonus berlaku untuk pengundang dan teman setelah pesanan berbayar pertama
teman memenuhi minimum belanja produk bersih. Relasi referral hanya dibuat
saat profil baru dibuat. Detail perhitungan dan reservasi ada di
[desain sistem](SYSTEM_DESIGN.md#poin-dan-referral).

### Ulasan dan notifikasi stok

- Ulasan dapat menyertakan foto dan masuk moderasi sebelum tampil.
- Tombol Membantu mencatat respons pengguna dengan rate limit.
- Produk habis menyediakan permintaan notifikasi email.
- Email stok terkirim setelah admin mengubah stok dari 0 menjadi tersedia.

### Kuis tipe kulit

Kuis memberi pilihan produk berdasarkan lima jawaban, bukan diagnosis.
Setelah hasil muncul, isi **Budget tambahan** dan centang kategori yang sudah
dimiliki: pembersih, serum, atau sunscreen. Produk milik pengguna boleh berasal
dari merek apa pun; yang dicatat hanya kategorinya.

- Budget menerima rupiah bulat, misalnya `150000` atau `150.000`, lalu dirapikan
  saat kolom ditinggalkan. Kosong atau **Tanpa batas** berarti tanpa batas;
  `0` berarti tidak ada anggaran tambahan.
- Pilihan, total, dan sisa budget dihitung ulang saat budget/kategori berubah.
- Hasil maksimal satu produk per kategori, hanya dari stok aktif dengan harga
  valid. Sistem mengutamakan jumlah kategori yang dilengkapi, lalu skor kuis,
  kemudian biaya lebih rendah. Alternatif untuk menjaga budget diberi penanda.
- Kategori yang dimiliki tidak ditawarkan lagi. Kategori yang belum terjangkau
  atau belum mempunyai pilihan tersedia tetap ditampilkan statusnya.
- Total hanya untuk produk dalam rencana ini, di luar ongkir dan kupon. Harga,
  stok, serta diskon transaksi tetap divalidasi backend saat checkout.
- Jawaban, budget, dan kategori dapat disimpan di perangkat dengan persetujuan
  pada awal kuis. Tidak dikirim ke akun/server. Hapus melalui **Hapus hasil
  tersimpan** atau **Ulangi kuis**. Harga/stok selalu dibaca ulang dari katalog.

Rencana ini membandingkan informasi katalog dan biaya, tidak menilai keamanan
atau kecocokan produk yang sudah dimiliki pengguna.

## Panduan penggunaan admin

### Masuk

1. Buka `/id/admin` atau `/en/admin`.
2. Masukkan email dan password Firebase.
3. Selesaikan enrollment atau verifikasi TOTP jika diwajibkan.
4. Pastikan akun mempunyai custom claim admin dan email terverifikasi.

Sesi admin membuka workspace admin langsung dan mengarahkan rute toko ke URL
admin sampai keluar. Ini pengaturan tampilan; pemeriksaan API dan Firestore
tetap menjadi batas otorisasi.

### Dashboard

- Pilih periode cepat atau rentang tanggal khusus.
- Klik kartu KPI untuk masuk ke data terkait.
- Periksa pesanan terbaru dan stok menipis.
- Klik Perbarui pada Kesehatan Sistem.
- Gunakan feature flags hanya untuk rollback fitur yang sudah dipahami
  dampaknya.

### Produk

- Isi versi Indonesia dan English.
- Unggah foto utama dan foto tambahan.
- Isi harga, stok, kategori, bahan aktif, dan harga pembanding bila perlu.
- Isi BPOM dan isi bersih dari sumber resmi.
- Isi batch/kedaluwarsa berdasarkan stok fisik atau gunakan informasi generik
  yang benar seperti “lihat kemasan”; jangan mengarang nomor batch/tanggal.
- Gunakan arsip untuk menyembunyikan produk tanpa kehilangan histori.
- Hapus permanen hanya setelah memastikan produk tidak dibutuhkan oleh histori.
- Gunakan QR produk untuk tautan langsung.

### Pesanan

- Filter berdasarkan status, periode, pembayaran, atau kurir.
- Cari berdasarkan ID, nama, telepon, atau email.
- Ekspor hasil filter sebagai CSV.
- Buka/cetak invoice PDF.
- Simpan nomor resi untuk mengubah order ke status dikirim.
- Gunakan catatan internal untuk informasi yang tidak ditampilkan ke pelanggan.
- Jangan memundurkan status terminal atau status pembayaran secara manual.

### Komplain dan retur

- Tinjau order, bukti, item, dan histori.
- Minta bukti tambahan bila informasi belum cukup.
- Pilih penggantian atau refund saat menyetujui.
- Tulis alasan/pesan pelanggan pada penolakan atau permintaan bukti.
- Isi instruksi dan alamat retur sebelum meminta barang dikirim.
- Konfirmasi barang diterima.
- Catat referensi refund atau resi penggantian sebelum menyelesaikan.
- Tanda risiko hanya untuk pola penyalahgunaan yang jelas, bukan keputusan
  otomatis.

### Pengiriman

Pengaturan origin dibaca dari settings/shipping. Admin dapat memilih origin yang
sudah disiapkan. Daftar origin, prefix free shipping, alamat pickup, dan kurir
utama perlu dibuat pada Firestore/configuration terlebih dahulu.

### Promo dan flash sale

- Kupon dapat berupa persen atau nominal.
- Tetapkan minimum order dan tanggal kedaluwarsa.
- Single-use membutuhkan identitas pelanggan yang dapat dibuktikan.
- Flash sale membutuhkan judul ID/EN, waktu mulai/akhir, diskon, dan produk.
- Backend menolak jadwal yang bentrok atau diskon tidak aman.

### Artikel

- Simpan draft untuk konten yang belum siap.
- Gunakan preview.
- Isi konten ID dan EN.
- Pilih kategori, tag, cover, tanggal, waktu baca, dan waktu terbit.
- Waktu terbit di masa depan menjadi artikel terjadwal.

### Ulasan, notifikasi, dan stok

- Tampilkan atau sembunyikan ulasan setelah moderasi.
- Featured memilih ulasan yang diprioritaskan.
- Verified purchase harus berdasarkan bukti transaksi.
- Broadcast dapat mempunyai judul, isi, dan URL berbeda untuk ID/EN.
- Pantau daftar permintaan stok dan status pengiriman email.

### Pengaturan

- Unduh backup JSON sebelum perubahan massal.
- Reset produk bawaan mengarsipkan produk tambahan; fitur ini tetap berisiko dan
  membutuhkan teks konfirmasi RESET.
- Backup JSON dari panel bukan pengganti backup Firestore penuh.

### Akses admin

- Menu Akses Admin menampilkan akun yang terdaftar dan dapat mengundang email
  lain untuk seluruh menu admin.
- Pengirim harus menyelesaikan MFA. Server memeriksa ulang claim, status aktif,
  serta email terverifikasi dari akun Firebase.
- Penerima mengatur password melalui email undangan lalu menyelesaikan alur
  verifikasi akun/Authenticator.
- Belum ada pembatasan per menu. Untuk pencabutan claim gunakan prosedur pada
  [Firebase dan akun admin](CONFIGURATION.md#firebase-dan-akun-admin).
- Jika pengiriman terputus, periksa daftar sebelum mencoba ulang. Detail urutan
  pemberian akses ada di [desain sistem](SYSTEM_DESIGN.md#akun-dan-akses-admin).

## Distribusi APK

Website mengarahkan tombol download ke:

    /download/morgen-geschaft-v1.0.0.apk

Untuk mengganti versi:

1. Build signed release APK dari project Android.
2. Pertahankan keystore/package ID agar update dapat dipasang di atas versi lama.
3. Ubah nama file dengan versi yang jelas.
4. Upload APK ke folder public/download.
5. Perbarui ANDROID_APK_URL pada frontend/src/pages/StaticPages.jsx.
6. Build frontend.
7. Deploy frontend.
8. Uji URL APK pada perangkat Android.

Browser tidak boleh memasang APK tanpa konfirmasi Android. Satu klik dari website
dapat mengunduh atau membuka file, tetapi pengguna tetap menyetujui izin sumber
dan pemasangan.

Perubahan data seperti produk, harga, stok, promo, dan pesanan dapat terlihat
oleh aplikasi jika APK memakai API yang sama. Perubahan UI/kode native selalu
memerlukan build APK baru.

Source APK tidak termasuk dalam repository website ini. Jika APK juga
akan di-open-source, gunakan repository atau workspace terpisah dan dokumentasi
versi yang selaras.
