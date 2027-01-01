# Test artifact management

## Ownership dan layout

Hanya `.pdk-artifacts/<bucket>/<timestamp-uuid>/` yang dikelola. Bucket project terdaftar di `.pdk/artifacts.json`: reports, browser, cache, logs, tmp sesuai preset. Root memakai `.pdk-root.json`; setiap run memakai `.pdk-run.json`. Jangan membuat marker pada data lama atau memindahkan data permanen ke run agar bisa dihapus.

`node .pdk/artifacts.mjs run reports -- node --test` membuat run aktif dan environment `PDK_ARTIFACT_DIR`, TMP/TEMP/TMPDIR, XDG_CACHE_HOME, PYTHONPYCACHEPREFIX. Konfigurasi framework harus memakai environment ini untuk outputnya; runner tidak dapat mengintersep path hardcoded.

## Lifecycle

1. Sebelum run: periksa konfigurasi dan cleanup run selesai sesuai retensi/budget.
2. Saat run: marker state active dengan PID pemilik dan child. State starting disimpan sebelum spawn, lalu running dengan PID child; artefak masuk run tersebut. Proses lain/cleanup ditolak saat ada run aktif.
3. Setelah foreground command serta semua child selesai: marker complete, cleanup sesuai kebijakan. Exit code test dipertahankan; kegagalan cleanup dilaporkan sebagai error.
4. Crash, spawn failure atau interrupt: lease tetap aktif. `recover RUN_ID` default dry-run; `--apply` hanya jika PID pemilik dan child yang terdaftar terbukti tidak ada. PID hidup/akses ditolak berarti stop. State starting berarti status child belum pasti dan recovery otomatis ditolak; perlu inspeksi manual. PID reuse bisa menunda recovery secara konservatif. Child yang sengaja detach atau daemon tidak didukung; foreground command wajib menunggu semua descendant selesai.

## Retensi dan kapasitas

Default 7 hari; maksimal 3 laporan terbaru. Laporan yang berumur 7 hari tetap kedaluwarsa, termasuk tiga terbaru. Untuk bucket lain batas umur berlaku. Jika total masih di atas 500 MiB, run selesai paling lama dihapus sampai target tercapai; tiga laporan adalah batas maksimum, bukan minimum yang dilindungi. Satu run besar dapat dihapus seluruhnya, termasuk laporan yang baru selesai. Target tidak membatasi puncak pemakaian saat proses aktif: konfigurasi framework harus mengurangi trace/video dan ukuran log.

Konfigurasi dapat mengubah retentionDays (1–365), keepLatestReports (1–3) dan targetBytes (positif). Root cleanup tetap hardcoded, tidak dapat diganti ke lokasi arbitrary. Entry tidak dikenal menyebabkan stop, bukan dianggap sampah.

## Batas keselamatan

- `cleanup` default dry-run; `cleanup --apply` adalah persetujuan penghapusan untuk kebijakan project yang sudah direview. Runner memberi cleanup otomatis hanya pada direktori yang diciptakannya.
- Tolak link/junction di seluruh komponen path, hardlink, special files, marker rusak, lease tidak pasti, izin gagal, file read-only, tree yang berubah, dan operasi bersamaan. Periksa semua run dan akses file/direktori sebelum mulai menghapus. POSIX juga memeriksa UID pemilik.
- Database (*.db, *.sqlite*, *.sql), key, model/dataset permanen, folder config/dependency/fixture tidak boleh ada di run; deteksi menghentikan seluruh cleanup. SQLite profil browser tertentu juga ditolak secara konservatif. Gunakan browser context ephemeral tanpa persistent profile bila memungkinkan; jangan menambah pengecualian global untuk menghapusnya.
- Jangan daftar `.next`, `node_modules`, `vendor`, `.venv`, `storage`, `.expo`, dataset, atau cache pengguna sebagai target rekursif. Gunakan direktori output terpisah atau perintah clean native yang direview untuk cache build di luar PDK.
- Cleanup tidak memakai recursive rm. Delete file reguler satu per satu, marker terakhir, kemudian direktori kosong; periksa identitas ulang. Filesystem errors selalu menghentikan operasi. IO failure setelah penghapusan dimulai bisa menghasilkan cleanup parsial; jangan retry membabi buta.
- Lock tertinggal (`.operation.lock`) perlu inspeksi manual: pastikan PID tidak hidup dan tidak ada proses runner sebelum menghapus file lock yang tepat. Jangan hapus run atau lock untuk melewati pemeriksaan proses aktif.
- Workspace lokal harus tepercaya dan tidak dimutasi aktor lain. Node API portable tidak memberi jaminan atomic dirfd/no-follow terhadap serangan race lokal atau semua jenis mount/reparse khusus. fs.access juga bukan bukti hak delete ACL Windows; operasi yang ditolak OS langsung berhenti dan mungkin meninggalkan cleanup parsial. Bila ACL/storage tidak dipahami atau sedang diubah pihak lain, jangan jalankan --apply; pertahankan dry-run dan lakukan review izin dahulu.
