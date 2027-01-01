import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { useLocale } from "../i18n/LocaleContext.jsx";
import { LanguageSwitcher } from "../components/shared/LanguageSwitcher.jsx";

export function TermsPage() {
  const navigate = useNavigate();
  const { locale, route } = useLocale();
  const isEnglish = locale === "en";
  usePageMeta(
    isEnglish ? "Terms & Conditions" : "Syarat & Ketentuan",
    isEnglish
      ? "Terms for using Morgen Geschäft services."
      : "Syarat dan ketentuan penggunaan layanan Morgen Geschäft."
  );

  const sections = isEnglish
    ? [
        {
          title: "1. General Terms",
          content:
            "By using the Morgen Geschäft website or placing an order, you agree to these Terms & Conditions. We may update the terms when our services, operations, or legal requirements change.",
        },
        {
          title: "2. Products",
          content:
            "We aim to provide authentic products and accurate product information. Product photos may look slightly different because of lighting, packaging updates, or screen settings. Always read the label and product instructions before use.",
        },
        {
          title: "3. Orders and Payment",
          content: `• An order is confirmed after payment is successfully verified
• Available payment methods are displayed during checkout and processed through Midtrans
• Listed prices exclude shipping unless clearly stated otherwise
• We may reject or cancel transactions reasonably suspected of fraud or misuse`,
        },
        {
          title: "4. Shipping",
          content: `• Orders are normally processed within one business day after payment confirmation
• Delivery times are estimates and depend on the selected courier and destination
• Courier delays and force-majeure events may be outside our control
• Customers must provide a complete and accurate shipping address`,
        },
        {
          title: "5. Returns",
          content: `A return request may be reviewed when:
• An item arrives damaged, leaking, expired, or unfit for use
• The item or quantity differs from the confirmed order
• Another verified seller error occurred

Submit the claim through Track Order within 72 hours after delivery, select the affected items, explain the issue, and upload 1–3 evidence photos. Change-of-mind or choosing the wrong product is not eligible. Do not send an item back until admin approval and return instructions appear in the claim. Refunds are reviewed first and are not issued automatically.`,
        },
        {
          title: "6. Order Cancellation",
          content:
            "An order can generally be cancelled only before packing or fulfilment begins. Eligible refunds are returned through the applicable payment process and may require several business days.",
        },
        {
          title: "7. Product Use and Responsibility",
          content:
            "Skincare results vary by person. Follow product instructions, check ingredient lists, and perform a patch test when appropriate. Stop using a product and seek qualified advice if you experience a concerning reaction.",
        },
        {
          title: "8. Governing Law",
          content:
            "These Terms & Conditions are governed by the laws of the Republic of Indonesia. We will first try to resolve disputes through good-faith communication.",
        },
        {
          title: "9. Contact",
          content: `Morgen Geschäft
Email: morgengeschaft@gmail.com
WhatsApp: 0896-0172-5019
Business hours: Monday–Friday 07:00–22:00 WIB, Saturday–Sunday 07:00–24:00 WIB`,
        },
      ]
    : [
        {
          title: "1. Ketentuan Umum",
          content:
            "Dengan menggunakan website Morgen Geschäft atau melakukan pemesanan, kamu menyetujui Syarat & Ketentuan ini. Kami dapat memperbaruinya ketika layanan, operasional, atau ketentuan hukum berubah.",
        },
        {
          title: "2. Produk",
          content:
            "Kami berupaya menyediakan produk original dan informasi produk yang akurat. Tampilan foto dapat sedikit berbeda karena pencahayaan, pembaruan kemasan, atau pengaturan layar. Selalu baca label dan petunjuk produk sebelum digunakan.",
        },
        {
          title: "3. Pemesanan dan Pembayaran",
          content: `• Pesanan dikonfirmasi setelah pembayaran berhasil diverifikasi
• Metode pembayaran yang tersedia ditampilkan saat checkout dan diproses melalui Midtrans
• Harga belum termasuk ongkir kecuali dinyatakan lain
• Kami dapat menolak atau membatalkan transaksi yang secara wajar dicurigai sebagai penipuan atau penyalahgunaan`,
        },
        {
          title: "4. Pengiriman",
          content: `• Pesanan umumnya diproses dalam satu hari kerja setelah pembayaran dikonfirmasi
• Waktu pengiriman merupakan estimasi dan bergantung pada kurir serta tujuan
• Keterlambatan kurir dan keadaan kahar dapat berada di luar kendali kami
• Pelanggan wajib memberikan alamat pengiriman yang lengkap dan akurat`,
        },
        {
          title: "5. Pengembalian Barang",
          content: `Permintaan retur dapat ditinjau apabila:
• Barang tiba dalam kondisi rusak, bocor, kedaluwarsa, atau tidak layak
• Produk atau jumlah barang berbeda dari pesanan yang dikonfirmasi
• Terjadi kesalahan penjual lain yang dapat diverifikasi

Ajukan komplain melalui Lacak Pesanan maksimal 3×24 jam setelah pesanan diterima, pilih produk bermasalah, jelaskan kondisinya, dan unggah 1–3 foto bukti. Retur karena berubah pikiran atau salah memilih produk tidak berlaku. Barang tidak boleh dikirim kembali sebelum admin menyetujui dan instruksi retur tampil pada pengajuan. Refund diperiksa terlebih dahulu dan tidak berjalan otomatis.`,
        },
        {
          title: "6. Pembatalan Pesanan",
          content:
            "Pesanan umumnya hanya dapat dibatalkan sebelum proses pengemasan atau pemenuhan dimulai. Refund yang memenuhi syarat dikembalikan melalui proses pembayaran terkait dan dapat memerlukan beberapa hari kerja.",
        },
        {
          title: "7. Penggunaan Produk dan Tanggung Jawab",
          content:
            "Hasil skincare dapat berbeda pada setiap orang. Ikuti petunjuk penggunaan, periksa daftar bahan, dan lakukan patch test bila diperlukan. Hentikan penggunaan dan cari bantuan yang tepat apabila muncul reaksi yang mengkhawatirkan.",
        },
        {
          title: "8. Hukum yang Berlaku",
          content:
            "Syarat & Ketentuan ini mengikuti hukum Republik Indonesia. Sengketa akan terlebih dahulu diupayakan selesai melalui komunikasi dengan iktikad baik.",
        },
        {
          title: "9. Kontak",
          content: `Morgen Geschäft
Email: morgengeschaft@gmail.com
WhatsApp: 0896-0172-5019
Jam operasional: Senin–Jumat 07.00–22.00 WIB, Sabtu–Minggu 07.00–24.00 WIB`,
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
          {isEnglish ? "Terms & Conditions" : "Syarat & Ketentuan"}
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
          onClick={() => navigate(route("privacy"))}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#4C6354",
            fontSize: "13px",
          }}
        >
          {isEnglish ? "Privacy Policy" : "Kebijakan Privasi"}
        </button>
      </footer>
    </div>
  );
}
