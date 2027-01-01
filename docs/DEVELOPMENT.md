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
[panduan environment](PROJECT_GUIDE.md#8-konfigurasi-environment).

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
npm test -w frontend
npm test -w backend
npm run build
```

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
- Endpoint, data, dan environment: [panduan teknis](PROJECT_GUIDE.md).

Jangan commit `.env`, service account, output build, log, upload, backup, atau
hasil tes. Riwayat yang masih berguna disimpan di Git; dokumen aktif harus
menjelaskan perilaku saat ini dan menautkan sumber implementasinya.
