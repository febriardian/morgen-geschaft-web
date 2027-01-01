# Infrastructure — Morgen Geschäft

Dokumen ini menjelaskan pembagian lingkungan. Jangan mencampur langkah
localhost, cPanel, dan VPS.

## Production aktif

```text
Browser
  -> Cloudflare (DNS, proxy, TLS)
  -> Rumahweb/cPanel Node.js App
  -> Express satu domain
  -> layanan eksternal
```

| Komponen             | Production aktif                 |
| -------------------- | -------------------------------- |
| Domain               | `morgengeschaft.com`             |
| DNS/proxy            | Cloudflare                       |
| Hosting              | Rumahweb shared hosting          |
| Process manager      | cPanel/CloudLinux Node.js App    |
| Application root     | `morgen-app`                     |
| Startup file         | `app_wrapper.cjs`                |
| Port                 | `8080`                           |
| Frontend             | `morgen-app/public`              |
| API                  | `/api` pada domain yang sama     |
| Database             | Firestore                        |
| Rate limiter bersama | Upstash Redis REST               |
| Error monitoring     | Sentry frontend dan backend      |
| Upload dinamis       | Cloudinary dengan fallback lokal |
| Email                | SMTP domain                      |

Panduan production yang menjadi sumber utama:

- [`RUMAHWEB_DEPLOY.md`](RUMAHWEB_DEPLOY.md)
- [`SEBELUM_DEPLOY.md`](SEBELUM_DEPLOY.md)
- [`SESUDAH_DEPLOY.md`](SESUDAH_DEPLOY.md)

## Localhost Windows

Localhost tetap memakai:

- Vite pada port `5173`;
- Express pada port `3002`;
- Node watch atau PM2 sesuai setup backend lokal;
- Nginx lokal opsional pada `127.0.0.1:8080`.

Panduan lengkap ada di [`LOCAL_SETUP.md`](LOCAL_SETUP.md).

PM2, Task Scheduler, dan Nginx lokal tidak mengendalikan production cPanel.
Restart PM2 di Windows tidak akan merestart website public.

## Komponen production

### Cloudflare

- Root domain dan `www` diproksi.
- Record email dan layanan cPanel menggunakan DNS only.
- SSL/TLS menggunakan Full (strict).
- API, callback, webhook, login, dan admin tidak boleh terkena Cache Everything
  atau browser challenge agresif.

### cPanel Node.js App

cPanel mengelola proses aplikasi. Setelah perubahan backend:

- restart saja jika dependency tidak berubah;
- Run NPM Install lalu restart jika package/lockfile berubah;
- tidak perlu restart untuk frontend-only.

### Health dan monitoring

Endpoint publik:

```text
GET https://morgengeschaft.com/api/health
```

Endpoint ini ringan dan cocok untuk monitor uptime. Detail dependency hanya
tersedia untuk admin:

```text
GET https://morgengeschaft.com/api/admin/health
```

Health admin memeriksa Firestore, Midtrans, Biteship, Gemini, SMTP, Redis,
Sentry, dan Cloudinary.

Status configured/ready tidak selalu membuktikan alur bisnis end-to-end;
tetap lakukan transaksi dan upload uji sesuai
[checklist setelah rilis](SESUDAH_DEPLOY.md).

### Monitoring layanan

- Gunakan uptime monitor pada /api/health.
- Pantau Sentry.
- Pantau log backend setelah rilis.
- Pantau transaksi pertama setelah perubahan checkout.
- Jalankan:

      npm run monitor:storefront
      npm run logs:audit

Pemulihan data dan cakupan export ada di [backup](#backup). Setelah perubahan
SMTP/DNS, ikuti [pemeriksaan email](../integrations/EMAIL.md#pengujian-sesudah-perubahan).

### Akses admin

Admin yang sudah masuk dengan email terverifikasi dan Authenticator dapat membuka
**Akses admin → Tambah akses**, lalu memasukkan email anggota tim. Undangan dikirim
melalui SMTP yang sudah dikonfigurasi. Akun Firebase baru dibuat tanpa kata sandi;
penerima menentukan kata sandinya lewat tautan Firebase di email, lalu mengikuti
verifikasi email dan pendaftaran Authenticator pada halaman `/id/admin`.

Endpoint `GET /api/admin/access` dan `POST /api/admin/access` memeriksa token Firebase
dengan pemeriksaan pencabutan, custom claim admin terkini, status akun, email
terverifikasi, serta MFA. Daftar memakai registry `admins` dan memverifikasi claim
setiap akun; dokumen Firestore saja tidak memberi izin. Claim lain pada akun tetap
dipertahankan. Tautan aktivasi tidak dikirim kembali ke browser atau log.

`PUBLIC_SITE_URL` menentukan tujuan masuk pada undangan. Domain tersebut harus
diizinkan pada Firebase Authentication. SMTP, pembuatan tautan, atau penulisan
registry yang gagal tidak memberikan claim admin. Undangan yang gagal dapat
dicoba kembali. Setelah berhasil, akun ditampilkan pada daftar tanpa membuka sesi
orang lain atau membagikan kata sandi.

Admin yang ditambahkan mendapat akses panel yang sama. Untuk pencabutan akses,
gunakan perintah existing `npm run admin:revoke -- email@domain.com` pada server;
perintah ini menghapus claim dan mencabut refresh token. Admin lama yang diberi
claim langsung melalui Firebase dapat didaftarkan melalui `npm run admin:grant`.
Menu ini hanya membaca daftar dan menambahkan akses; membuka menu tidak mengirim
undangan atau mengubah akun.

Jika koneksi terputus saat mengirim, halaman membaca ulang daftar admin sebelum
menawarkan percobaan berikutnya. Permintaan kirim tidak diulang otomatis ke origin
lain. Proxy Vite mengembalikan JSON saat backend tidak tersambung, sehingga pesan
error tetap terbaca dan email pada form tidak hilang.

Referensi API: [Firebase email action links](https://firebase.google.com/docs/auth/admin/email-action-links)
dan [Firebase user management](https://firebase.google.com/docs/auth/admin/manage-users).

### Rules Firestore

Rules dan indexes dikelola dari source folder `firebase`:

```powershell
npm run firebase:status
npm run firebase:deploy
```

Deploy hanya ketika rules/index berubah. Tunggu index berstatus **Enabled**
sebelum menguji query production.

### Backup

| Sumber                                       | Cakupan                                                                                                                                   | Pemulihan                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `npm run backup:firestore -w backend`        | JSON koleksi dan subkoleksi yang ditemukan oleh script, dengan metadata dan tipe Firestore                                                | Script emulator di bawah; bukan input `gcloud firestore import` |
| `infra/scripts/firestore-backup.ps1` / `.sh` | Managed export ke Cloud Storage; default hanya `products`, `orders`, `coupons`, `blogs`, `reviews`, `notifications`, `push_subscriptions` | `gcloud firestore import`                                       |
| Backup dari panel admin                      | Produk dan kupon                                                                                                                          | Bukan backup seluruh database                                   |

Default export terjadwal belum mencakup profil pelanggan, ledger reward,
registry admin, atau seluruh konfigurasi. Tentukan cakupan sebelum menjadwalkan;
untuk export seluruh dokumen, gunakan managed export tanpa `--collection-ids`.
Backup dokumen juga tidak memulihkan Firebase Authentication, custom claim/MFA,
file media, environment, rules, atau definisi index. Kelola pemulihan bagian itu
secara terpisah; source rules/index ada di `firebase/`.

Task Windows bergantung pada komputer, internet, dan kredensial `gcloud`.
Periksa hasil operasi dan umur backup, bukan hanya status task. Simpan salinan
terpisah dengan akses terbatas; jangan masukkan backup ke Git atau artefak PDK.

### Uji restore JSON lokal

Jalankan dari root project pada emulator kosong yang khusus untuk pemulihan.
Jangan mengarahkan aplikasi pengembangan yang sedang dipakai ke emulator ini.

1. Pilih file dari `storage/backups/firestore/`; periksa metadata project,
   waktu, dan jumlah dokumen tanpa menampilkan isi pelanggan di log.
2. Siapkan Firestore Emulator di `127.0.0.1:8080` dengan project
   `demo-morgen-restore`. Emulator memerlukan Firebase CLI dan Java yang sesuai
   [panduan Firebase](https://firebase.google.com/docs/emulator-suite/install_and_configure).
3. Pada terminal terpisah, isi path backup yang benar lalu jalankan:

   ```powershell
   $env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
   $env:GCLOUD_PROJECT = 'demo-morgen-restore'
   node backend/scripts/firestore-restore-emulator.mjs 'D:\backup-terpisah\firestore-CONTOH.json'
   ```

4. Pastikan seluruh baris `match` bernilai `true`, termasuk subkoleksi.
   Periksa sampel relasi order, saldo/ledger, timestamp, reference, dan bytes.
   Jumlah dokumen yang sama saja belum membuktikan nilai serta relasi benar.
5. Setelah selesai, tutup emulator dan terminal khusus itu. Catat waktu backup,
   durasi pemulihan, hasil pemeriksaan, dan cakupan yang belum pulih tanpa
   menyimpan data pribadi dalam laporan.

Script menolak host selain localhost port 8080 dan project tanpa awalan `demo-`.
Ia menulis ulang dokumen yang ID-nya sama, tidak mengosongkan emulator, dan
mengonversi timestamp dari `iso` lebih dahulu sehingga presisi nanodetik dapat
berkurang. Script ini untuk latihan lokal; belum tersedia importer JSON
production yang tervalidasi. Jangan melepas guard atau mengimpor object
`__type` langsung sebagai data production.

### Restore managed export

1. Pastikan operasi export selesai, catat `output_uri_prefix`, project/database
   sumber, dan cakupannya. Pertahankan struktur file export. Pastikan akun dan
   service agent tujuan memiliki izin Firestore/Cloud Storage yang diperlukan.
2. Latih pemulihan ke database kosong di project terpisah. Isi tiga nilai berikut
   dengan target latihan; jangan memakai default project CLI secara implisit:

   ```powershell
   $restoreProject = 'project-latihan-restore'
   $restoreDatabase = '(default)'
   $exportPrefix = 'gs://bucket-backup-contoh/firestore/export-contoh'
   gcloud firestore import $exportPrefix --project=$restoreProject --database=$restoreDatabase
   ```

3. Tunggu operasi selesai dan periksa jumlah dokumen, sampel nilai/relasi,
   rules/index tujuan, serta alur aplikasi dengan integrasi sandbox. Import
   mengganti dokumen dengan ID sama dan mempertahankan dokumen lain. Seleksi
   collection group tidak otomatis menyertakan subkoleksi dengan ID berbeda;
   import selektif memerlukan export selektif.
4. Untuk pemulihan production, sepakati waktu pemulihan dan hentikan sementara
   penulisan aplikasi, job, serta pemrosesan webhook secara terkoordinasi.
   Buat backup kondisi sebelum restore. Tinjau target dan cakupan, lalu jalankan
   prosedur yang sudah lulus latihan dengan izin operator production.
5. Rekonsiliasi status pembayaran/pengiriman terhadap provider, stok, dan ledger
   reward sebelum membuka penulisan kembali. Jika pemeriksaan gagal, pertahankan
   maintenance dan lakukan pemulihan terarah dari backup sebelum restore;
   import ulang saja tidak menghapus dokumen tambahan.

Referensi: [managed export/import Firestore](https://firebase.google.com/docs/firestore/manage-data/export-import)
dan [kontrak CLI import](https://docs.cloud.google.com/sdk/gcloud/reference/firestore/import).
Langkah ini adalah runbook; keberadaan dokumen tidak menyatakan latihan atau
restore production sudah dijalankan.

### Callback

```text
Midtrans: https://morgengeschaft.com/api/midtrans-notification
Biteship: https://morgengeschaft.com/api/biteship-webhook
```

Kedua endpoint harus lolos Cloudflare tanpa cache dan tanpa challenge.

## Opsi VPS

File `infra/nginx/morgen.conf`, PM2, systemd, dan Certbot disimpan sebagai opsi
jika nanti pindah ke VPS. Instruksi tersebut bukan bagian dari deployment
production Rumahweb saat ini.
