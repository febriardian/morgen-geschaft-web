# Code quality

- Gunakan formatter/linter idiomatis dan satu konfigurasi otoritatif per bahasa. Integrasi existing mengikuti konfigurasi yang ada; merge manual setelah dry-run.
- Fungsi menyatakan intent, efek samping terlihat, nilai default eksplisit. Hindari boolean parameter yang mengaburkan perilaku; gunakan opsi bernama bila diperlukan.
- Jangan menangkap error tanpa penanganan. Bedakan kesalahan input, dependency, dan bug; jangan bocorkan stack/secret ke pengguna.
- Gunakan types pada boundary dan data bersama; hindari casting untuk membungkam error. Docstring/JSDoc menjelaskan kontrak yang tidak tampak dari nama.
- Dependency baru membutuhkan manfaat konkret dibanding standard library dan biaya pemeliharaan yang jelas. Lockfile dicommit setelah instalasi yang disetujui.
- Hapus dead code yang terbukti tidak dipakai; jangan gabungkan refactor luas dengan perbaikan kecil.
- Gate minimum: format/lint, type check bila digunakan, test perilaku terdampak. Tidak perlu angka coverage universal atau batas panjang fungsi arbitrer.
