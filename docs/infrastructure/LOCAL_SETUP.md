# Localhost Windows — Morgen Geschäft

Dokumen ini khusus pengembangan lokal. Production sudah berjalan di
Rumahweb/cPanel dan dijelaskan di
[`RUMAHWEB_DEPLOY.md`](RUMAHWEB_DEPLOY.md).

## Perbedaan local dan production

| Bagian          | Localhost                   | Production            |
| --------------- | --------------------------- | --------------------- |
| Frontend        | Vite `127.0.0.1:5173`       | `morgen-app/public`   |
| Backend         | Express `127.0.0.1:3002`    | cPanel Node.js App    |
| Process manager | Node watch atau PM2 Windows | cPanel/CloudLinux     |
| Reverse proxy   | Nginx lokal opsional        | Cloudflare + Rumahweb |
| Startup         | `backend/app.js`            | `app_wrapper.cjs`     |
| HTTPS redirect  | Nonaktif                    | Aktif                 |

Jangan menyalin konfigurasi localhost ke environment cPanel.

## Menjalankan frontend

```powershell
npm run dev:frontend
```

Frontend memakai proxy Vite untuk `/api` dan `/uploads`.

## Menjalankan backend

Jika PM2 lokal sudah dikonfigurasi:

```powershell
npm run backend:status
npm run backend:restart
npm run backend:logs
```

Untuk menjalankan frontend dan backend tanpa PM2:

```powershell
npm run dev:full
```

Jangan menjalankan backend kedua kali jika PM2 sudah memakai port `3002`.

## Environment localhost

Gunakan nilai berikut hanya pada `backend/.env` lokal:

```env
PORT=3002
ENFORCE_HTTPS=false
TRUST_PROXY=loopback
FRONTEND_URL=http://127.0.0.1:8080,http://localhost:8080,http://localhost:5173
```

`NODE_ENV` dapat tetap mengikuti konfigurasi PM2, karena HTTPS dikendalikan
secara terpisah oleh `ENFORCE_HTTPS`.

Untuk backend watch pada port 3002, contoh konfigurasi development satu proses:

```env
NODE_ENV=development
PORT=3002
ENFORCE_HTTPS=false
TRUST_PROXY=loopback
FRONTEND_URL=http://localhost:5173
RATE_LIMIT_STORE=memory
SERVE_FRONTEND=false
```

Gunakan contoh ini untuk backend development yang dijalankan melalui
`npm run dev:backend` atau `npm run dev:full`. Referensi variabel
lengkap ada di [konfigurasi environment](../CONFIGURATION.md#konfigurasi-environment).

## Health lokal

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\local-health-check.ps1
```

Untuk membuat pemeriksaan otomatis setiap lima menit:

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\register-local-health-monitor-task.ps1
```

Log lokal disimpan di `infra/logs/health-monitor.log`.

## Nginx lokal opsional

Pastikan frontend dan backend sudah aktif, lalu:

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\start-nginx-local.ps1 `
  -NginxRoot "C:\nginx"
```

Akses:

```text
http://127.0.0.1:8080
```

Untuk berhenti:

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\stop-nginx-local.ps1 `
  -NginxRoot "C:\nginx"
```

Konfigurasi yang dipakai adalah `infra/nginx/nginx.local.conf`.

## Test dan build

```powershell
npm run lint
npm run test:backend
npm run test:frontend
npm run build:hosting
```

Build hosting menyalin hasil frontend ke `backend/public`. Untuk membuat ZIP
frontend production:

```powershell
npm run zip:public
```

Port 5173 membaca source development. Port 3002 menyajikan build yang sudah
disalin; perubahan UI belum muncul di sana sampai build dan pemuatan ulang
backend selesai. Template HTML frontend dibaca saat startup backend.

Tes sekali jalan dikelola PDK. Retensi, output berhasil/gagal, dan penanganan
cleanup yang terhenti ada di [workflow pengembangan](../DEVELOPMENT.md).

## Backup Firestore dari Windows

Prasyarat:

1. `gcloud` sudah terpasang dan login.
2. Bucket Cloud Storage sudah tersedia.
3. Akun memiliki izin export Firestore dan menulis ke bucket.

Tes manual:

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\firestore-backup.ps1 `
  -ProjectId "morgen-geschaft" `
  -Bucket "gs://NAMA_BUCKET"
```

Jadwal harian:

```powershell
powershell -ExecutionPolicy Bypass -File .\infra\scripts\register-firestore-backup-task.ps1 `
  -ProjectId "morgen-geschaft" `
  -Bucket "gs://NAMA_BUCKET" `
  -DailyAt "03:00"
```

Task lokal tidak menggantikan verifikasi backup dan uji restore.
