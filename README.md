<div align="center">
  <img src="./assets/logo.webp" alt="Logo Morgen Geschäft" width="112" />

# Morgen Geschäft Web

**Storefront e-commerce bilingual dengan pembayaran, pengiriman, loyalty, referral, chatbot AI, retur, dan panel administrasi.**

[Website](https://morgengeschaft.com/id) · [English](https://morgengeschaft.com/en) · [Dokumentasi](docs/README.md) · [Lisensi MIT](LICENSE)

![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=162B45)
![Vite 7](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Node.js 22](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![Express 4](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=162B45)
![License](https://img.shields.io/badge/License-MIT-F28C28)

</div>

---

## Tentang project

Morgen Geschäft adalah storefront e-commerce bilingual untuk produk perawatan
diri. Repository ini berisi React SPA, Express API, integrasi layanan, dan panel
admin dalam dua npm workspace: `frontend` dan `backend`.

Fitur utama mencakup katalog, keranjang, checkout Midtrans, pengiriman Biteship,
akun OTP email, loyalty/referral, retur, ulasan, artikel, notifikasi, serta GESA.
Panel admin menangani operasi toko dan undangan akses beberapa admin.
Source Android berada di repository terpisah; website menyediakan tautan APK.

## Menjalankan secara lokal

Gunakan Node.js 22 atau lebih baru. Dari root repository:

```powershell
npm ci
Copy-Item frontend/.env.example frontend/.env.local
Copy-Item backend/.env.example backend/.env
```

Salin template hanya pada setup awal, lalu isi konfigurasi yang diperlukan.
Jangan menimpa environment yang sudah diisi atau memasukkan secret ke Git.

```powershell
npm run dev:full
```

| Komponen        | Alamat                |
| --------------- | --------------------- |
| Frontend Vite   | http://127.0.0.1:5173 |
| Backend Express | http://127.0.0.1:3002 |

Jika backend sudah dikelola PM2, jalankan frontend saja dengan
`npm run dev:frontend`. Jangan jalankan backend kedua pada port yang sama.
Detailnya ada di [setup lokal](docs/infrastructure/LOCAL_SETUP.md) dan
[referensi environment](docs/CONFIGURATION.md#konfigurasi-environment).

## Perintah utama

| Perintah                | Fungsi                                       |
| ----------------------- | -------------------------------------------- |
| `npm run lint`          | Pemeriksaan source                           |
| `npm test`              | Tes backend lalu frontend melalui PDK        |
| `npm run build`         | Build frontend ke `frontend/dist`            |
| `npm run build:hosting` | Build dan salin frontend ke `backend/public` |
| `npm run tree`          | Perbarui inventaris dan snapshot project     |
| `npm run tree:check`    | Verifikasi inventaris dan snapshot           |

Workflow pengujian dan retensi artefak dijelaskan di
[DEVELOPMENT.md](docs/DEVELOPMENT.md). Panduan build, deployment, dan rollback
tersedia di [runbook Rumahweb](docs/infrastructure/RUMAHWEB_DEPLOY.md).

## Dokumentasi

Mulai dari [indeks dokumentasi](docs/README.md).

| Panduan                                     | Isi                                                |
| ------------------------------------------- | -------------------------------------------------- |
| [Arsitektur](docs/ARCHITECTURE.md)          | Modul, akses data, integrasi, dan deployment       |
| [Desain sistem](docs/SYSTEM_DESIGN.md)      | OTP, checkout, pembayaran, reward, dan akses admin |
| [Desain UI](docs/frontend/DESIGN_SYSTEM.md) | Warna, tipografi, radius, form, dan interaksi      |
| [Panduan project](docs/PROJECT_GUIDE.md)    | Gambaran project, cakupan, dan fitur               |
| [Panduan penggunaan](docs/USAGE.md)         | Belanja, akun pelanggan, panel admin, dan APK      |
| [Konfigurasi](docs/CONFIGURATION.md)        | Environment, Firebase, akun admin, dan layanan     |
| [Referensi API](docs/API_REFERENCE.md)      | Endpoint, payload, model data, dan aturan akses    |
| [Pengembangan](docs/DEVELOPMENT.md)         | Setup, test, build, artefak, dan Git               |
| [Struktur project](PROJECT_TREE.md)         | Inventaris yang dihasilkan dari workspace          |

## Pengembangan dan keamanan

Panduan kerja tersedia di [DEVELOPMENT.md](docs/DEVELOPMENT.md).
Pelaporan kerentanan mengikuti [SECURITY.md](SECURITY.md).

## Lisensi

Project menggunakan [MIT License](LICENSE).
