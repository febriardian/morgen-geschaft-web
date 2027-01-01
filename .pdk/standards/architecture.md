# Architecture

- Gunakan konvensi stack dan kebutuhan domain sebagai titik awal. Mulai dengan satu deployable kecuali kebutuhan independensi deployment sudah nyata.
- Pisahkan boundary I/O (HTTP, filesystem, DB, queue) dari aturan yang perlu diuji terisolasi. Dependency injection cukup melalui argumen/konstruktor; container tidak wajib.
- Tentukan ownership data dan kontrak modul. Ekspor API kecil; hindari circular dependencies serta modul `utils` tanpa domain yang jelas.
- Laravel: controllers tipis bila kompleksitas menuntut; model/Eloquent, policies, form requests dan jobs sesuai fungsi. Jangan wajibkan repository di atas setiap model.
- React: komponen dan hooks dekat feature; state lokal dahulu. Next.js: server components default, client boundary hanya untuk interaksi/browser API. Expo: pertahankan router dan lifecycle native.
- Node: modul ESM, boundary transport terpisah bila perlu. Python: package yang bisa diimpor; eksperimen ML terpisah dari pipeline reusable. Web statis: native modules, tanpa bundler bila tidak dibutuhkan.
- ADR pendek cukup berisi konteks, keputusan, alternatif bermakna dan konsekuensi. Buat hanya untuk keputusan mahal dibalik.
- Kriteria review: alur dependency dapat dijelaskan, perubahan lokal tetap lokal, kontrak error jelas, tidak ada layer yang hanya meneruskan panggilan.
