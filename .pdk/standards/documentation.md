# Documentation

- README menjelaskan tujuan, prasyarat, setup, environment tanpa secret, test/build, dan entrypoint. Referensikan sumber lain; jangan salin isi yang sama ke banyak file.
- Kontrak publik mencakup input/output, error, efek samping dan contoh minimal. Perbarui dokumen bersamaan dengan perubahan perilaku.
- Keputusan mahal dibalik memakai ADR singkat; perubahan rutin tidak butuh dokumen baru.
- Runbook operasi mencakup health check, migration, backup/restore, rollback dan penanganan insiden sesuai kebutuhan.
- Cantumkan batas validasi: scaffold belum diinstal, test belum berjalan, atau platform belum diverifikasi. Gunakan link relatif yang tetap valid di snapshot project.
