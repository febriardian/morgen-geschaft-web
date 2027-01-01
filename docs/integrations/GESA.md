# GESA — Asisten Chatbot

GESA (Geschäft Assistant) adalah chatbot CS bertenaga Gemini. Prompt-nya dibangun
otomatis dari 3 sumber di `backend/src/services/gesaPrompt.js`:

1. **Produk & kupon** — live dari Firestore (`products`, `coupons`).
2. **Pengetahuan statis** — `backend/src/services/gesaKnowledge.js` (bilingual):
   cara pesan, pembayaran, ongkir, lacak, retur, keaslian, cara pakai skincare,
   glosarium bahan, penyimpanan, reseller.
3. **Pengetahuan dinamis** — koleksi Firestore **`gesa_knowledge`** yang bisa
   Anda tambah/edit sendiri tanpa ubah kode.

Prompt di-cache 5 menit. Setelah edit kode/knowledge, **restart backend**
(`npm run backend:restart`) atau tunggu cache kedaluwarsa.

---

## Menambah jawaban baru (tanpa coding)

Kalau GESA belum bisa menjawab suatu pertanyaan, tambahkan dokumen ke koleksi
Firestore **`gesa_knowledge`** (lewat Firebase Console → Firestore → koleksi
`gesa_knowledge` → Add document):

| Field        | Wajib | Contoh                                                                                                 |
| ------------ | :---: | ------------------------------------------------------------------------------------------------------ |
| `question`   |  ✅   | "Apakah bisa bayar di tempat (COD)?"                                                                   |
| `answer`     |  ✅   | "Saat ini pembayaran lewat Midtrans (VA, e-wallet, QRIS, kartu). COD belum tersedia di website."       |
| `questionEn` |   –   | "Do you offer cash on delivery?"                                                                       |
| `answerEn`   |   –   | "For now payment is via Midtrans (VA, e-wallet, QRIS, cards). COD isn't available on the website yet." |
| `active`     |   –   | `true` (default). Set `false` untuk menonaktifkan sementara.                                           |
| `order`      |   –   | angka untuk urutan (kecil = duluan)                                                                    |

- Kalau `questionEn`/`answerEn` kosong, GESA memakai versi Indonesia untuk kedua bahasa.
- Perubahan aktif setelah cache 5 menit (atau restart backend).

## Mengubah pengetahuan statis

Edit `backend/src/services/gesaKnowledge.js` (dua blok: `KNOWLEDGE_ID` dan
`KNOWLEDGE_EN`). Cocok untuk info yang jarang berubah. Restart backend setelahnya.

## Tips menulis jawaban

- Singkat, gaya WhatsApp, tanpa markdown (GESA memang diinstruksikan begitu).
- Jangan janjikan hasil pasti / klaim medis — pakai kata "membantu".
- Untuk hal sensitif (refund, komplain berat), biarkan GESA mengeskalasi ke CS
  (aturan eskalasi sudah ada di prompt).
