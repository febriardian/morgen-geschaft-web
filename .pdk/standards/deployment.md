# Deployment

- Pilih target runtime lebih dahulu: static host, Node server, PHP runtime, container, Python service/batch atau native mobile. Jangan mengasumsikan semua stack perlu Docker/Kubernetes.
- Build sekali untuk artifact yang dipromosikan; pisahkan build-time client environment dan runtime server secrets. Jangan menaruh secret di image/bundle.
- CI menjalankan lint/type/test/build yang relevan; dependency terkunci. Batasi permissions job dan retention artifact CI (default 7 hari); jangan upload seluruh workspace.
- Tentukan health/readiness, logs teredaksi, resource limit, timeout dan rollback. Migration dijalankan sebagai langkah eksplisit dengan akses terpisah bila relevan.
- Preview/staging untuk memverifikasi perubahan berisiko; release/production membutuhkan izin sesuai tugas. Skill deployment menyiapkan rencana dan hasil build, tidak menyimpulkan izin publish dari permintaan review.
- Laravel: webroot public/, writable storage/cache, APP_DEBUG=false. React/web: output statis. Next.js: runtime sesuai server features. Node/Python: lifecycle proses/health. Expo: signing dan EAS/native release terpisah dari web export.
