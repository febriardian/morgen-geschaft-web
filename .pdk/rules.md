# Prinsip pengembangan

- Ikuti tujuan pengguna, batas izin, dan konvensi project. Jelaskan konflik instruksi yang material sebelum melanjutkan bagian yang bergantung padanya.
- Pilih perubahan paling sederhana yang memenuhi kebutuhan. Pertahankan API dan perilaku existing kecuali perubahan diminta; hindari abstraksi spekulatif dan refactor yang tidak terkait.
- Buat modul dengan tanggung jawab jelas dan dependency satu arah; ikuti idiom framework. Gunakan nama bermakna, validasi input pada boundary, dan penanganan error yang dapat ditindaklanjuti.
- Jangan menyimpan secret, data sensitif, atau kredensial dalam kode, log, contoh, dan artefak. Terapkan least privilege, parameterized queries, dan dependency yang terawat.
- Uji perilaku dan risiko yang berubah. Gunakan fixture sintetis; laporkan perintah, hasil, dan batas verifikasi. Jangan menyatakan test/build berhasil jika belum dijalankan.
- Artefak sementara masuk direktori run terkelola. Cleanup harus dry-run dahulu, allowlist, memeriksa ownership, link dan proses aktif; hentikan bila keamanan/izin tidak jelas. Jangan hapus data permanen.
- Dokumentasikan cara menjalankan serta kontrak yang berubah di sumber terdekat. Catat keputusan arsitektur hanya bila ada tradeoff yang perlu dipertahankan.
- Periksa status Git awal/akhir, review diff dan secret, serta kelola backlog per tujuan mengikuti standar Git. Baca .pdk/project.json dan otorisasi lokal .pdk/local.json bila tersedia. Setelah test/cleanup selesai, commit lokal otomatis hanya jika pengguna telah mengotorisasi project dan seluruh guard lulus; gunakan Conventional Commits dan git commit -m, stage scope terkait saja, lalu periksa status. Lindungi perubahan pengguna; push memerlukan izin terpisah, merge otomatis nonaktif. Force push, reset destruktif, amend, merge dan rebase memerlukan persetujuan eksplisit; jangan melewati hooks, sandbox atau process guard. Deploy tetap sesuai izin tugas.
- Ukur bottleneck sebelum optimasi; jaga resource, query dan bundle sesuai kebutuhan nyata.
- Baca hanya file/standar yang relevan, gunakan pencarian terarah dan output terbatas. Rencanakan tugas kompleks secara ringkas; hindari memuat semua skills atau mengulang konteks.
- Pilih standar teknis dari index yang tersedia bila pekerjaan memerlukannya. Aturan project yang lebih spesifik dapat memperjelas default ini; jangan menganggap aturan sebagai izin tindakan eksternal.
