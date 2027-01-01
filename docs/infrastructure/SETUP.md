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

- [`RUMAHWEB_DEPLOY.md`](./RUMAHWEB_DEPLOY.md)
- [`../SEBELUM_DEPLOY.md`](../SEBELUM_DEPLOY.md)
- [`../SESUDAH_DEPLOY.md`](../SESUDAH_DEPLOY.md)

## Localhost Windows

Localhost tetap memakai:

- Vite pada port `5173`;
- Express pada port `3002`;
- PM2 cluster untuk backend lokal;
- Nginx lokal opsional pada `127.0.0.1:8080`.

Panduan lengkap ada di [`LOCAL_SETUP.md`](./LOCAL_SETUP.md).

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

### Firestore

Rules dan indexes dikelola dari source folder `firebase`:

```powershell
npm run firebase:status
npm run firebase:deploy
```

Deploy hanya ketika rules/index berubah. Tunggu index berstatus **Enabled**
sebelum menguji query production.

### Backup

Script backup lokal tetap berada di `infra/scripts`. Backup yang dijalankan dari
Windows bergantung pada komputer, internet, dan kredensial `gcloud`. Jangan
menganggap backup berhasil hanya karena task terjadwal; lakukan uji restore
berkala pada environment terpisah.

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
