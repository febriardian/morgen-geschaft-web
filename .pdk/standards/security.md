# Security

- Petakan entrypoint, trust boundary, data sensitif dan authorization sebelum perubahan berisiko. Validasi tipe, panjang, ukuran dan nilai pada boundary server.
- Verifikasi authorization pada setiap operasi objek; jangan mengandalkan UI. Gunakan library autentikasi/kriptografi mapan dan konfigurasi aman.
- Gunakan parameterized queries/ORM bindings, output encoding sesuai konteks, proteksi CSRF untuk cookie session, dan cookie HttpOnly/Secure/SameSite sesuai deployment.
- Cegah SSRF dan traversal dengan parsing/canonicalization dan allowlist tujuan. Jangan menyisipkan input ke shell; gunakan executable + argumen, `shell: false`.
- Secret melalui environment/secret manager; contoh hanya kosong atau nilai sintetis. Variabel client VITE_, NEXT_PUBLIC_, EXPO_PUBLIC_ bersifat publik.
- Jangan log token, cookies, password, request body sensitif, dataset privat, atau key. Screenshot/trace bisa memuat informasi sensitif; akses dan retensinya harus dibatasi.
- Periksa dependency advisories dari sumber resmi saat review; bedakan temuan terkonfirmasi dan asumsi. Jangan melakukan exploit ke sistem nyata sebagai bagian review biasa.
- Terapkan least privilege, batas upload/request, timeout, dan rate limiting bila entrypoint membutuhkannya. Catat temuan dengan lokasi, dampak, bukti aman dan perbaikan prioritas.
