# Database management

- Tentukan owner schema, engine, timezone dan tipe ID. Tambahkan constraint/not-null/foreign key serta index berdasarkan invariants dan query nyata.
- Migration versioned dan direview, terpisah dari startup aplikasi. Gunakan expand/migrate/contract untuk perubahan breaking; dokumentasikan restore/rollback dan potensi lock.
- Verifikasi target environment dan backup yang dapat direstore sebelum operasi destruktif. Seed development/test memakai data sintetis; fixture permanen bukan artefak sementara.
- Transaksi membungkus invariants; hindari network call panjang di transaksi. Tangani concurrency dengan constraint/locking yang tepat, bukan hanya cek sebelum insert.
- Bind parameter; batasi pagination dan jumlah row; ukur query plan/N+1 sebelum optimasi. PII tidak masuk log SQL.
- Credentials berbeda untuk runtime, migration dan reporting bila relevan. Jangan menjalankan audit yang memodifikasi database tanpa scope/izin jelas.
- ML: raw dataset immutable, provenance/version/split dicatat; model registry dan checkpoint penting disimpan permanen di luar cleanup. Dataset besar tidak perlu masuk Git; gunakan storage/versioning yang dipilih project.
