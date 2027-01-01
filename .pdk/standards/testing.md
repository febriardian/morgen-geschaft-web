# Testing

- Pilih test dari risiko: unit untuk logika, integration untuk boundary nyata, end-to-end untuk alur utama. Test perilaku/kontrak, bukan struktur private atau salinan implementasi.
- Gunakan fixture sintetis dan database test terpisah. Jangan jalankan migration destruktif terhadap URL/database yang belum diverifikasi sebagai test.
- Jalankan unit terdekat dahulu, kemudian integration/build sesuai dampak. Laporkan perintah, exit status dan pemeriksaan yang belum berjalan.
- Test keselamatan CLI meliputi dry-run, path traversal, collision, symlink/junction, lease aktif/ambigu, permission failure dan tidak terjadinya penghapusan parsial saat preflight gagal.
- Browser: context/profile baru per run, tutup browser/child process dalam finally/teardown. Screenshot/video hanya saat failure atau kebutuhan eksplisit; trace on-first-retry/retain-on-failure.
- Arahkan report, cache, log dan temporary ke `PDK_ARTIFACT_DIR`. Lifecycle dan perlindungan ada di standar `artifacts` bila dipilih.
- Jangan menyembunyikan flaky test dengan retry tanpa batas. Pertahankan bukti failure terbaru dalam retensi, perbaiki sumber nondeterminism.
- Runner PDK hanya untuk command foreground yang menunggu seluruh subprocess selesai. Watch mode, dev server dan daemon bukan test sekali jalan; jalankan terpisah dan jangan tandai selesai sebelum semua proses ditutup.
