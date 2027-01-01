# Performance

- Nyatakan gejala dan budget relevan: p95 latency, throughput, query count, bundle size, memory, startup, training time atau biaya inference. Ukur baseline pada data sintetis representatif.
- Profilkan bottleneck sebelum caching, parallelism atau perubahan algoritma. Rekam environment, ukuran input dan cara reproduksi.
- Batasi query/N+1, pagination, payload, memory growth, event-loop blocking dan resource yang tidak ditutup.
- Web: ukur network dan rendering; kurangi client bundle serta kerja rerender yang terbukti mahal. Mobile: cek startup, list virtualization dan lifecycle subscription.
- ML: bedakan biaya I/O, preprocessing dan compute; catat seed dan hardware; jangan mengubah evaluasi untuk membuat angka tampak lebih baik.
- Bandingkan hasil dengan baseline dan test correctness. Hentikan optimasi bila kompleksitas lebih besar daripada manfaat terukur.
