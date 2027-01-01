# Email Transaksional Production

Invoice dan notifikasi Morgen Geschäft dikirim melalui SMTP domain dari backend.
Konfigurasi production berada di environment Node.js App cPanel, bukan di
frontend.

## Status konfigurasi

- Pengirim menggunakan domain `@morgengeschaft.com`.
- SMTP dipakai oleh invoice, notifikasi pesanan, permintaan stok, dan pengingat
  keranjang.
- DNS domain dikelola di Cloudflare.
- Status koneksi dapat diperiksa melalui Admin Panel -> Kesehatan Sistem.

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
2. Lakukan transaksi uji bernominal kecil.
3. Pastikan invoice masuk dan alamat pengirim memakai domain yang benar.
4. Uji notifikasi admin.
5. Periksa bahwa email tidak gagal karena SPF, DKIM, atau DMARC.

Jika health SMTP gagal, periksa host, port, user, SMTP key, alamat pengirim, dan
log backend. Jangan mengubah kode sebelum kredensial dan DNS diverifikasi.
