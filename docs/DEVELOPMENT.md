# Workflow pengembangan

Perintah dijalankan dari root repository dengan Node.js 22 atau lebih baru.
Panduan environment lokal ada di [LOCAL_SETUP.md](infrastructure/LOCAL_SETUP.md).

## Setup dan proses lokal

```powershell
npm ci
Copy-Item frontend/.env.example frontend/.env.local
Copy-Item backend/.env.example backend/.env
```

Salin template hanya pada setup awal; jangan menimpa environment yang sudah
diisi. Template mencantumkan nama konfigurasi; secret nyata tetap di environment
lokal atau hosting. Referensi variabel ada di
[panduan environment](CONFIGURATION.md#konfigurasi-environment).

Untuk Linux/macOS, salin template pada setup awal dengan:

```sh
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

Prasyarat, konfigurasi layanan, serta Firebase/admin ada di
[CONFIGURATION.md](CONFIGURATION.md). Perintah di bawah dijalankan dari root
repository; jika backend memakai PM2, jalankan frontend saja sesuai
[setup lokal](infrastructure/LOCAL_SETUP.md#menjalankan-backend).

| Perintah                  | Kegunaan                                               |
| ------------------------- | ------------------------------------------------------ |
| `npm run dev:full`        | Frontend Vite 5173 dan backend watch 3002              |
| `npm run dev:frontend`    | Frontend saja; membutuhkan backend untuk API           |
| `npm run dev:backend`     | Backend watch saja                                     |
| `npm run backend:status`  | Lihat proses PM2 yang sudah dikonfigurasi              |
| `npm run backend:restart` | Muat ulang/daftarkan backend PM2 sesuai script project |
| `npm run build`           | Hasil frontend di `frontend/dist`                      |
| `npm run build:hosting`   | Build dan salin hasil ke `backend/public`              |

Gunakan backend watch atau PM2 sesuai setup. Hindari dua proses yang berebut
port 3002. Perubahan source frontend terlihat di Vite; port 3002 melayani build
yang sudah disalin. Restart backend setelah pembaruan build sesuai runbook
karena template HTML dibaca saat startup.

## Pemeriksaan perubahan

```powershell
npm run lint
npm run check:lines
npm test -w frontend
npm test -w backend
npm run build
```

File kode dan stylesheet buatan project dibatasi maksimal 500 baris, termasuk komentar dan baris kosong. Pecah berdasarkan tanggung jawab, pertahankan ekspor publik dan urutan aturan CSS. `npm run check:lines` memeriksa source yang tracked maupun belum tracked; dependency, hasil build, dokumentasi, dan runtime PDK terkelola dikecualikan. CI menjalankan pemeriksaan yang sama.

Vitest memakai dua worker untuk membatasi beban memori dan I/O. Timeout tes
tetap mengikuti konfigurasi yang ada.

Pilih pemeriksaan sesuai risiko. Contoh tes frontend terarah:

```powershell
npm test -w frontend -- src/features/auth/CustomerAccountModal.test.jsx
```

| Perintah                | Cakupan                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| `npm test`              | Backend lalu frontend                                                   |
| `npm run test:pdk`      | Tes script/runtime integrasi PDK                                        |
| `npm run test:e2e`      | Adapter Playwright; membutuhkan dependency/browser yang sudah terpasang |
| `npm run tree`          | Perbarui `PROJECT_TREE.md` dan snapshot hash `.project-tree.json`       |
| `npm run tree:check`    | Periksa snapshot struktur dan isi file                                  |
| `npm run privacy:audit` | Audit file sensitif menurut script project                              |
| `git diff --check`      | Periksa whitespace pada perubahan                                       |

`npm run verify:local-api` memeriksa backend 3002 dan proxy Vite 5173 yang aktif.
`npm run verify:public-content` memeriksa pemasangan route pada source dan tidak
membutuhkan server yang berjalan.
Perintah `privacy:cleanup` adalah penghapusan manual backup dan log runtime,
bukan cleanup hasil tes PDK. Jalankan hanya saat data tersebut memang boleh
dihapus; perintah itu tidak menerapkan retensi PDK.

Build dengan konfigurasi Firebase dummy di CI hanya membuktikan kompilasi.
Tes mock tidak membuktikan pengiriman SMTP, pembayaran, atau webhook nyata.
Catat perintah dan hasil yang benar-benar dijalankan; jangan memakai angka tes
dari laporan lama sebagai hasil versi saat ini. Jangan hentikan proses tes lalu
menyatakan suite lulus jika runner belum selesai dengan exit code yang jelas.

Format dan audit dependency production:

```powershell
npm run format:check
npm audit --omit=dev --audit-level=critical
```

### Cakupan pengujian

Backend mencakup antara lain:

- pricing, kupon, dan total;
- webhook Midtrans;
- idempotency dan item normalization;
- upload dan Cloudinary;
- CSP;
- loyalty/referral;
- flash sale;
- public blog filter;
- return eligibility/workflow;
- token order;
- admin claim/MFA;
- shipping quote dan webhook;
- SMTP.

Frontend mencakup antara lain:

- locale dan route;
- notification baseline;
- kuis tipe kulit;
- analytics;
- Firebase auth;
- return panel;
- flash sale UI;
- hero;
- payment storage;
- referral/loyalty;
- public content.

### CI

GitHub Actions menjalankan:

- lint;
- batas 500 baris kode dan stylesheet;
- npm audit critical untuk dependency production;
- backend tests;
- frontend tests;
- frontend production build dengan Firebase dummy.

CI tidak menggantikan test integrasi dengan Midtrans, Biteship, SMTP, Firebase,
atau browser production.

### Smoke test production

    npm run verify:production

Panduan verifikasi setelah rilis ada di
[checklist production](infrastructure/SESUDAH_DEPLOY.md). Pemeriksaan manual minimum:

- /id dan /en;
- /api/health;
- katalog dan detail produk;
- login admin;
- health admin;
- checkout sandbox/transaksi kecil;
- callback Midtrans;
- ongkir/tracking;
- email invoice;
- upload gambar;
- lacak order;
- retur;
- APK URL.

## Build dan hosting

    npm run build

Hasil berada pada frontend/dist.

Build hosting yang menyalin hasil ke backend/public:

    npm run build:hosting

Membuat ZIP public pada Windows:

    npm run zip:public

Jangan commit dist, backend/public, source map, atau ZIP deployment.

Pemetaan application root, wrapper Passenger, jenis deployment, CDN, dan rollback
ada di [runbook Rumahweb](infrastructure/RUMAHWEB_DEPLOY.md).

## Artefak dan cleanup PDK

Semua tes sekali jalan memakai `scripts/test.mjs` dan runtime PDK. Output masuk
ke `.pdk-artifacts/<bucket>/<id-run>/`, dengan marker kepemilikan dan status
proses. Direktori ini diabaikan Git dan dapat berisi hasil berhasil maupun gagal.

```powershell
npm run artifacts:plan
npm run artifacts:clean
```

Jalankan preview sebelum cleanup manual. Kebijakan saat ini ada di
[`.pdk/artifacts.json`](../.pdk/artifacts.json): umur 7 hari, maksimal tiga run
laporan, target kapasitas 500 MiB. Batas tiga berlaku untuk bucket laporan;
bucket browser mengikuti umur dan kapasitas.

Cleanup diperiksa sebelum dan sesudah tes terkelola. Tidak ada timer yang
menghapus tepat pada hari ketujuh. Tes yang lulus tidak langsung menghapus semua
buktinya. Proses dev/watch dan data permanen berada di luar lifecycle tes.

File terlindungi, profil browser berisi database/config, link/junction, lease
aktif, atau marker tidak dikenal menghentikan cleanup. Jangan menghapus lock,
marker, atau mengganti retensi untuk melewati pemeriksaan. Periksa proses dan
ikuti [standar artefak](../.pdk/standards/artifacts.md). Uji browser sebaiknya
memakai context sementara yang ditutup seluruhnya dalam teardown.

## Git dan dokumentasi

Selesaikan satu tujuan, jalankan pemeriksaan relevan, tinjau diff dan secret,
lalu stage hanya scope terkait. Commit lokal otomatis mengikuti otorisasi PDK
project dan guard yang aktif; push dan merge mempunyai izin terpisah. Kebijakan
project berada di [`AGENTS.md`](../AGENTS.md) dan
[standar Git](../.pdk/standards/git.md).

Perbarui dokumen terdekat saat mengubah perilaku:

- Batas modul/deployment: [arsitektur](ARCHITECTURE.md).
- Alur bisnis dan konsistensi: [desain sistem](SYSTEM_DESIGN.md).
- Pola UI: [panduan desain](frontend/DESIGN_SYSTEM.md).
- Endpoint, data, dan aturan akses: [referensi API](API_REFERENCE.md).
- Environment dan akun admin: [konfigurasi](CONFIGURATION.md).
- Cara penggunaan pelanggan/admin: [panduan penggunaan](USAGE.md).
- Cakupan dan fitur: [panduan project](PROJECT_GUIDE.md).

Jangan commit `.env`, service account, output build, log, upload, backup, atau
hasil tes. Riwayat yang masih berguna disimpan di Git; dokumen aktif harus
menjelaskan perilaku saat ini dan menautkan sumber implementasinya.

## Source yang di-push ke GitHub

File dan folder yang masuk repository:

| Masuk GitHub                             | Tidak masuk GitHub                       |
| ---------------------------------------- | ---------------------------------------- |
| README.md, LICENSE, docs                 | File .env dan secret                     |
| assets                                   | node_modules                             |
| frontend source dan public assets        | frontend/dist                            |
| backend source, tests, dan package files | backend/public                           |
| firebase rules dan indexes               | storage runtime dan upload pelanggan     |
| scripts dan infra operasional            | log dan backup                           |
| .github workflows                        | ZIP deployment, APK, dan AAB             |
| konfigurasi root dan lockfile            | service-account JSON dan data production |

Gunakan .gitignore sebagai perlindungan pertama, kemudian periksa git status
sebelum setiap commit. File yang pernah terlanjur masuk riwayat Git tidak hilang
hanya karena ditambahkan ke .gitignore; hapus dari riwayat dan rotasi secret
yang pernah terpublikasi.

## Troubleshooting

| Gejala                            | Kemungkinan                                        | Tindakan                                                                |
| --------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------- |
| Firebase config error saat build  | .env.local belum lengkap                           | Isi VITE_FIREBASE_*                                                     |
| Frontend lama tetap tampil        | index.html atau assets lama, cache/service worker  | Pastikan hasil dist terbaru di-upload dan buka Incognito                |
| URL APK tidak ditemukan di bundle | Source belum tertimpa atau build dari folder salah | Cari URL pada source, build ulang, lalu cari pada dist/assets           |
| API 500 setelah update            | Env/dependency/source tidak lengkap                | Periksa log dan health; install hanya jika package berubah              |
| Too many redirects                | TLS/proxy/ENFORCE_HTTPS tidak selaras              | Gunakan TLS strict dan TRUST_PROXY yang benar                           |
| Admin login ditolak               | Claim, verified email, atau MFA belum valid        | Jalankan admin:mfa doctor dan refresh token                             |
| OTP tidak masuk                   | SMTP/DNS/rate limit                                | Periksa admin health dan log provider                                   |
| Ongkir tidak tampil               | Biteship key, origin, area, atau quote             | Periksa settings/shipping dan backend log                               |
| Callback tidak mengubah order     | URL, signature, cache/challenge                    | Periksa dashboard provider dan pengecualian CDN                         |
| Cloudinary ready tetapi URL lokal | Upload Cloudinary gagal lalu fallback              | Periksa tiga env dan log                                                |
| Notifikasi push tidak muncul      | Izin browser atau VAPID                            | Periksa permission, subscription, dan HTTPS                             |
| NPROC hosting penuh               | Instance Passenger/thread atau proses akun         | Hentikan app, tutup terminal, lalu minta provider memeriksa proses akun |
| Lint gagal saat build bersamaan   | File sementara Vite berubah                        | Jalankan lint dan build berurutan                                       |
| Chunk size warning                | Bundle besar                                       | Tambah code splitting/manual chunks; bukan build failure                |

Untuk masalah setelah rilis, gunakan
[troubleshooting production](infrastructure/SESUDAH_DEPLOY.md#7-troubleshooting)
dan [masalah hosting Rumahweb](infrastructure/RUMAHWEB_DEPLOY.md#masalah-umum).
