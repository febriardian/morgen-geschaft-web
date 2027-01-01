# Dokumentasi Morgen Geschäft

Indeks panduan teknis project. Ringkasan dan cara mulai ada di
[README root](../README.md); workflow kerja ada di
[DEVELOPMENT.md](DEVELOPMENT.md).

## Arsitektur dan pengembangan

| Dokumen                              | Isi                                                       |
| ------------------------------------ | --------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)   | Batas modul, akses data, layanan, dan deployment          |
| [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) | Alur OTP, checkout, pembayaran, reward, dan akses admin   |
| [PROJECT_GUIDE.md](PROJECT_GUIDE.md) | Gambaran project, cakupan, fitur, dan struktur repository |
| [USAGE.md](USAGE.md)                 | Penggunaan pelanggan, panel admin, dan distribusi APK     |
| [CONFIGURATION.md](CONFIGURATION.md) | Prasyarat, environment, Firebase/admin, dan layanan       |
| [API_REFERENCE.md](API_REFERENCE.md) | Model data, endpoint, contoh payload, dan keamanan        |
| [DEVELOPMENT.md](DEVELOPMENT.md)     | Setup, test, build, artefak PDK, dan workflow Git         |

## Frontend

| Dokumen                                | Isi                                                    |
| -------------------------------------- | ------------------------------------------------------ |
| [Desain UI](frontend/DESIGN_SYSTEM.md) | Warna, tipografi, radius, komponen, dan pola interaksi |
| [SEO](frontend/SEO.md)                 | Routing, metadata crawler, dan sitemap                 |

## Integrasi

| Dokumen                        | Isi                                                      |
| ------------------------------ | -------------------------------------------------------- |
| [Email](integrations/EMAIL.md) | SMTP, OTP, undangan, invoice, dan pemeriksaan pengiriman |
| [GESA](integrations/GESA.md)   | Pengetahuan chatbot dan cara memperbaruinya              |

## Infrastruktur dan rilis

| Dokumen                                                 | Isi                              |
| ------------------------------------------------------- | -------------------------------- |
| [SETUP.md](infrastructure/SETUP.md)                     | Pembagian lingkungan dan operasi |
| [LOCAL_SETUP.md](infrastructure/LOCAL_SETUP.md)         | Pengembangan lokal Windows       |
| [RUMAHWEB_DEPLOY.md](infrastructure/RUMAHWEB_DEPLOY.md) | Deployment dan rollback cPanel   |
| [SEBELUM_DEPLOY.md](infrastructure/SEBELUM_DEPLOY.md)   | Checklist persiapan rilis        |
| [SESUDAH_DEPLOY.md](infrastructure/SESUDAH_DEPLOY.md)   | Verifikasi setelah rilis         |

## Dokumen pada root repository

| Dokumen                               | Alasan berada di root                      |
| ------------------------------------- | ------------------------------------------ |
| [README.md](../README.md)             | Halaman masuk repository dan setup singkat |
| [SECURITY.md](../SECURITY.md)         | Kebijakan pelaporan keamanan               |
| [LICENSE](../LICENSE)                 | Lisensi source                             |
| [AGENTS.md](../AGENTS.md)             | Instruksi kerja agent untuk workspace      |
| [PROJECT_TREE.md](../PROJECT_TREE.md) | Inventaris yang dihasilkan script project  |

Simpan detail implementasi di `docs/` sesuai topik. Instruksi dan konfigurasi
tool tetap pada lokasi yang dipakai tool tersebut, termasuk `.pdk/`.
Perbarui tautan dan jalankan `npm run tree` setelah memindahkan dokumen.
