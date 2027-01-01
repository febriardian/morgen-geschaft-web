# Sebelum Deploy — Morgen Geschäft

Gunakan checklist ini sebelum setiap update production. Konfigurasi deployment
lengkap ada di
[`RUMAHWEB_DEPLOY.md`](RUMAHWEB_DEPLOY.md).

## 1. Tentukan ruang lingkup update

- [ ] Frontend saja.
- [ ] Backend tanpa dependency baru.
- [ ] Backend dengan perubahan `package.json`/`package-lock.json`.
- [ ] Firestore rules/indexes.

Jangan mengunggah seluruh project jika perubahan hanya beberapa file. Jangan
ikutkan `.env`, `node_modules`, `.git`, log, backup, atau service-account JSON.

## 2. Verifikasi source lokal

Jalankan dari folder utama:

```powershell
npm ci
npm run lint
npm run test:backend
npm run test:frontend
npm run build:hosting
```

Catatan:

- Seluruh test harus lulus; jumlah test tidak ditulis permanen karena akan
  bertambah.
- Tunggu runner selesai dengan exit code yang jelas. Jika proses menggantung,
  periksa resource/timer atau child process; jangan menganggap suite lulus
  hanya dari sebagian output. Ikuti [workflow pengembangan](../DEVELOPMENT.md).
- Build production harus selesai sampai file `backend/public/index.html`
  tersedia.
- `frontend/.env.local` harus berisi konfigurasi build yang benar dan tidak
  boleh diunggah.

## 3. Audit file sensitif

```powershell
npm run privacy:audit
```

- [ ] Tidak ada secret di source atau ZIP.
- [ ] `CLOUDINARY_API_SECRET`, `MIDTRANS_SERVER_KEY`, token Upstash,
      `SENTRY_AUTH_TOKEN`, SMTP key, dan service account hanya berada di tempat
      yang semestinya.
- [ ] Nilai yang pernah terlihat publik sudah dirotasi.

## 4. Siapkan artifact

Untuk frontend:

```powershell
npm run zip:public
```

Hasil `public-update.zip` harus berisi isi folder `backend/public` secara
langsung, bukan folder `public` bertingkat.

Untuk backend, paket patch harus mengikuti struktur application root:

```text
app.js
package.json
package-lock.json
src/...
```

Jangan membungkusnya lagi di dalam folder `backend`.

## 5. Periksa konfigurasi cPanel

Nilai aktif:

```text
Application root: morgen-app
Application URL: morgengeschaft.com
Startup file: app_wrapper.cjs
Production path: /home/morq2932/morgen-app
Frontend path: /home/morq2932/morgen-app/public
```

- [ ] `PORT=8080`.
- [ ] `NODE_ENV=production`.
- [ ] `SERVE_FRONTEND=true`.
- [ ] `FRONTEND_URL` dan `PUBLIC_SITE_URL` memakai
      `https://morgengeschaft.com`.
- [ ] `TRUST_PROXY=1` dan `ENFORCE_HTTPS=true`.
- [ ] `MIDTRANS_IS_PRODUCTION=true`.
- [ ] `RATE_LIMIT_STORE=redis` dan Upstash tersedia.
- [ ] SMTP domain, Sentry, dan ketiga ENV Cloudinary tersedia.
- [ ] `SHIPPING_QUOTE_SECRET` berbeda dari Midtrans server key.
- [ ] `BITESHIP_WEBHOOK_SECRET` tersedia.

Jangan menghapus environment yang tidak berkaitan dengan update.

## 6. Periksa Cloudflare

- [ ] Domain root dan `www` tetap **Proxied**.
- [ ] Email/cPanel/FTP tetap **DNS only**.
- [ ] SSL/TLS tetap **Full (strict)**.
- [ ] Tidak ada Cache Everything atau browser challenge untuk `/api/*`,
      Midtrans callback, dan Biteship webhook.

## 7. Firestore

Hanya jika rules/index berubah:

```powershell
npm run firebase:status
npm run firebase:deploy
```

Tunggu seluruh index yang dibutuhkan berstatus **Enabled**.

## 8. Siapkan rollback

- [ ] Simpan file/ZIP production sebelumnya.
- [ ] Catat file yang akan ditimpa.
- [ ] Pastikan `app_wrapper.cjs`, environment cPanel, dan `storage/uploads`
      tidak ikut terhapus.

Setelah semua siap, deploy sesuai jenis update lalu ikuti
[`SESUDAH_DEPLOY.md`](SESUDAH_DEPLOY.md).
