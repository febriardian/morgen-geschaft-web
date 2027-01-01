# Panduan desain UI

Acuan tampilan dan interaksi untuk perubahan berikutnya. Nilai di bawah diambil
dari layar admin, akun, dan flow checkout yang ada pada 1 Januari 2027. Sebagian
storefront masih memakai gaya lama; dokumen ini tidak berarti semua layar
sudah menggunakan satu library token atau komponen.

## Karakter visual

Gunakan latar hangat, teks navy, heading serif, dan kontrol yang sederhana.
Hierarki berasal dari ukuran, jarak, dan susunan konten. Hindari dekorasi
lingkaran pada kartu statistik, gradien berulang, bayangan besar, serta paragraf
pengantar pada setiap panel.

## Warna

| Peran           | Nilai                 | Pemakaian                            |
| --------------- | --------------------- | ------------------------------------ |
| Latar halaman   | `#F6F1E7`             | Flow akun, checkout, admin           |
| Permukaan kartu | `#FFFDF8`             | Form, kartu, dialog                  |
| Teks utama      | `#162B45`             | Judul dan isi utama                  |
| Aksi utama      | `#173B5E`             | Tombol utama, menu aktif             |
| Hover utama     | `#102D49`             | Tombol utama saat hover              |
| Teks sekunder   | `#6B6558` / `#716A5F` | Metadata dan keterangan singkat      |
| Border          | `#E3DCC9` / `#DDD5C5` | Pemisah, form, kartu                 |
| Aksen merek     | `#F59A1A`             | Penanda merek, dipakai secukupnya    |
| Error           | `#A13E31`             | Pesan validasi dan tindakan berisiko |

Admin memakai `--admin-action` dan `--admin-action-hover`. Akun memakai
`--customer-action` pada workspace pelanggan. Gunakan warna lokal yang sudah
tersedia sebelum menambah variasi. Storefront dan beberapa layar login masih
memakai hijau gelap `#1F2E22`; penyelarasan berikutnya perlu dilakukan per fitur
dan diperiksa visualnya.

## Tipografi, jarak, dan bentuk

| Elemen                          | Acuan                                                    |
| ------------------------------- | -------------------------------------------------------- |
| Judul halaman dan seksi         | Fraunces; berat 400–500; ukuran mengikuti hierarki layar |
| Isi, label, tombol              | Work Sans; label/tombol 500–600                          |
| Kode dan identitas teknis       | JetBrains Mono atau `data-preserve-case` sesuai konteks  |
| Jarak antar kontrol             | Umumnya 8–12 px                                          |
| Jarak antar kartu/seksi         | Umumnya 16–24 px                                         |
| Padding kartu/form              | Umumnya 20–26 px desktop, 18–20 px mobile                |
| Radius input dan tombol         | 12 px; beberapa kontrol login lama 10 px                 |
| Radius kartu                    | 14–16 px                                                 |
| Radius dialog                   | 20–22 px                                                 |
| Kontrol header ID/EN dan keluar | Bentuk pill; keluar berisi latar transparan              |

Jangan mengubah email, URL, kode referral, nomor resi, atau ID order menjadi
Title Case. Gaya global saat ini melakukan kapitalisasi tampilan; pakai
`data-preserve-case` untuk nilai teknis yang perlu tampil persis seperti data.

## Tombol dan form

- Tombol utama memakai navy dan teks terang. Pilih satu tindakan utama yang
  jelas pada form, misalnya Simpan, Terbitkan, atau Kirim.
- Tombol sekunder memakai border dan latar netral/transparan. Tombol keluar
  memakai border tanpa isi warna gelap.
- Radius dan tinggi tindakan yang sejajar harus sama. Target kontrol biasa
  sekitar 44 px; kontrol header ringkas mengikuti komponen header existing.
- Tombol ikon harus mempunyai `aria-label`; jangan bergantung pada tooltip.
- Field mempunyai label tetap. Placeholder hanya contoh, bukan pengganti label.
- Field terkait dapat memakai dua kolom pada desktop dan satu kolom di mobile.
  Pakai `minmax(0, 1fr)` agar konten panjang tidak melebarkan halaman.
- Tampilkan status loading pada tindakan yang sedang berjalan, cegah submit
  ganda, pertahankan input ketika server gagal, dan letakkan error dekat form.

Komponen form admin memakai `AdminFormDialog` dan gaya `AdminForms.css`.
Dialog mengunci scroll latar serta membatasi scroll pada isi dialog. Halaman
penuh memakai scroll dokumen; hindari dua area scroll pada form panjang.

## Susunan halaman

| Layar          | Susunan                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------ |
| Admin          | Header merek/ID–EN/keluar, sidebar normal, konten aktif; header/sidebar tidak sticky       |
| Ringkasan akun | Saldo di atas, empat kartu pintasan: Pesanan, Alamat, Reward, Lanjut Belanja               |
| Pesanan akun   | ID/tanggal/status, item, resi bila ada, total dan Beli Lagi                                |
| Alamat         | Jumlah tersimpan, daftar/form, tambah/ubah/hapus                                           |
| Reward         | Saldo, aturan poin yang bisa dibuka, kode/tautan referral, langkah undangan 1–2–3, riwayat |
| Checkout       | Form dan ringkasan order sejajar pada desktop; satu kolom pada layar kecil                 |
| State kosong   | Judul singkat dan tindakan yang relevan; jangan dibuat menyerupai input kosong             |

Kartu yang bisa diklik memakai elemen `button`/`a` sehingga dapat digunakan
dengan keyboard. Untuk menu aktif, gunakan `aria-current`; untuk toggle gunakan
`aria-pressed` atau `aria-expanded` sesuai perilakunya.

## Teks dan aksesibilitas

Tulis label konkret: “Tambah alamat”, “Salin tautan”, “Belum ada pesanan”.
Keterangan cukup menjelaskan hal yang memengaruhi keputusan pengguna, seperti
batas lima alamat dan syarat bonus. Aturan panjang dapat memakai `details`;
alur referral tetap ditampilkan berurutan agar mudah diikuti.

Pertahankan versi ID/EN melalui `useLocale`. Jangan masukkan kredensial,
rincian debug, atau istilah implementasi ke pesan pengguna. Kegagalan API perlu
pesan yang dapat ditindaklanjuti, sambil mempertahankan detail teknis di log yang
aman.

Periksa fokus keyboard, label form, `role="alert"` untuk error, `role="status"`
untuk status, serta reduced motion. Informasi status harus tetap terbaca lewat
teks, bukan warna saja. Periksa kontras setelah mengubah pasangan warna.

## Sumber implementasi

- [`AdminWorkspace.css`](../../frontend/src/features/admin/AdminWorkspace.css)
- [`AdminForms.css`](../../frontend/src/features/admin/AdminForms.css)
- [`CustomerAccountModal.css`](../../frontend/src/features/auth/CustomerAccountModal.css)
- [`FlowPage.jsx`](../../frontend/src/components/layout/FlowPage.jsx) dan
  [`FlowPage.css`](../../frontend/src/components/layout/FlowPage.css)
- [`CheckoutModal.css`](../../frontend/src/features/checkout/CheckoutModal.css)
- [`useModalAccessibility.js`](../../frontend/src/hooks/useModalAccessibility.js)
- [`index.css`](../../frontend/src/index.css)

Saat mengubah UI, periksa desktop dan mobile, teks panjang, state kosong,
loading, gagal, serta kondisi fitur dimatikan. Breakpoint mengikuti kebutuhan
fitur; belum ada satu breakpoint global yang seragam untuk seluruh aplikasi.
