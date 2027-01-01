# Email Transaksional Production

Invoice dan notifikasi Morgen Geschäft dikirim melalui SMTP domain dari backend.
Konfigurasi production berada di environment Node.js App cPanel, bukan di
frontend.

## Pemakaian dan pemeriksaan

- Pengirim menggunakan domain `@morgengeschaft.com`.
- SMTP dipakai oleh OTP pelanggan, undangan admin, invoice, notifikasi pesanan,
  permintaan stok, dan pengingat keranjang.
- DNS domain dikelola di Cloudflare.
- Status koneksi dapat diperiksa melalui Admin Panel -> Kesehatan Sistem.

Nilai environment dan kesehatan koneksi harus diperiksa pada lingkungan yang
sedang dijalankan. Status SMTP `OK` membuktikan koneksi saat pemeriksaan, bukan
bukti bahwa seluruh jenis email sudah terkirim atau masuk inbox.

## Environment backend

```env
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="Morgen Geschäft" <no-reply@morgengeschaft.com>
ADMIN_NOTIFICATION_EMAIL=...
```

`SMTP_PASS` adalah secret. Jangan menaruhnya di frontend, variable `VITE_*`,
Git, screenshot, atau ZIP deployment.

Setelah mengubah environment SMTP:

1. Simpan perubahan di cPanel.
2. Restart Node.js App satu kali.
3. Buka Admin Panel -> Kesehatan Sistem -> Perbarui.
4. Pastikan SMTP berstatus `OK`.

## SPF, DKIM, dan DMARC

Karena nameserver domain sudah memakai Cloudflare, record email ditambahkan atau
diubah di **Cloudflare DNS**, bukan di Zone Editor cPanel.

| Record | Fungsi                                          |
| ------ | ----------------------------------------------- |
| SPF    | Mengizinkan provider SMTP mengirim untuk domain |
| DKIM   | Memverifikasi tanda tangan email                |
| DMARC  | Menentukan kebijakan saat autentikasi gagal     |

Gunakan nilai yang diberikan provider SMTP. Jangan membuat record SPF kedua;
gabungkan mekanisme yang diperlukan dalam satu record SPF.

Record mail, MX, dan layanan email harus tetap **DNS only**. Jangan mengubahnya
menjadi Proxied.

## Pengujian sesudah perubahan

1. Pastikan SMTP berstatus `OK` di Kesehatan Sistem.
2. Gunakan akun/alamat uji untuk memeriksa jenis email yang berubah, misalnya
   OTP atau invoice melalui transaksi sandbox/kecil. Pengujian yang mengirim email/membuat transaksi nyata
   dijalankan secara sengaja pada lingkungan yang sesuai.
3. Pastikan invoice masuk dan alamat pengirim memakai domain yang benar.
4. Uji notifikasi admin.
5. Periksa bahwa email tidak gagal karena SPF, DKIM, atau DMARC.
6. Tinjau folder spam dan status bounce pada provider.

Jika health SMTP gagal, periksa host, port, user, SMTP key, alamat pengirim, dan
log backend. Jangan mengubah kode sebelum kredensial dan DNS diverifikasi.

Untuk error “Koneksi ke server terputus”, periksa `/api/health` dan proses
backend lebih dulu. Error proxy tidak memastikan apakah email sudah dikirim.
Alur OTP dan undangan dijelaskan di [desain sistem](../SYSTEM_DESIGN.md).
