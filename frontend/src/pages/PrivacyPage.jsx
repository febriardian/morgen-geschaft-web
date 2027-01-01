import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { useLocale } from "../i18n/LocaleContext.jsx";
import { LanguageSwitcher } from "../components/shared/LanguageSwitcher.jsx";

export function PrivacyPage() {
  const navigate = useNavigate();
  const { locale, route } = useLocale();
  const isEnglish = locale === "en";
  usePageMeta(
    isEnglish ? "Privacy Policy" : "Kebijakan Privasi",
    isEnglish
      ? "Privacy and customer-data protection policy for Morgen Geschäft."
      : "Kebijakan privasi dan perlindungan data pelanggan Morgen Geschäft."
  );

  const sections = isEnglish
    ? [
        {
          title: "1. Information We Collect",
          content: `When you place an order or contact us, we may collect:
• Full name
• Phone or WhatsApp number
• Email address
• Shipping address
• Order history, including transaction ID, purchased products, and payment total
• Claim and return details, including selected items, explanations, evidence photos, and resolution history

We do not store credit-card details or complete payment credentials. Payments are processed by Midtrans using its applicable security controls.`,
        },
        {
          title: "2. How We Use Information",
          content: `We use the information you provide to:
• Process and confirm orders
• Deliver products to the correct address
• Contact you about order status
• Improve our services

We do not sell or rent your personal information for third-party commercial marketing.`,
        },
        {
          title: "3. Data Storage",
          content:
            "Order and claim data is stored in Firebase Firestore. Uploaded product, review, and claim images may be stored through Cloudinary or the store's fallback storage. Access to claim records is limited to authorized Morgen Geschäft personnel and the customer verification flow.",
        },
        {
          title: "4. Cookies and Local Storage",
          content: `The website may use browser local storage to remember:
• Shopping-cart contents
• Order IDs used by the tracking feature
• Wishlist preferences
• Your selected website language
• Skin-quiz answers and result, only when you explicitly choose to save them

Skin-quiz answers are processed in your browser and are not sent to our server. This browser data is stored on your device.`,
        },
        {
          title: "5. Security",
          content:
            "We take reasonable measures to protect personal information. Production traffic is intended to use HTTPS encryption. No system is completely secure, so do not share your order ID or verification information with untrusted parties.",
        },
        {
          title: "6. Your Rights",
          content: `You may ask us to:
• Explain which personal information we hold about you
• Correct inaccurate information
• Delete eligible personal information
• Answer questions or concerns about its use

Contact morgengeschaft@gmail.com to submit a request.`,
        },
        {
          title: "7. Policy Updates",
          content:
            "We may update this Privacy Policy when our services or legal requirements change. The latest version will be published on this page.",
        },
        {
          title: "8. Contact",
          content: `For privacy questions, contact:
Morgen Geschäft
Email: morgengeschaft@gmail.com
WhatsApp: 0896-0172-5019`,
        },
      ]
    : [
        {
          title: "1. Data yang Kami Kumpulkan",
          content: `Saat kamu melakukan pembelian atau menghubungi kami, kami dapat mengumpulkan informasi berikut:
• Nama lengkap
• Nomor telepon/WhatsApp
• Alamat email
• Alamat pengiriman
• Riwayat pesanan (ID transaksi, produk yang dibeli, total pembayaran)
• Data komplain/retur (produk yang diajukan, penjelasan, foto bukti, dan riwayat penyelesaian)

Kami tidak menyimpan informasi kartu kredit atau detail pembayaran lengkap. Semua transaksi diproses oleh Midtrans menggunakan kontrol keamanan yang berlaku.`,
        },
        {
          title: "2. Cara Kami Menggunakan Data",
          content: `Data yang kamu berikan digunakan untuk:
• Memproses dan mengonfirmasi pesananmu
• Mengirimkan produk ke alamat yang benar
• Menghubungi kamu terkait status pesanan
• Meningkatkan layanan kami

Kami tidak menjual atau menyewakan data pribadimu untuk pemasaran komersial pihak ketiga.`,
        },
        {
          title: "3. Penyimpanan Data",
          content:
            "Data pesanan dan komplain disimpan di Firebase Firestore. Foto produk, ulasan, dan bukti komplain dapat disimpan melalui Cloudinary atau penyimpanan fallback toko. Akses catatan komplain dibatasi untuk personel Morgen Geschäft yang berwenang dan alur verifikasi pelanggan.",
        },
        {
          title: "4. Cookie dan Penyimpanan Lokal",
          content: `Website dapat menggunakan penyimpanan lokal browser untuk menyimpan:
• Isi keranjang belanja
• Riwayat ID pesanan untuk fitur pelacakan
• Preferensi wishlist
• Bahasa website yang dipilih
• Jawaban dan hasil kuis tipe kulit, hanya jika kamu memilih untuk menyimpannya

Jawaban kuis diproses di browser dan tidak dikirim ke server kami. Data browser tersebut tersimpan di perangkatmu.`,
        },
        {
          title: "5. Keamanan",
          content:
            "Kami melakukan langkah yang wajar untuk menjaga keamanan data pribadi. Lalu lintas produksi direncanakan memakai enkripsi HTTPS. Tidak ada sistem yang sepenuhnya aman, sehingga jangan membagikan ID pesanan atau informasi verifikasi kepada pihak yang tidak dipercaya.",
        },
        {
          title: "6. Hak Pengguna",
          content: `Kamu dapat meminta kami untuk:
• Menjelaskan data pribadi yang kami simpan
• Memperbaiki data yang tidak akurat
• Menghapus data yang memenuhi syarat untuk dihapus
• Menjawab pertanyaan atau keberatan terkait penggunaannya

Hubungi morgengeschaft@gmail.com untuk mengajukan permintaan.`,
        },
        {
          title: "7. Perubahan Kebijakan",
          content:
            "Kami dapat memperbarui Kebijakan Privasi ketika layanan atau ketentuan hukum berubah. Versi terbaru akan dipublikasikan pada halaman ini.",
        },
        {
          title: "8. Kontak",
          content: `Untuk pertanyaan terkait privasi, hubungi:
Morgen Geschäft
Email: morgengeschaft@gmail.com
WhatsApp: 0896-0172-5019`,
        },
      ];

  return (
    <div
      style={{ fontFamily: "'Work Sans', sans-serif", background: "#F6F1E7", minHeight: "100vh" }}
    >
      <header
        style={{
          borderBottom: "1px solid #E3DCC9",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <button
          onClick={() => navigate(route("home"))}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <ChevronRight size={16} color="#1F2E22" style={{ transform: "rotate(180deg)" }} />
          <span style={{ fontFamily: "'Fraunces', serif", fontSize: "20px", color: "#173B5E" }}>
            Morgen Geschäft
          </span>
        </button>
        <LanguageSwitcher />
      </header>
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "42px 32px" }}>
        <h1
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "32px",
            color: "#162B45",
            marginBottom: "8px",
          }}
        >
          {isEnglish ? "Privacy Policy" : "Kebijakan Privasi"}
        </h1>
        <p style={{ fontSize: "13px", color: "#A39E8E", marginBottom: "32px" }}>
          {isEnglish ? "Last updated: July 30, 2026" : "Terakhir diperbarui: 30 Juli 2026"}
        </p>
        {sections.map((section) => (
          <div key={section.title} style={{ marginBottom: "28px" }}>
            <h2
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "18px",
                color: "#162B45",
                marginBottom: "10px",
              }}
            >
              {section.title}
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "#4A4540",
                lineHeight: 1.8,
                whiteSpace: "pre-line",
              }}
            >
              {section.content}
            </p>
          </div>
        ))}
      </div>
      <footer
        style={{
          borderTop: "1px solid #E3DCC9",
          padding: "20px 32px",
          textAlign: "center",
          fontSize: "13px",
          color: "#A39E8E",
        }}
      >
        © {new Date().getFullYear()} Morgen Geschäft. All rights reserved.
        <span style={{ margin: "0 8px" }}>·</span>
        <button
          onClick={() => navigate(route("terms"))}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#4C6354",
            fontSize: "13px",
          }}
        >
          {isEnglish ? "Terms & Conditions" : "Syarat & Ketentuan"}
        </button>
      </footer>
    </div>
  );
}
